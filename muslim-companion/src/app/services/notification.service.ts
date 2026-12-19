import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications, LocalNotificationSchema } from '@capacitor/local-notifications';
import { DatesService } from './dates.service';
import { DailyPost, eveningPost, morningPost } from './daily-posts';
import { moonNights } from './moon-nights';
import { LangService } from './lang.service';
import { HADITH_BOOKS, HadithService } from './hadith.service';
import { InboxItem, InboxService } from './inbox.service';
import { NAFL_NAMES, NaflKey, PRAYER_KEYS, PRAYER_NAMES, PrayerKey, PrayerTimesService } from './prayer-times.service';
import { SahabaService } from './sahaba.service';

export type AzanSound = 'azan1' | 'azan2' | 'default' | 'silent';

export const AZAN_SOUNDS: { key: AzanSound; label: string }[] = [
  { key: 'azan1', label: 'Azan 1' },
  { key: 'azan2', label: 'Azan 2' },
  { key: 'default', label: 'Phone notification tone' },
  { key: 'silent', label: 'Silent (notification only)' },
];

export interface NotificationSettings {
  azan: Record<PrayerKey, { enabled: boolean; sound: AzanSound }>;
  /** A heads-up before each prayer whose azan is on. */
  reminder: { enabled: boolean; minutesBefore: number };
  hadith: { enabled: boolean; time: string };
  /** Ramadan only: a Sehri reminder before Fajr and an Iftar alert at Maghrib. */
  sehri: { enabled: boolean; minutesBefore: number };
  iftar: { enabled: boolean };
  /** Through the day, every so many hours. */
  durood: { enabled: boolean; every: number };
  istighfar: { enabled: boolean; every: number };
  /** An evening nudge to look at the day's deeds. */
  daily: { enabled: boolean; time: string };
  /** Dhikr reminders vibrate instead of making a sound. */
  vibrate: boolean;
  /** One reminder a day: a surah to listen to, a deed or a hadith (services/daily-posts.ts). */
  post: { enabled: boolean; time: string };
  /** The evening before a nafl fast (Monday, Thursday, white days, Arafah, Ashura). */
  fasting: { enabled: boolean };
  /** After Maghrib on full-moon, new-moon and Kali Puja nights: recite the protection adhkar. */
  protection: { enabled: boolean };
  /** When the time of a nafl prayer starts (Tahajjud: at the last third of the night). */
  nafl: { ishraq: boolean; awwabin: boolean; tahajjud: boolean };
  /** A companion of the Prophet ﷺ each day, with a fact to draw the reader in. */
  sahaba: { enabled: boolean; time: string };
}

/** Notifications with something to read: kept in the app's inbox (the bell on Home). */
const INBOX_KINDS = ['hadith', 'post', 'protect', 'sahaba'];

const SETTINGS_KEY = 'notificationSettings';
/** How many days ahead to schedule. Re-scheduled every time the app opens. */
const DAYS_AHEAD = 10;

// Notification id ranges, so each kind can be told apart and replaced.
const AZAN_ID = 100000;
const HADITH_ID = 200000;
const RAMADAN_ID = 300000;
const REMINDER_ID = 400000;
const DHIKR_ID = 500000;
const POST_ID = 600000;
const PROTECT_ID = 700000;
const NAFL_ID = 800000;
const SAHABA_ID = 900000;
/** Awwabin reminder: after Maghrib's fard and sunnah. */
const AWWABIN_AFTER_MAGHRIB = 15;
/** Minutes after Maghrib for the protection reminder. */
const PROTECT_AFTER_MAGHRIB = 20;

/** Fasting reminders come the evening before, after Isha in most places. */
const FAST_REMINDER_HOUR = 21;

/** Dhikr reminders come between these hours. */
const DHIKR_FROM = 9;
const DHIKR_TO = 21;

