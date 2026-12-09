import { Injectable } from '@angular/core';
import { Geolocation } from '@capacitor/geolocation';
import {
  CalculationMethod,
  CalculationParameters,
  Coordinates,
  Madhab,
  PrayerTimes,
} from 'adhan';
import { BehaviorSubject } from 'rxjs';
import { appLang, appLocale, isBangla, LangService, localDigits } from './lang.service';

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

export interface PrayerSettings {
  method: string;
  madhab: 'hanafi' | 'shafi';
  /** 24 = 24-hour clock, 12 = 12-hour clock. */
  clock: 12 | 24;
}

/** Calculation methods offered in Settings (keys of adhan's CalculationMethod). */
export const CALCULATION_METHODS: { key: string; label: string }[] = [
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

  /**
   * Reads the device location (asking for permission if needed), stores it and looks up a
   * place name. Keeps the last known location when the device location is unavailable.
   */
  async refreshLocation(): Promise<SavedLocation> {
    try {
      const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: false, timeout: 15000 });
      const loc: SavedLocation = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        name: `${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}`,
      };
      this.saveLocation(loc);
      this.lookUpPlaceName(loc);
      return loc;
    } catch (e) {
      console.warn('Location unavailable, keeping', this.location.name, e);
      return this.location;
    }
  }

  /** Prayer times for the given calendar day at the saved location. */
  timesFor(day: Date = new Date()): DayTimes {
    const params = this.params();
    const coords = new Coordinates(this.location.lat, this.location.lng);
    const t = new PrayerTimes(coords, day, params);
    const minus = (d: Date, min: number) => new Date(d.getTime() - min * 60000);
    return {
      date: new Date(day.getFullYear(), day.getMonth(), day.getDate()),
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

  /** The prohibited window in effect now, if any. */
  activeProhibited(now = new Date()): TimeWindow | null {
    return this.prohibitedTimes(now).find(w => now >= w.start && now < w.end) || null;
  }

  /** "5:12 PM" / "17:12"; in Bangla "০৫:১২" (digits converted, AM/PM dropped as in print timetables). */
  formatTime(d: Date): string {
    const h24 = this.settings.clock === 24;
    if (isBangla()) {
      // Bangla timetables print 12-hour times without AM/PM.
      const t = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: !h24 }).replace(/\s?[ap]m$/i, '');
      return localDigits(h24 ? t : t.replace(/^00:/, '12:'));
    }
    const locale = appLang() === 'en' ? (h24 ? 'en-GB' : 'en-US') : appLocale();
    return d.toLocaleTimeString(locale, { hour: h24 ? '2-digit' : 'numeric', minute: '2-digit', hour12: !h24 });
  }

  /** Prayer name in the app language; Dhuhr on Friday is Jumu'ah. */
  prayerName(key: PrayerKey | 'sunrise', day: Date = new Date()): string {
    if (key === 'dhuhr' && day.getDay() === 5) {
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
    const factory = (CalculationMethod as any)[this.settings.method] || CalculationMethod.Karachi;
    const params: CalculationParameters = factory();
    params.madhab = this.settings.madhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
    return params;
  }

  private saveLocation(loc: SavedLocation) {
    localStorage.setItem(LOCATION_KEY, JSON.stringify(loc));
    this.location$.next(loc);
  }

  /** Free, keyless reverse geocoding (BigDataCloud client endpoint). Best effort only. */
  private async lookUpPlaceName(loc: SavedLocation) {
    try {
      const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${loc.lat}&longitude=${loc.lng}&localityLanguage=en`;
      const res = await fetch(url);
      const data = await res.json();
      const place = [data.city || data.locality, data.countryName].filter(Boolean).join(', ');
      if (place && this.location.lat === loc.lat && this.location.lng === loc.lng) {
        this.saveLocation({ ...loc, name: place });
      }
    } catch (e) {
      console.warn('Reverse geocoding failed', e);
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
    const defaults: PrayerSettings = { method: 'Karachi', madhab: 'hanafi', clock: 12 };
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
