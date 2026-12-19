import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Geolocation, Position } from '@capacitor/geolocation';
import {
  CalculationMethod,
  CalculationParameters,
  Coordinates,
  HighLatitudeRule,
  Madhab,
  PrayerTimes,
} from 'adhan';
import { BehaviorSubject } from 'rxjs';
import { appLang, appLocale, isBangla, LangService, localDigits } from './lang.service';
import { timeZoneAt, wallClock } from './time-zone';

/** The five daily prayers, in order. Sunrise is not a prayer but ends Fajr's time. */
export type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export const PRAYER_KEYS: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export const PRAYER_NAMES: Record<PrayerKey, { en: string; bn: string; ar: string }> = {
  fajr: { en: 'Fajr', bn: 'ফজর', ar: 'الفجر' },
  dhuhr: { en: 'Dhuhr', bn: 'যোহর', ar: 'الظهر' },
  asr: { en: 'Asr', bn: 'আসর', ar: 'العصر' },
  maghrib: { en: 'Maghrib', bn: 'মাগরিব', ar: 'المغرب' },
  isha: { en: 'Isha', bn: 'এশা', ar: 'العشاء' },
};

export interface SavedLocation {
  lat: number;
  lng: number;
  name: string;
  /** ISO country code, once known. */
  country?: string;
  /** Chosen by the user, so GPS must not replace it. */
  manual?: boolean;
  /** true when we could not read the device location and fell back to Dhaka. */
  isDefault?: boolean;
}

export interface DayTimes {
  date: Date;
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
  /** Solar noon (Dhuhr without the method's safety minutes). */
  solarNoon: Date;
  /** Actual sunset (Maghrib without the method's safety minutes). */
  sunset: Date;
}

export interface TimeWindow {
  key: 'sunrise' | 'zawal' | 'sunset';
  label: string;
  start: Date;
  end: Date;
}

export type NaflKey = 'tahajjud' | 'ishraq' | 'duha' | 'awwabin';
export const NAFL_NAMES: Record<NaflKey, { en: string; ar: string }> = {
  tahajjud: { en: 'Tahajjud', ar: 'التهجد' },
  ishraq: { en: 'Ishraq', ar: 'الإشراق' },
  duha: { en: 'Duha (Chasht)', ar: 'الضحى' },
  awwabin: { en: 'Awwabin', ar: 'الأوابين' },
};

/** A voluntary prayer's time. `best` is when its preferred part starts (Tahajjud: the last third of the night). */
export interface NaflWindow {
  key: NaflKey;
  start: Date;
  end: Date;
  best?: Date;
}

export interface PrayerSettings {
  method: string;
  madhab: 'hanafi' | 'shafi';
  /** 24 = 24-hour clock, 12 = 12-hour clock. */
  clock: 12 | 24;
}

/** Calculation methods offered in Settings (keys of adhan's CalculationMethod). */
export const CALCULATION_METHODS: { key: string; label: string }[] = [
  { key: 'auto', label: 'Automatic (by location)' },
  { key: 'Karachi', label: 'University of Islamic Sciences, Karachi (Bangladesh, Pakistan, India)' },
  { key: 'MuslimWorldLeague', label: 'Muslim World League' },
  { key: 'UmmAlQura', label: 'Umm al-Qura, Makkah' },
  { key: 'Egyptian', label: 'Egyptian General Authority' },
  { key: 'Dubai', label: 'Dubai' },
  { key: 'Qatar', label: 'Qatar' },
  { key: 'Kuwait', label: 'Kuwait' },
  { key: 'Singapore', label: 'Singapore, Malaysia, Indonesia' },
  { key: 'Turkey', label: 'Diyanet, Turkey' },
  { key: 'Tehran', label: 'Tehran' },
  { key: 'NorthAmerica', label: 'ISNA, North America' },
  { key: 'MoonsightingCommittee', label: 'Moonsighting Committee' },
];

/** The method each country's authorities use; Muslim World League elsewhere. */
const METHOD_BY_COUNTRY: Record<string, string> = {
  BD: 'Karachi', PK: 'Karachi', IN: 'Karachi', AF: 'Karachi', NP: 'Karachi', LK: 'Karachi',
  SA: 'UmmAlQura', EG: 'Egyptian', AE: 'Dubai', QA: 'Qatar', KW: 'Kuwait', TR: 'Turkey', IR: 'Tehran',
  SG: 'Singapore', MY: 'Singapore', ID: 'Singapore', BN: 'Singapore',
  US: 'NorthAmerica', CA: 'NorthAmerica',
};

