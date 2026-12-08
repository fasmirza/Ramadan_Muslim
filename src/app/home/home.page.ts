import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { ModalController } from '@ionic/angular';
import { Share } from '@capacitor/share';
import { AdMob } from '@capacitor-community/admob';
import { Subscription } from 'rxjs';
import { QuranOptionsPage } from '../quran-options/quran-options.page';
import { DatesService } from '../services/dates.service';
import { Hadith, HADITH_LANGS, HadithLang, HadithService } from '../services/hadith.service';
import {
  DayTimes,
  PRAYER_NAMES,
  PrayerKey,
  PrayerTimesService,
  TimeWindow,
} from '../services/prayer-times.service';
import { countdown } from '../services/countdown';

interface PrayerChip {
  key: PrayerKey | 'sunrise';
  name: string;
  time: string;
  active: boolean;
  next: boolean;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePage implements OnDestroy {
  englishDate = '';
  banglaDate = '';
  banglaSeason = '';
  hijriArabic = '';
  hijriBangla = '';
  hijriEnglish = '';
  locationName = '';
  locating = false;

  nextName = '';
  nextNameAr = '';
  nextTime = '';
  nextCountdown = '';
  currentName = '';
  currentEnds = '';

  chips: PrayerChip[] = [];
  prohibited: { label: string; range: string; active: boolean }[] = [];
  prohibitedNow: TimeWindow | null = null;
  prohibitedLeft = '';

  isRamadan = false;
  ramadanDay = 0;
  ramadanStarts = '';
  daysToRamadan = 0;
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
    public modalCtrl: ModalController,
    public prayer: PrayerTimesService,
    public dates: DatesService,
    public hadithService: HadithService,
  ) {
    this.hadithLang = this.hadithService.language;
    this.subs.push(this.prayer.location$.subscribe(loc => {
      this.locationName = loc.name;
      this.refresh();
    }));
    this.subs.push(this.prayer.settings$.subscribe(() => this.refresh()));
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

  /** Recomputes everything that changes once a day or when settings/location change. */
  refresh() {
    const now = new Date();
    this.today = this.prayer.timesFor(now);
    this.englishDate = this.dates.englishDate(now);
    this.banglaDate = this.dates.banglaDate(now);
    this.banglaSeason = this.dates.banglaSeason(now);
    this.hijriArabic = this.dates.hijriArabic(now);
    this.hijriBangla = this.dates.hijriBangla(now);
    this.hijriEnglish = this.dates.hijriEnglish(now);

    this.isRamadan = this.dates.isRamadan(now);
    const ramadan = this.dates.ramadanDays(now);
    if (this.isRamadan) {
      const start = ramadan[0];
      this.ramadanDay = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - start.getTime()) / 86400000) + 1;
    } else if (ramadan.length) {
      const start = ramadan[0];
      this.daysToRamadan = Math.round((start.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86400000);
      this.ramadanStarts = start.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    }
    this.sehriEnds = this.prayer.formatTime(this.today.fajr);
    this.iftarTime = this.prayer.formatTime(this.today.maghrib);
    this.tick();
  }

  /** Runs every second: countdowns and which prayer / window is active. */
  tick() {
    const now = new Date();
    if (!this.today || this.today.date.getDate() !== now.getDate()) {
      this.refresh();
      return;
    }
    const isFriday = now.getDay() === 5;
    const name = (key: PrayerKey) => (key === 'dhuhr' && isFriday ? "Jumu'ah" : PRAYER_NAMES[key].en);

    const next = this.prayer.nextPrayer(now);
    this.nextName = name(next.key);
    this.nextNameAr = next.key === 'dhuhr' && isFriday ? 'الجمعة' : PRAYER_NAMES[next.key].ar;
    this.nextTime = this.prayer.formatTime(next.time);
    this.nextCountdown = countdown(next.time.getTime() - now.getTime());

    const current = this.prayer.currentPrayer(now);
    this.currentName = current ? name(current.key) : '';
    this.currentEnds = current ? this.prayer.formatTime(current.end) : '';

    const t = this.today;
    this.chips = [
      { key: 'fajr', name: name('fajr'), time: this.prayer.formatTime(t.fajr), active: current?.key === 'fajr', next: next.key === 'fajr' },
      { key: 'sunrise', name: 'Sunrise', time: this.prayer.formatTime(t.sunrise), active: false, next: false },
      { key: 'dhuhr', name: name('dhuhr'), time: this.prayer.formatTime(t.dhuhr), active: current?.key === 'dhuhr', next: next.key === 'dhuhr' },
      { key: 'asr', name: name('asr'), time: this.prayer.formatTime(t.asr), active: current?.key === 'asr', next: next.key === 'asr' },
      { key: 'maghrib', name: name('maghrib'), time: this.prayer.formatTime(t.maghrib), active: current?.key === 'maghrib', next: next.key === 'maghrib' },
      { key: 'isha', name: name('isha'), time: this.prayer.formatTime(t.isha), active: current?.key === 'isha', next: next.key === 'isha' },
    ];

    this.prohibitedNow = this.prayer.activeProhibited(now);
    this.prohibitedLeft = this.prohibitedNow ? countdown(this.prohibitedNow.end.getTime() - now.getTime()) : '';
    this.prohibited = this.prayer.prohibitedTimes(now).map(w => ({
      label: w.label,
      range: `${this.prayer.formatTime(w.start)} – ${this.prayer.formatTime(w.end)}`,
      active: now >= w.start && now < w.end,
    }));

    // Sehri / Iftar countdown: before Fajr → Sehri ends; before Maghrib → Iftar; after → tomorrow's Sehri.
    if (now < t.fajr) {
      this.fastingLabel = 'Sehri ends in';
      this.fastingCountdown = countdown(t.fajr.getTime() - now.getTime());
    } else if (now < t.maghrib) {
      this.fastingLabel = 'Iftar in';
      this.fastingCountdown = countdown(t.maghrib.getTime() - now.getTime());
    } else {
      const tomorrow = this.prayer.timesFor(this.prayer.addDays(now, 1));
      this.fastingLabel = 'Next Sehri ends in';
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

  async shareHadith() {
    if (!this.hadith) {
      return;
    }
    await Share.share({
      title: 'Hadith of the day',
      text: `${this.hadith.text}\n\n— ${this.bookName(this.hadith.book)} ${this.hadith.number}`,
      dialogTitle: 'Share hadith',
    });
  }

  async openQuran() {
    const modal = await this.modalCtrl.create({
      component: QuranOptionsPage,
      cssClass: 'myModal',
      breakpoints: [0, 0.3, 0.4, 0.6],
      initialBreakpoint: 0.3,
    });
    await modal.present();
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
