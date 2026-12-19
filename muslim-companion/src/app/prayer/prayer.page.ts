import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { countdown } from '../services/countdown';
import { DatesService } from '../services/dates.service';
import { LangService } from '../services/lang.service';
import { NotificationService } from '../services/notification.service';
import {
  CALCULATION_METHODS,
  NAFL_NAMES,
  PRAYER_KEYS,
  PRAYER_NAMES,
  PrayerKey,
  PrayerTimesService,
} from '../services/prayer-times.service';

interface Row {
  key: PrayerKey | 'sunrise';
  name: string;
  nameAr: string;
  time: string;
  ends: string;
  active: boolean;
  next: boolean;
  azanOn?: boolean;
}

@Component({
  selector: 'app-prayer',
  templateUrl: './prayer.page.html',
  styleUrls: ['./prayer.page.scss'],
})
export class PrayerPage implements OnDestroy {
  day = new Date();
  isToday = true;
  localDate = '';
  banglaDate = '';
  hijriArabic = '';
  hijriLocal = '';
  locationName = '';
  methodLabel = '';
  rows: Row[] = [];
  prohibited: { label: string; range: string; active: boolean }[] = [];
  nafl: { key: string; name: string; ar: string; range: string; best: string; note: string; active: boolean }[] = [];
  nextName = '';
  nextCountdown = '';

  private timer: any;
  private subs: Subscription[] = [];

  constructor(
    public prayer: PrayerTimesService,
    public dates: DatesService,
    public notifications: NotificationService,
    private router: Router,
    private toast: ToastController,
    private lang: LangService,
  ) {
    this.subs.push(this.prayer.location$.subscribe(loc => {
      this.locationName = loc.name;
      this.build();
    }));
    this.subs.push(this.prayer.settings$.subscribe(() => this.build()));
  }

  ionViewWillEnter() {
    this.build();
    clearInterval(this.timer);
    this.timer = setInterval(() => this.tickCountdown(), 1000);
  }

  ionViewWillLeave() {
    clearInterval(this.timer);
  }

  ngOnDestroy() {
    clearInterval(this.timer);
    this.subs.forEach(s => s.unsubscribe());
  }

  shiftDay(n: number) {
    this.day = n === 0 ? new Date() : this.prayer.addDays(this.day, n);
    this.build();
  }

  async toggleAzan(row: Row, ev: Event) {
    ev.stopPropagation();
    if (row.key === 'sunrise') {
      return;
    }
    const settings = this.notifications.settings;
    settings.azan[row.key].enabled = !settings.azan[row.key].enabled;
    if (settings.azan[row.key].enabled) {
      await this.notifications.requestPermission();
    }
    await this.notifications.saveSettings(settings);
    row.azanOn = settings.azan[row.key].enabled;
    const t = await this.toast.create({
      message: this.lang.t(row.azanOn ? 'prayer.azan_on' : 'prayer.azan_off', { name: row.name }),
      duration: 1500,
      position: 'bottom',
    });
    t.present();
  }

  openSettings() {
    this.router.navigate(['/tabs/settings']);
  }

  private build() {
    const now = new Date();
    const d = this.day;
    this.isToday = d.toDateString() === now.toDateString();
    const lang = this.lang.code;
    this.localDate = this.dates.localDate(this.prayer.calendarDay(d));
    this.hijriArabic = this.dates.hijriArabic(d);
    // The Arabic line already shows the Hijri date for Arabic.
    this.hijriLocal = lang === 'ar' ? '' : this.dates.hijriLocal(d);
    // Bangla calendar for Bangla and English (the app's home audience is Bangladesh).
    this.banglaDate = lang === 'bn' || lang === 'en' ? this.dates.banglaDate(d) : '';
    this.methodLabel = (CALCULATION_METHODS.find(m => m.key === this.prayer.method)?.label || this.prayer.method)
      + ' · ' + this.lang.t('Asr') + ': ' + this.lang.t(this.prayer.settings.madhab === 'hanafi' ? 'Hanafi' : "Shafi'i");

    const t = this.prayer.timesFor(d);
    const current = this.isToday ? this.prayer.currentPrayer(now) : null;
    const next = this.isToday ? this.prayer.nextPrayer(now) : null;
    const azan = this.notifications.settings.azan;
    const isFriday = d.getDay() === 5;
    const ends: Record<PrayerKey, Date> = {
      fajr: t.sunrise,
      dhuhr: t.asr,
      asr: t.sunset,
      maghrib: t.isha,
      isha: this.prayer.timesFor(this.prayer.addDays(d, 1)).fajr,
    };

    this.rows = [];
    PRAYER_KEYS.forEach(key => {
      const jumuah = key === 'dhuhr' && isFriday;
      this.rows.push({
        key,
        name: this.prayer.prayerName(key, d),
        nameAr: jumuah ? 'الجمعة' : PRAYER_NAMES[key].ar,
        time: this.prayer.formatTime(t[key]),
        ends: this.prayer.formatTime(ends[key]),
        active: current?.key === key,
        next: next?.key === key && next.time.toDateString() === d.toDateString(),
        azanOn: azan[key].enabled,
      });
      if (key === 'fajr') {
        this.rows.push({
          key: 'sunrise',
          name: this.prayer.prayerName('sunrise'),
          nameAr: 'الشروق',
          time: this.prayer.formatTime(t.sunrise),
          ends: '',
          active: false,
          next: false,
        });
      }
    });

    this.prohibited = this.prayer.prohibitedTimes(d).map(w => ({
      label: this.prayer.prohibitedLabel(w.key),
      range: `\u2068${this.prayer.formatTime(w.start)}\u2069 – \u2068${this.prayer.formatTime(w.end)}\u2069`,
      active: this.isToday && now >= w.start && now < w.end,
    }));
    const range = (a: Date, b: Date) => `\u2068${this.prayer.formatTime(a)}\u2069 – \u2068${this.prayer.formatTime(b)}\u2069`;
    this.nafl = this.prayer.naflTimes(d).map(w => ({
      key: w.key,
      name: this.prayer.naflName(w.key),
      ar: NAFL_NAMES[w.key].ar,
      range: range(w.start, w.end),
      best: w.best ? this.prayer.formatTime(w.best) : '',
      note: `nafl.${w.key}_note`,
      active: this.isToday && now >= w.start && now < w.end,
    }));
    this.tickCountdown();
  }

  private tickCountdown() {
    const now = new Date();
    const next = this.prayer.nextPrayer(now);
    this.nextName = this.prayer.prayerName(next.key, next.time);
    this.nextCountdown = countdown(next.time.getTime() - now.getTime());
    // Roll the highlighted row over when a prayer starts.
    if (this.isToday) {
      const current = this.prayer.currentPrayer(now);
      const changed = this.rows.some(r => r.active !== (current?.key === r.key));
      if (changed) {
        this.build();
      }
    }
  }
}