/** How old a location may get before the app looks again. */
const STALE_MS = 10 * 60 * 1000;
const SETTINGS_KEY = 'prayerSettings';
const LOCATION_KEY = 'prayerLocation';
const DHAKA: SavedLocation = { lat: 23.8103, lng: 90.4125, name: 'Dhaka, Bangladesh', isDefault: true };

/** Minutes after sunrise / before sunset during which prayer is prohibited (Hanafi practice). */
const SUN_WINDOW_MINUTES = 15;
/** Minutes before solar noon during which prayer is prohibited (zawal). */
const ZAWAL_MINUTES = 6;

/**
 * Prayer times calculated on the device with the `adhan` library, so they work offline.
 * Replaces the old api.m3o.com prayer endpoint, which shut down in 2023.
 */
@Injectable({ providedIn: 'root' })
export class PrayerTimesService {
  private lastRefresh = 0;
  private zoneCache: { location?: SavedLocation; at: number; zone?: string } = { at: 0 };

  constructor(private lang: LangService) {}

  readonly location$ = new BehaviorSubject<SavedLocation>(this.readLocation());
  readonly settings$ = new BehaviorSubject<PrayerSettings>(this.readSettings());

  get location(): SavedLocation {
    return this.location$.value;
  }

  get settings(): PrayerSettings {
    return this.settings$.value;
  }

  updateSettings(patch: Partial<PrayerSettings>) {
    const next = { ...this.settings, ...patch };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    this.settings$.next(next);
  }