/**
 * Azan, prayer-reminder, daily-hadith and Ramadan notifications, scheduled on the device with
 * @capacitor/local-notifications (no server needed). Android only keeps alarms that are
 * scheduled, so this re-schedules the next {@link DAYS_AHEAD} days whenever the app opens.
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private scheduling: Promise<void> | null = null;
  private rerun = false;

  constructor(
    private prayer: PrayerTimesService,
    private dates: DatesService,
    private hadith: HadithService,
    private lang: LangService,
    private inbox: InboxService,
    private sahaba: SahabaService,
  ) {}

  get settings(): NotificationSettings {
    const defaults: NotificationSettings = {
      azan: {
        fajr: { enabled: true, sound: 'azan1' },
        dhuhr: { enabled: true, sound: 'azan1' },
        asr: { enabled: true, sound: 'azan1' },
        maghrib: { enabled: true, sound: 'azan1' },
        isha: { enabled: true, sound: 'azan1' },
      },
      reminder: { enabled: true, minutesBefore: 15 },
      hadith: { enabled: true, time: '08:00' },
      sehri: { enabled: true, minutesBefore: 30 },
      iftar: { enabled: true },
      durood: { enabled: false, every: 3 },
      istighfar: { enabled: false, every: 3 },
      daily: { enabled: false, time: '20:00' },
      vibrate: false,
      post: { enabled: true, time: '10:00' },
      fasting: { enabled: true },
      protection: { enabled: true },
      nafl: { ishraq: true, awwabin: true, tahajjud: false },
      sahaba: { enabled: true, time: '17:00' },
    };
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null');
      if (saved) {
        return {
          ...defaults,
          ...saved,
          azan: { ...defaults.azan, ...(saved.azan || {}) },
          nafl: { ...defaults.nafl, ...(saved.nafl || {}) },
        };
      }
    } catch (e) {}
    return defaults;
  }

  saveSettings(settings: NotificationSettings) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    return this.reschedule();
  }

  async hasPermission(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) {
      return false;
    }
    return (await LocalNotifications.checkPermissions()).display === 'granted';
  }

  /** Asks for notification permission. Returns true when granted. */
  async requestPermission(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) {
      return false;
    }
    let status = await LocalNotifications.checkPermissions();
    if (status.display !== 'granted') {
      status = await LocalNotifications.requestPermissions();
    }
    return status.display === 'granted';
  }

  /** Whether Android lets us fire at the exact minute (Android 12+ asks the user). */
  async exactAlarmsAllowed(): Promise<boolean> {
    if (Capacitor.getPlatform() !== 'android') {
      return true;
    }
    const res = await LocalNotifications.checkExactNotificationSetting();
    return res.exact_alarm === 'granted';
  }

  /** Opens Android's "Alarms & reminders" page for this app. */
  async openExactAlarmSetting() {
    await LocalNotifications.changeExactNotificationSetting();
  }

  /** Fires one azan notification in 5 seconds so the user can hear the chosen sound. */
  async testAzan(sound: AzanSound) {
    if (!(await this.requestPermission())) {
      return false;
    }
    await this.createChannels();
    await LocalNotifications.schedule({
      notifications: [{
        id: 999999,
        title: `${this.lang.t('Test azan')} · الفجر`,
        body: this.lang.t('This is how the azan notification will look and sound.'),
        channelId: `azan-${sound}`,
        schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true },
        isExactNotification: await this.exactAlarmsAllowed(),
      }],
    });
    return true;
  }

  /**
   * Cancels and re-creates every pending notification from the current settings, location
   * and calculation method. Calls made while one is running are merged into one more run.
   */
  reschedule(): Promise<void> {
    if (this.scheduling) {
      this.rerun = true;
      return this.scheduling;
    }
    this.scheduling = this.doSchedule()
      .catch(e => console.error('Scheduling notifications failed', e))
      .finally(() => {
        this.scheduling = null;
        if (this.rerun) {
          this.rerun = false;
          this.reschedule();
        }
      });
    return this.scheduling;
  }

  private async doSchedule() {
    await this.lang.ready();
    const settings = this.settings;
    const now = new Date();
    const list = await this.build(now, settings);
    // The inbox gets the same list even when notifications are off: it is the in-app copy.
    this.inbox.record(list.filter(n => INBOX_KINDS.includes(n.extra?.kind)).map(n => ({
      key: `${n.extra.kind}-${(n.schedule.at as Date).getTime()}`,
      kind: n.extra.kind,
      title: n.title,
      body: n.largeBody || n.body,
      at: (n.schedule.at as Date).getTime(),
      route: n.extra.route,
    } as InboxItem)));

    if (!Capacitor.isNativePlatform() || (await LocalNotifications.checkPermissions()).display !== 'granted') {
      return;
    }
    await this.createChannels();
    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length) {
      await LocalNotifications.cancel({ notifications: pending.notifications.map(n => ({ id: n.id })) });
    }
    // Asking for an exact alarm without the permission makes the plugin open Android's
    // "Alarms & reminders" screen on every schedule; Settings offers that button instead.
    const exact = await this.exactAlarmsAllowed();
    list.forEach(n => (n.isExactNotification = exact && n.channelId !== 'daily-hadith'));
    if (list.length) {
      await LocalNotifications.schedule({ notifications: list });
    }
    console.log(`Scheduled ${list.length} notifications`);
  }

  /** Every notification for the next {@link DAYS_AHEAD} days. */
  private async build(now: Date, settings: NotificationSettings): Promise<LocalNotificationSchema[]> {
    const list: LocalNotificationSchema[] = [];

    for (let day = 0; day < DAYS_AHEAD; day++) {
      const date = this.prayer.addDays(now, day);
      const times = this.prayer.timesFor(date);
      const isFriday = times.date.getDay() === 5;

      PRAYER_KEYS.forEach((key, i) => {
        const cfg = settings.azan[key];
        if (!cfg.enabled || times[key] <= now) {
          return;
        }
        const name = this.prayer.prayerName(key, date);
        list.push({
          id: AZAN_ID + day * 10 + i,
          title: this.lang.code === 'ar' ? name : `${name} · ${isFriday && key === 'dhuhr' ? 'الجمعة' : PRAYER_NAMES[key].ar}`,
          body: this.lang.t('notif.prayer_body', { name, time: this.prayer.formatTime(times[key]), place: this.prayer.location.name }),
          channelId: `azan-${cfg.sound}`,
          schedule: { at: times[key], allowWhileIdle: true },
          extra: { route: '/tabs/prayer' },
        });
      });

      const ramadan = this.dates.isRamadan(times.date);
      if (settings.reminder.enabled) {
        const minutes = settings.reminder.minutesBefore;
        PRAYER_KEYS.forEach((key, i) => {
          const at = new Date(times[key].getTime() - minutes * 60000);
          // In Ramadan the Sehri reminder already comes before Fajr.
          const sehriCovers = key === 'fajr' && ramadan && settings.sehri.enabled;
          if (!settings.azan[key].enabled || at <= now || sehriCovers) {
            return;
          }
          const name = this.prayer.prayerName(key, date);
          list.push({
            id: REMINDER_ID + day * 10 + i,
            title: this.lang.t('notif.reminder_title', { name, n: this.lang.num(minutes) }),
            body: this.lang.t('notif.reminder_body', { name, time: this.prayer.formatTime(times[key]) }),
            channelId: 'prayer-reminder',
            schedule: { at, allowWhileIdle: true },
            extra: { route: '/tabs/prayer' },
          });
        });
      }

      if (ramadan) {
        if (settings.sehri.enabled) {
          const at = new Date(times.fajr.getTime() - settings.sehri.minutesBefore * 60000);
          if (at > now) {
            list.push({
              id: RAMADAN_ID + day * 10,
              title: this.lang.t('Sehri ends soon'),
              body: this.lang.t('notif.sehri_body', { time: this.prayer.formatTime(times.fajr), n: this.lang.num(settings.sehri.minutesBefore) }),
              channelId: 'ramadan',
              schedule: { at, allowWhileIdle: true },
              extra: { route: '/tabs/ramadan' },
            });
          }
        }
        if (settings.iftar.enabled && times.maghrib > now) {
          list.push({
            id: RAMADAN_ID + day * 10 + 1,
            title: `${this.lang.t('Iftar time')} · اللَّهُمَّ لَكَ صُمْتُ`,
            body: this.lang.t('notif.iftar_body', { time: this.prayer.formatTime(times.maghrib) }),
            channelId: 'ramadan',
            schedule: { at: times.maghrib, allowWhileIdle: true },
            extra: { route: '/tabs/ramadan' },
          });
        }
      }
    }

    list.push(...this.postNotifications(now, settings));
    if (settings.protection.enabled) {
      list.push(...this.protectionNotifications(now));
    }

    if (settings.hadith.enabled) {
      list.push(...(await this.hadithNotifications(now, settings.hadith.time)));
    }

    list.push(...this.dhikrNotifications(settings));
    list.push(...this.naflNotifications(now, settings));
    if (settings.sahaba.enabled) {
      list.push(...(await this.sahabaNotifications(now, settings.sahaba.time)));
    }
    return list;
  }

  /** When Ishraq and Awwabin start, and the last third of the night for Tahajjud. */
  private naflNotifications(now: Date, settings: NotificationSettings): LocalNotificationSchema[] {
    const list: LocalNotificationSchema[] = [];
    for (let day = 0; day < DAYS_AHEAD; day++) {
      const date = this.prayer.addDays(now, day);
      this.prayer.naflTimes(date).forEach((w, i) => {
        const key = w.key as NaflKey;
        if (key === 'duha' || !settings.nafl[key]) {
          return;
        }
        const at = key === 'tahajjud' ? w.best : key === 'awwabin' ? new Date(w.start.getTime() + AWWABIN_AFTER_MAGHRIB * 60000) : w.start;
        if (at <= now) {
          return;
        }
        const name = this.prayer.naflName(key);
        list.push({
          id: NAFL_ID + day * 10 + i,
          title: this.lang.code === 'ar' ? name : `${name} · ${NAFL_NAMES[key].ar}`,
          body: this.lang.t(`notif.${key}_body`, { time: this.prayer.formatTime(w.end) }),
          channelId: 'prayer-reminder',
          schedule: { at, allowWhileIdle: true },
          extra: { route: '/tabs/prayer', kind: 'nafl' },
        });
      });
    }
    return list;
  }

  /** The companion of the day, with a fact as the hook. */
  private async sahabaNotifications(now: Date, time: string): Promise<LocalNotificationSchema[]> {
    const [h, m] = time.split(':').map(Number);
    const list: LocalNotificationSchema[] = [];
    for (let day = 0; day < DAYS_AHEAD; day++) {
      const date = this.prayer.addDays(now, day);
      const at = new Date(date.getFullYear(), date.getMonth(), date.getDate(), h, m);
      const today = at > now ? await this.sahaba.ofDay(this.lang.code, date) : null;
      if (!today) {
        continue;
      }
      list.push({
        id: SAHABA_ID + day,
        title: `${this.lang.t('Companion of the day')} · ${today.companion.name}`,
        body: today.hook,
        largeBody: `${today.hook}\n\n${this.lang.t('sahaba.tap_to_read')}`,
        channelId: 'daily-post',
        schedule: { at, allowWhileIdle: true },
        extra: { route: `/sahaba/${today.companion.id}`, kind: 'sahaba' },
      });
    }
    return list;
  }

  /** Durood, istighfar and daily reminders. These repeat by themselves, even if the app stays closed. */
  private dhikrNotifications(settings: NotificationSettings): LocalNotificationSchema[] {
    const channelId = settings.vibrate ? 'dhikr-vibrate' : 'dhikr';
    const list: LocalNotificationSchema[] = [];
    const add = (title: string, body: string, hour: number, minute: number, route: string) => list.push({
      id: DHIKR_ID + list.length,
      title, body, channelId,
      schedule: { on: { hour, minute }, allowWhileIdle: true },
      extra: { route },
    });
    const through = (every: number, minute: number, title: string, body: string) => {
      for (let hour = DHIKR_FROM; hour <= DHIKR_TO; hour += every) {
        add(title, body, hour, minute, '/amal');
      }
    };
    if (settings.durood.enabled) {
      through(settings.durood.every, 0, this.lang.t('Durood'), 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ');
    }
    if (settings.istighfar.enabled) {
      through(settings.istighfar.every, 30, this.lang.t('Istighfar'), 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ');
    }
    if (settings.daily.enabled) {
      const [h, m] = settings.daily.time.split(':').map(Number);
      add(this.lang.t('Small deeds, done regularly'), this.lang.t('notif.daily_body'), h, m, '/amal');
    }
    return list;
  }

  /** The daily reminder and, on the evening before a nafl fast, the fasting reminder. */
  private postNotifications(now: Date, settings: NotificationSettings): LocalNotificationSchema[] {
    const list: LocalNotificationSchema[] = [];
    const [h, m] = settings.post.time.split(':').map(Number);
    const add = (id: number, at: Date, item: DailyPost | null, params: Record<string, string> = {}) => {
      if (!item || at <= now) {
        return;
      }
      list.push({
        id,
        title: this.lang.t(`post.${item.key}.title`, params),
        body: this.lang.t(`post.${item.key}.body`, params),
        largeBody: this.lang.t(`post.${item.key}.body`, params),
        channelId: 'daily-post',
        schedule: { at, allowWhileIdle: true },
        extra: { route: item.route, kind: 'post' },
      });
    };
    for (let day = 0; day < DAYS_AHEAD; day++) {
      const date = this.prayer.addDays(now, day);
      const y = date.getFullYear(), mo = date.getMonth(), d = date.getDate();
      if (settings.post.enabled) {
        add(POST_ID + day * 2, new Date(y, mo, d, h, m), morningPost(date, this.dates.hijri(date)));
      }
      if (settings.fasting.enabled) {
        const tomorrow = new Date(y, mo, d + 1, 12);
        const weekday = new Intl.DateTimeFormat(this.lang.locale, { weekday: 'long' }).format(tomorrow);
        add(POST_ID + day * 2 + 1, new Date(y, mo, d, FAST_REMINDER_HOUR, 0),
          eveningPost(date, this.dates.hijri(date), this.dates.hijri(tomorrow)), { weekday });
      }
    }
    return list;
  }

  /** Full moon, new moon (amavasya) and Kali Puja nights: a reminder to recite the protection adhkar. */
  private protectionNotifications(now: Date): LocalNotificationSchema[] {
    const list: LocalNotificationSchema[] = [];
    const nights = moonNights(now, this.prayer.addDays(now, DAYS_AHEAD - 1));
    nights.forEach((night, i) => {
      const times = this.prayer.timesFor(night.evening);
      const at = new Date(times.maghrib.getTime() + PROTECT_AFTER_MAGHRIB * 60000);
      if (at <= now) {
        return;
      }
      const body = this.lang.t('notif.protect_body');
      list.push({
        id: PROTECT_ID + i,
        title: this.lang.t(`notif.${night.kind}_title`),
        body,
        largeBody: body,
        channelId: 'daily-post',
        schedule: { at, allowWhileIdle: true },
        extra: { route: '/ruqyah', kind: 'protect' },
      });
    });
    return list;
  }

  private bookName(book: { name: string; nameBn: string; nameAr: string } | undefined, fallback: string): string {
    if (!book) {
      return fallback;
    }
    return this.lang.code === 'bn' ? book.nameBn : this.lang.code === 'ar' ? book.nameAr : book.name;
  }

  /** One "Hadith of the day" per day; days whose hadith can't be downloaded are skipped. */
  private async hadithNotifications(now: Date, time: string): Promise<LocalNotificationSchema[]> {
    const [h, m] = time.split(':').map(n => parseInt(n, 10));
    const result: LocalNotificationSchema[] = [];
    for (let day = 0; day < DAYS_AHEAD; day++) {
      const date = this.prayer.addDays(now, day);
      const at = new Date(date.getFullYear(), date.getMonth(), date.getDate(), h, m);
      if (at <= now) {
        continue;
      }
      try {
        const hadith = await this.hadith.dailyHadith(date);
        if (!hadith) {
          continue;
        }
        const book = HADITH_BOOKS.find(b => b.key === hadith.book);
        const text = hadith.text.replace(/\s+/g, ' ');
        result.push({
          id: HADITH_ID + day,
          title: `${this.lang.t('Hadith of the day')} · ${this.bookName(book, hadith.book)} ${this.lang.num(hadith.number)}`,
          body: text.length > 120 ? text.slice(0, 117) + '…' : text,
          largeBody: text,
          channelId: 'daily-hadith',
          schedule: { at, allowWhileIdle: true },
          extra: { route: '/inbox', kind: 'hadith' },
        });
      } catch (e) {
        console.warn('Could not download the hadith for', at.toDateString(), e);
        break; // probably offline; the next app start fills the gap
      }
    }
    return result;
  }

  private async createChannels() {
    if (Capacitor.getPlatform() !== 'android') {
      return;
    }
    // A channel's sound can't be changed after creation, so each sound has its own channel.
    await LocalNotifications.createChannel({ id: 'azan-azan1', name: 'Azan (Azan 1)', importance: 5, sound: 'azan1.mp3', vibration: true, visibility: 1 });
    await LocalNotifications.createChannel({ id: 'azan-azan2', name: 'Azan (Azan 2)', importance: 5, sound: 'azan2.mp3', vibration: true, visibility: 1 });
    await LocalNotifications.createChannel({ id: 'azan-default', name: 'Azan (phone tone)', importance: 4, vibration: true, visibility: 1 });
    await LocalNotifications.createChannel({ id: 'azan-silent', name: 'Azan (silent)', importance: 2, visibility: 1 });
    await LocalNotifications.createChannel({ id: 'prayer-reminder', name: 'Prayer reminder', importance: 4, vibration: true, visibility: 1 });
    await LocalNotifications.createChannel({ id: 'dhikr', name: 'Dhikr reminder', importance: 3, visibility: 1 });
    await LocalNotifications.createChannel({ id: 'ramadan', name: 'Sehri & Iftar', importance: 4, vibration: true, visibility: 1 });
    await LocalNotifications.createChannel({ id: 'daily-hadith', name: 'Hadith of the day', importance: 3, visibility: 1 });
    await LocalNotifications.createChannel({ id: 'daily-post', name: 'Daily reminder and nafl fasting', importance: 3, visibility: 1 });
  }
}
