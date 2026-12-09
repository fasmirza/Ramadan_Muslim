import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Share } from '@capacitor/share';
import { AdMob } from '@capacitor-community/admob';
import { Subscription } from 'rxjs';
import { countdown } from '../services/countdown';
import { DatesService } from '../services/dates.service';
import { Hadith, HADITH_LANGS, HadithLang, HadithService } from '../services/hadith.service';
import { LangService } from '../services/lang.service';
import {
  DayTimes,
  PRAYER_KEYS,
  PrayerKey,
  PrayerTimesService,
  TimeWindow,
} from '../services/prayer-times.service';
import { TrackerService } from '../services/tracker.service';

interface PrayerRow {
  key: PrayerKey;
  name: string;
  icon: string;
  range: string;
  current: boolean;
  next: boolean;
  done: boolean;
  /** Not started yet today, so it can't be ticked. */
  future: boolean;
}

const ICONS: Record<PrayerKey, string> = {
  fajr: 'partly-sunny-outline',
  dhuhr: 'sunny-outline',
  asr: 'sunny-outline',
  maghrib: 'cloudy-night-outline',
  isha: 'moon-outline',
};

/** Length of the semicircle arc in the gauge (π × r, r = 100). */
const ARC_LENGTH = Math.PI * 100;

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePage implements OnDestroy {
  topLine = '';
  bottomLine = '';
  locationName = '';
  locating = false;
  sunrise = '';
  sunset = '';

  gaugeTitle = '';
  gaugeNext = '';
  gaugeLabel = '';
  gaugeCountdown = '';
  arcLength = ARC_LENGTH;
  arcDone = 0;
  dotX = 20;
  dotY = 120;

  rows: PrayerRow[] = [];
  doneCount = 0;

  prohibited: { label: string; range: string; active: boolean }[] = [];
  prohibitedNow: TimeWindow | null = null;
  prohibitedLeft = '';

  isRamadan = false;
  ramadanDay = '';
  daysToRamadan = '';
  ramadanStarts = '';
  sehriEnds = '';
  iftarTime = '';
  fastingLabel = '';
  fastingCountdown = '';

  hadith: Hadith | null = null;
  hadithLoading = false;
  hadithError = false;
  hadithExpanded = false;
  hadithLangs = HADITH_LANGS;
  hadithLang: HadithLang;

  private timer: any;
  private subs: Subscription[] = [];
  private today: DayTimes;

  constructor(
    public router: Router,
    public prayer: PrayerTimesService,
    public dates: DatesService,
    public hadithService: HadithService,
    public tracker: TrackerService,
    public lang: LangService,
  ) {
    this.hadithLang = this.hadithService.language;
    this.subs.push(this.prayer.location$.subscribe(loc => {
      this.locationName = loc.name.split(',')[0];
      this.refresh();
    }));
    this.subs.push(this.prayer.settings$.subscribe(() => this.refresh()));
    this.subs.push(this.tracker.changed$.subscribe(() => this.tick()));
    this.initAds();
  }

  ionViewWillEnter() {
    this.refresh();
    this.loadHadith();
    clearInterval(this.timer);
    this.timer = setInterval(() => this.tick(), 1000);
  }

  ionViewWillLeave() {
    clearInterval(this.timer);
  }

  ngOnDestroy() {
    clearInterval(this.timer);
    this.subs.forEach(s => s.unsubscribe());
  }

  async updateLocation() {
    this.locating = true;
    await this.prayer.refreshLocation();
    this.locating = false;
  }

  async doRefresh(ev: any) {
    await this.prayer.refreshLocation();
    this.refresh();
    await this.loadHadith();
    ev.target.complete();
  }

  toggleDone(row: PrayerRow, ev: Event) {
    ev.stopPropagation();
    if (row.future) {
      return;
    }
    this.tracker.toggle(row.key);
  }

  /** Everything that changes once a day or with settings / location. */
  refresh() {
    const now = new Date();
    const bn = this.lang.bn;
    this.today = this.prayer.timesFor(now);
    this.topLine = this.dates.weekdayHijri(now, bn);
    this.bottomLine = this.dates.gregorianBangla(now, bn);
    this.sunrise = this.prayer.formatTime(this.today.sunrise);
    this.sunset = this.prayer.formatTime(this.today.sunset);

    this.isRamadan = this.dates.isRamadan(now);
    const ramadan = this.dates.ramadanDays(now);
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    if (this.isRamadan && ramadan.length) {
      this.ramadanDay = this.lang.num(Math.round((midnight - ramadan[0].getTime()) / 86400000) + 1);
    } else if (ramadan.length) {
      this.daysToRamadan = this.lang.num(Math.round((ramadan[0].getTime() - midnight) / 86400000));
      this.ramadanStarts = bn
        ? this.dates.gregorianBangla(ramadan[0], true).split(',')[0]
        : ramadan[0].toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
    }
    this.sehriEnds = this.prayer.formatTime(this.today.fajr);
    this.iftarTime = this.prayer.formatTime(this.today.maghrib);
    this.tick();
  }

  /** Every second: gauge, highlighted row, countdowns. */
  tick() {
    const now = new Date();
    if (!this.today || this.today.date.getDate() !== now.getDate()) {
      this.refresh();
      return;
    }
    const t = this.today;
    const current = this.prayer.currentPrayer(now);
    const next = this.prayer.nextPrayer(now);
    const bn = this.lang.bn;

    // Gauge: how far through the current prayer's time we are; before Dhuhr, the
    // sunrise→Dhuhr gap counts down to Dhuhr instead.
    let start: Date;
    let end: Date;
    if (current) {
      start = current.start;
      end = current.end;
      this.gaugeTitle = this.prayer.prayerName(current.key, now);
      this.gaugeNext = this.prayer.prayerName(next.key, next.time);
      this.gaugeLabel = bn ? 'শেষ হতে বাকি' : 'Time remaining';
    } else {
      start = t.sunrise;
      end = t.dhuhr;
      this.gaugeTitle = this.prayer.prayerName('dhuhr', now);
      this.gaugeNext = '';
      this.gaugeLabel = bn ? 'শুরু হতে বাকি' : 'Starts in';
    }
    const p = Math.min(1, Math.max(0, (now.getTime() - start.getTime()) / (end.getTime() - start.getTime())));
    this.arcDone = p * ARC_LENGTH;
    const angle = Math.PI - p * Math.PI;
    this.dotX = 120 + 100 * Math.cos(angle);
    this.dotY = 120 - 100 * Math.sin(angle);
    this.gaugeCountdown = countdown(end.getTime() - now.getTime());

    const ends: Record<PrayerKey, Date> = {
      fajr: t.sunrise,
      dhuhr: t.asr,
      asr: t.sunset,
      maghrib: t.isha,
      isha: this.prayer.timesFor(this.prayer.addDays(now, 1)).fajr,
    };
    this.rows = PRAYER_KEYS.map(key => ({
      key,
      name: this.prayer.prayerName(key, now),
      icon: ICONS[key],
      range: `${this.prayer.formatTime(t[key])} - ${this.prayer.formatTime(ends[key])}`,
      current: current?.key === key && (key !== 'isha' || now >= t.isha),
      next: next.key === key && next.time.getDate() === now.getDate(),
      done: this.tracker.isDone(key, now),
      future: t[key] > now,
    }));
    this.doneCount = this.tracker.countDone(now);

    this.prohibitedNow = this.prayer.activeProhibited(now);
    this.prohibitedLeft = this.prohibitedNow ? countdown(this.prohibitedNow.end.getTime() - now.getTime()) : '';
    const labels: Record<string, string> = bn
      ? { sunrise: 'সূর্যোদয়', zawal: 'দুপুর (যাওয়াল)', sunset: 'সূর্যাস্ত' }
      : { sunrise: 'Sunrise', zawal: 'Zawal (midday)', sunset: 'Sunset' };
    this.prohibited = this.prayer.prohibitedTimes(now).map(w => ({
      label: labels[w.key],
      range: `${this.prayer.formatTime(w.start)} - ${this.prayer.formatTime(w.end)}`,
      active: now >= w.start && now < w.end,
    }));

    if (now < t.fajr) {
      this.fastingLabel = bn ? 'সাহরি শেষ হতে' : 'Sehri ends in';
      this.fastingCountdown = countdown(t.fajr.getTime() - now.getTime());
    } else if (now < t.maghrib) {
      this.fastingLabel = bn ? 'ইফতার হতে' : 'Iftar in';
      this.fastingCountdown = countdown(t.maghrib.getTime() - now.getTime());
    } else {
      const tomorrow = this.prayer.timesFor(this.prayer.addDays(now, 1));
      this.fastingLabel = bn ? 'পরের সাহরি শেষ হতে' : 'Next Sehri ends in';
      this.fastingCountdown = countdown(tomorrow.fajr.getTime() - now.getTime());
    }
  }

  async loadHadith() {
    this.hadithLoading = true;
    this.hadithError = false;
    try {
      this.hadith = await this.hadithService.dailyHadith(new Date(), this.hadithLang);
    } catch (e) {
      console.warn('Daily hadith unavailable', e);
      this.hadithError = !this.hadith;
    }
    this.hadithLoading = false;
  }

  setHadithLang(lang: HadithLang) {
    this.hadithLang = lang;
    this.hadithService.language = lang;
    this.hadithExpanded = false;
    this.loadHadith();
  }

  bookName(key: string): string {
    const book = this.hadithService.book(key);
    if (!book) {
      return key;
    }
    return this.hadithLang === 'ben' ? book.nameBn : this.hadithLang === 'ara' ? book.nameAr : book.name;
  }

  async shareToday() {
    const t = this.today;
    const lines = PRAYER_KEYS.map(k => `${this.prayer.prayerName(k)}: ${this.prayer.formatTime(t[k])}`);
    await Share.share({
      title: this.lang.pick('Prayer times', 'নামাজের সময়'),
      text: `${this.topLine}\n${this.bottomLine}\n${this.prayer.location.name}\n\n${lines.join('\n')}`,
      dialogTitle: this.lang.pick('Share prayer times', 'নামাজের সময় শেয়ার করুন'),
    });
  }

  async shareHadith() {
    if (!this.hadith) {
      return;
    }
    await Share.share({
      text: `${this.hadith.text}\n\n— ${this.bookName(this.hadith.book)} ${this.hadith.number}`,
      dialogTitle: this.lang.pick('Share hadith', 'হাদিস শেয়ার করুন'),
    });
  }

  go(path: string) {
    this.router.navigate([path]);
  }

  /** Other pages still show ads, which need AdMob initialised once. */
  private async initAds() {
    try {
      await AdMob.initialize({ initializeForTesting: true });
    } catch (e) {
      console.warn('AdMob init failed', e);
    }
  }
}