  async hasPermission(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) {
      return true; // the browser asks by itself
    }
    try {
      const p = await Geolocation.checkPermissions();
      return p.location === 'granted' || p.coarseLocation === 'granted';
    } catch (e) {
      return false; // location is switched off on the phone
    }
  }

  /** Asks for precise location. True when at least approximate location was allowed. */
  async requestPermission(): Promise<boolean> {
    if (await this.hasPermission()) {
      return true;
    }
    try {
      await Geolocation.requestPermissions({ permissions: ['location'] });
    } catch (e) {
      // Location is switched off: getCurrentPosition offers to switch it on.
      return true;
    }
    return this.hasPermission();
  }

  /**
   * Reads the device location, stores it and looks up a place name. Keeps the last known
   * location, and returns false, when it isn't available. `ask` allows permission pop-ups; `replaceManual` drops a location the user chose.
   */
  async refreshLocation(ask = true, replaceManual = false): Promise<boolean> {
    if (this.location.manual && !replaceManual) {
      return true;
    }
    this.lastRefresh = Date.now();
    if (!(await (ask ? this.requestPermission() : this.hasPermission()))) {
      return false;
    }
    try {
      const { coords } = await this.currentPosition();
      const old = this.location;
      if (old.manual && !replaceManual) {
        return true; // chosen while GPS was looking
      }
      // Same area: keep the place name on screen while it is looked up again.
      const near = !old.isDefault && Math.abs(old.lat - coords.latitude) < 0.05 && Math.abs(old.lng - coords.longitude) < 0.05;
      const loc: SavedLocation = {
        lat: coords.latitude,
        lng: coords.longitude,
        name: near ? old.name : `${coords.latitude.toFixed(2)}, ${coords.longitude.toFixed(2)}`,
        country: near ? old.country : undefined,
      };
      this.saveLocation(loc);
      this.lookUpPlaceName(loc);
      return true;
    } catch (e) {
      console.warn('Location unavailable, keeping', this.location.name, e);
      return false;
    }
  }

  /** For when the app comes back to the front: the user may have travelled meanwhile. */
  refreshIfStale() {
    if (Date.now() - this.lastRefresh > STALE_MS) {
      this.refreshLocation(false);
    }
  }

  /** Precise (GPS) if it can be had soon, e.g. outdoors or near a window; otherwise approximate. */
  private currentPosition(): Promise<Position> {
    return Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 })
      .catch(() => Geolocation.getCurrentPosition({ enableHighAccuracy: false, timeout: 10000, maximumAge: STALE_MS }));
  }

  /** The time zone to show times in, when the phone's clock isn't already set to it. */
  private get otherZone(): string | undefined {
    const now = Date.now();
    const cache = this.zoneCache;
    if (cache.location !== this.location || now - cache.at > 60000) {
      const { lat, lng, isDefault } = this.location;
      const zone = isDefault ? undefined : timeZoneAt(lat, lng);
      const d = new Date(now);
      // Half a minute of slack, as wallClock() could straddle a change of second.
      const same = !zone || Math.abs(wallClock(d, zone).getTime() - d.getTime()) < 30000;
      this.zoneCache = { location: this.location, at: now, zone: same ? undefined : zone };
    }
    return this.zoneCache.zone;
  }

  /**
   * The calendar day it is at the user's location at moment `d`. Exact midnights are taken as
   * plain dates, which are what calendar pages pass around.
   */
  calendarDay(d: Date = new Date()): Date {
    const zone = this.otherZone;
    const plain = d.getHours() + d.getMinutes() + d.getSeconds() + d.getMilliseconds() === 0;
    const local = zone && !plain ? wallClock(d, zone) : d;
    return new Date(local.getFullYear(), local.getMonth(), local.getDate());
  }

  /** The calculation method in use: the user's choice, or the one their country uses. */
  get method(): string {
    const chosen = this.settings.method;
    if (chosen !== 'auto') {
      return chosen;
    }
    const { country, isDefault } = this.location;
    return METHOD_BY_COUNTRY[isDefault || !country ? 'BD' : country] || 'MuslimWorldLeague';
  }

  /** Prayer times for the given calendar day at the saved location. */
  timesFor(day: Date = new Date()): DayTimes {
    const params = this.params();
    const coords = new Coordinates(this.location.lat, this.location.lng);
    params.highLatitudeRule = HighLatitudeRule.recommended(coords);
    const date = this.calendarDay(day);
    const t = new PrayerTimes(coords, date, params);
    const minus = (d: Date, min: number) => new Date(d.getTime() - min * 60000);
    return {
      date,
      fajr: t.fajr,
      sunrise: t.sunrise,
      dhuhr: t.dhuhr,
      asr: t.asr,
      maghrib: t.maghrib,
      isha: t.isha,
      solarNoon: minus(t.dhuhr, params.methodAdjustments.dhuhr + (params.adjustments.dhuhr || 0)),
      sunset: minus(t.maghrib, params.methodAdjustments.maghrib + (params.adjustments.maghrib || 0)),
    };
  }

  /** The prayer whose time it is now (null between sunrise and Dhuhr). */
  currentPrayer(now = new Date()): { key: PrayerKey; start: Date; end: Date } | null {
    const today = this.timesFor(now);
    const yesterday = this.timesFor(this.addDays(now, -1));
    const tomorrow = this.timesFor(this.addDays(now, 1));
    if (now < today.fajr) {
      return { key: 'isha', start: yesterday.isha, end: today.fajr };
    }
    if (now < today.sunrise) {
      return { key: 'fajr', start: today.fajr, end: today.sunrise };
    }
    if (now < today.dhuhr) {
      return null;
    }
    if (now < today.asr) {
      return { key: 'dhuhr', start: today.dhuhr, end: today.asr };
    }
    if (now < today.maghrib) {
      return { key: 'asr', start: today.asr, end: today.sunset };
    }
    if (now < today.isha) {
      return { key: 'maghrib', start: today.maghrib, end: today.isha };
    }
    return { key: 'isha', start: today.isha, end: tomorrow.fajr };
  }

  /** The next prayer to start after `now`, rolling over to tomorrow's Fajr after Isha. */
  nextPrayer(now = new Date()): { key: PrayerKey; time: Date } {
    const today = this.timesFor(now);
    for (const key of PRAYER_KEYS) {
      if (today[key] > now) {
        return { key, time: today[key] };
      }
    }
    return { key: 'fajr', time: this.timesFor(this.addDays(now, 1)).fajr };
  }

  /**
   * The three daily windows in which salah is prohibited (makruh tahrimi):
   * from sunrise until the sun is up, at solar noon (zawal), and while the sun sets.
   */
  prohibitedTimes(day: Date = new Date()): TimeWindow[] {
    const t = this.timesFor(day);
    const add = (d: Date, min: number) => new Date(d.getTime() + min * 60000);
    return [
      { key: 'sunrise', label: 'Sunrise', start: t.sunrise, end: add(t.sunrise, SUN_WINDOW_MINUTES) },
      { key: 'zawal', label: 'Zawal (midday)', start: add(t.solarNoon, -ZAWAL_MINUTES), end: t.dhuhr },
      { key: 'sunset', label: 'Sunset', start: add(t.sunset, -SUN_WINDOW_MINUTES), end: t.sunset },
    ];
  }

  /**
   * The day's voluntary prayers, in the order they come:
   * - Tahajjud: the night before this day's Fajr, after Isha; best in the last third of the night.
   * - Ishraq: once the sun is up (after the sunrise prohibited time).
   * - Duha (Chasht): from a quarter of the day until the midday prohibited time.
   * - Awwabin: after Maghrib, until Isha.
   */
  naflTimes(day: Date = new Date()): NaflWindow[] {
    const t = this.timesFor(day);
    const prev = this.timesFor(this.addDays(day, -1));
    const add = (d: Date, min: number) => new Date(d.getTime() + min * 60000);
    const night = t.fajr.getTime() - prev.maghrib.getTime();
    const duha = new Date(t.sunrise.getTime() + (t.sunset.getTime() - t.sunrise.getTime()) / 4);
    return [
      { key: 'tahajjud', start: prev.isha, end: t.fajr, best: new Date(t.fajr.getTime() - night / 3) },
      { key: 'ishraq', start: add(t.sunrise, SUN_WINDOW_MINUTES), end: duha },
      { key: 'duha', start: duha, end: add(t.solarNoon, -ZAWAL_MINUTES) },
      { key: 'awwabin', start: t.maghrib, end: t.isha },
    ];
  }

  naflName(key: NaflKey): string {
    return this.lang.t(NAFL_NAMES[key].en);
  }

  /** The prohibited window in effect now, if any. */
  activeProhibited(now = new Date()): TimeWindow | null {
    return this.prohibitedTimes(now).find(w => now >= w.start && now < w.end) || null;
  }

  /** "5:12 PM" / "17:12"; in Bangla "০৫:১২" (digits converted, AM/PM dropped as in print timetables). */
  formatTime(d: Date): string {
    const h24 = this.settings.clock === 24;
    const timeZone = this.otherZone;
    if (isBangla()) {
      // Bangla timetables print 12-hour times without AM/PM.
      const t = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: !h24, timeZone }).replace(/\s?[ap]m$/i, '');
      return localDigits(h24 ? t : t.replace(/^00:/, '12:'));
    }
    const locale = appLang() === 'en' ? (h24 ? 'en-GB' : 'en-US') : appLocale();
    return d.toLocaleTimeString(locale, { hour: h24 ? '2-digit' : 'numeric', minute: '2-digit', hour12: !h24, timeZone });
  }

  /** Prayer name in the app language; Dhuhr on Friday is Jumu'ah. */
  prayerName(key: PrayerKey | 'sunrise', day: Date = new Date()): string {
    if (key === 'dhuhr' && this.calendarDay(day).getDay() === 5) {
      return this.lang.t("Jumu'ah");
    }
    return this.lang.t(key === 'sunrise' ? 'Sunrise' : PRAYER_NAMES[key].en);
  }

  /** Label of a prohibited window, in the app language. */
  prohibitedLabel(key: string): string {
    return this.lang.t({ sunrise: 'Sunrise', zawal: 'Zawal (midday)', sunset: 'Sunset' }[key] || key);
  }

  addDays(d: Date, n: number): Date {
    const r = new Date(d);
    r.setDate(r.getDate() + n);
    return r;
  }

  private params(): CalculationParameters {
    const factory = (CalculationMethod as any)[this.method] || CalculationMethod.Karachi;
    const params: CalculationParameters = factory();
    params.madhab = this.settings.madhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
    return params;
  }

  /** Uses a place the user chose until they switch back to GPS. */
  setLocation(loc: SavedLocation) {
    this.saveLocation(loc);
    if (!loc.country) {
      this.lookUpPlaceName(loc);
    }
  }

  private saveLocation(loc: SavedLocation) {
    localStorage.setItem(LOCATION_KEY, JSON.stringify(loc));
    this.location$.next(loc);
  }

  private async lookUpPlaceName(loc: SavedLocation) {
    const place = await this.placeAt(loc);
    if (place && this.location.lat === loc.lat && this.location.lng === loc.lng) {
      this.saveLocation({ ...loc, ...place });
    }
  }

  /** Free, keyless reverse geocoding (BigDataCloud client endpoint). Best effort only. */
  async placeAt(loc: { lat: number; lng: number }): Promise<{ name: string; country: string } | null> {
    try {
      // About 100 m is enough to name the place; the exact spot stays on the phone.
      const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${loc.lat.toFixed(3)}&longitude=${loc.lng.toFixed(3)}&localityLanguage=en`;
      const data = await (await fetch(url)).json();
      const name = [data.city || data.locality, data.countryName].filter(Boolean).join(', ');
      return name ? { name, country: data.countryCode } : null;
    } catch (e) {
      console.warn('Reverse geocoding failed', e);
      return null;
    }
  }

  private readLocation(): SavedLocation {
    try {
      const saved = JSON.parse(localStorage.getItem(LOCATION_KEY) || 'null');
      if (saved && typeof saved.lat === 'number') {
        return saved;
      }
    } catch (e) {}
    return DHAKA;
  }

  private readSettings(): PrayerSettings {
    const defaults: PrayerSettings = { method: 'auto', madhab: 'hanafi', clock: 12 };
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null');
      if (saved) {
        return { ...defaults, ...saved };
      }
    } catch (e) {}
    // Carry over the old Settings page's 24-hour choice.
    if (localStorage.getItem('timeformat') === '0') {
      defaults.clock = 24;
    }
    return defaults;
  }
}
