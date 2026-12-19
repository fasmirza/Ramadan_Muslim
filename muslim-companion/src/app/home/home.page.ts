import { TranslateService } from '@ngx-translate/core';
import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Share } from '@capacitor/share';
import { AdMob } from '@capacitor-community/admob';
import { Subscription } from 'rxjs';
import { countdown } from '../services/countdown';
import { Sky, skyAt } from '../services/sky';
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
import { AmalService, DEEDS } from '../services/amal.service';
import { DisplayService, HomeCard } from '../services/display.service';
import { TrackerService } from '../services/tracker.service';
import { InboxService } from '../services/inbox.service';
import { Companion, SahabaService } from '../services/sahaba.service';
import { shortcut, Shortcut } from '../services/shortcuts';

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
  /** The prohibited window whose banner the user closed. */
  bannerClosed = '';
  readonly quickDeeds = DEEDS[1].deeds.filter(d => ['quran', 'durood', 'istighfar', 'morning'].includes(d.key));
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

  /** The header's sky: colours, sun or moon position and stars follow the time of day. */
  sky?: Sky;
  /** Fixed star positions (percent of the header) and sizes. */
  readonly stars = Array.from({ length: 26 }, (_, i) => ({
    x: (i * 37 + 11) % 97,
    y: (i * 53 + 7) % 62,
    r: 1 + ((i * 7) % 3) * 0.6,
    delay: (i % 5) * 0.7,
  }));

  rows: PrayerRow[] = [];
  shortcuts: Shortcut[] = [];
  nafl: { name: string; range: string; active: boolean }[] = [];
  companion: { companion: Companion; hook: string } | null = null;
  companionColor = '';
  sahabaRead = 0;
  sahabaTotal = 0;
  unread = 0;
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
    private translate: TranslateService,
    public router: Router,
    public prayer: PrayerTimesService,
    public dates: DatesService,
    public hadithService: HadithService,
    public tracker: TrackerService,
    public lang: LangService,
    public display: DisplayService,
    public amal: AmalService,
    private inbox: InboxService,
    private sahaba: SahabaService,
  ) {
    this.subs.push(this.display.settings$.subscribe(s => {
      this.shortcuts = s.homeShortcuts.map(shortcut).filter(Boolean);
    }));
    this.subs.push(this.inbox.unread$.subscribe(n => (this.unread = n)));
    this.hadithLang = this.hadithService.language;
    this.subs.push(this.prayer.location$.subscribe(loc => {
      this.locationName = loc.name.split(',')[0];
      this.refresh();
    }));
    this.subs.push(this.prayer.settings$.subscribe(() => this.refresh()));
    // The date and times on the page are text in the app language.
    this.subs.push(this.translate.onLangChange.subscribe(() => {
      this.refresh();
      this.hadithLang = this.hadithService.language;
      this.loadHadith();
      this.loadCompanion();
    }));
    this.subs.push(this.tracker.changed$.subscribe(() => this.tick()));
    this.initAds();
  }

  ionViewWillEnter() {
    this.refresh();
    this.loadHadith();
    this.loadCompanion();
    this.inbox.updateUnread();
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

  async doRefresh(ev: any) {
    await this.prayer.refreshLocation();
    this.refresh();
    await this.loadHadith();
    ev.target.complete();
  }

  order(card: HomeCard): number {
    return this.display.settings.homeOrder.indexOf(card);
  }

  shown(card: HomeCard): boolean {
    return !this.display.settings.homeHidden.includes(card);
  }

  async loadCompanion() {
    this.companion = await this.sahaba.ofDay(this.lang.code);
    this.companionColor = this.companion ? this.sahaba.meta(this.companion.companion.id)?.color : '';
    this.sahabaTotal = (await this.sahaba.list(this.lang.code)).length;
    this.sahabaRead = this.sahaba.countRead();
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
    this.today = this.prayer.timesFor(now);
    this.topLine = this.dates.topLine(this.today.date);
    this.bottomLine = this.dates.bottomLine(this.today.date);
    this.sunrise = this.prayer.formatTime(this.today.sunrise);
    this.sunset = this.prayer.formatTime(this.today.sunset);

    this.isRamadan = this.dates.isRamadan(this.today.date);
    const ramadan = this.dates.ramadanDays(this.today.date);
    const midnight = this.today.date.getTime();
    if (this.isRamadan && ramadan.length) {
      this.ramadanDay = this.lang.num(Math.round((midnight - ramadan[0].getTime()) / 86400000) + 1);
    } else if (ramadan.length) {
      this.daysToRamadan = this.lang.num(Math.round((ramadan[0].getTime() - midnight) / 86400000));
      this.ramadanStarts = this.dates.dayMonth(ramadan[0]);
    }
    this.sehriEnds = this.prayer.formatTime(this.today.fajr);
    this.iftarTime = this.prayer.formatTime(this.today.maghrib);
    this.tick();
  }

  /** Every second: gauge, highlighted row, countdowns. */
  tick() {
    const now = new Date();
    if (!this.today || this.today.date.getTime() !== this.prayer.calendarDay(now).getTime()) {
      this.refresh();
      return;
    }
    const t = this.today;
    this.sky = skyAt(now, this.prayer.timesFor(this.prayer.addDays(now, -1)), t, this.prayer.timesFor(this.prayer.addDays(now, 1)));
    const current = this.prayer.currentPrayer(now);
    const next = this.prayer.nextPrayer(now);
    const t_ = (key: string) => this.lang.t(key);

    // Gauge: how far through the current prayer's time we are; before Dhuhr, the
    // sunrise→Dhuhr gap counts down to Dhuhr instead.
    let start: Date;
    let end: Date;
    if (current) {
      start = current.start;
      end = current.end;
      this.gaugeTitle = this.prayer.prayerName(current.key, now);
      this.gaugeNext = this.prayer.prayerName(next.key, next.time);
      this.gaugeLabel = t_('Time remaining');
    } else {
      start = t.sunrise;
      end = t.dhuhr;
      this.gaugeTitle = this.prayer.prayerName('dhuhr', now);
      this.gaugeNext = '';
      this.gaugeLabel = t_('Starts in');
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
      range: this.timeRange(t[key], ends[key]),
      current: current?.key === key && (key !== 'isha' || now >= t.isha),
      next: next.key === key && this.prayer.calendarDay(next.time).getTime() === t.date.getTime(),
      done: this.tracker.isDone(key, now),
      future: t[key] > now,
    }));
    this.doneCount = this.tracker.countDone(now);

    this.nafl = this.prayer.naflTimes(now).map(w => ({
      name: this.prayer.naflName(w.key),
      range: this.timeRange(w.key === 'tahajjud' ? w.best : w.start, w.end),
      active: now >= w.start && now < w.end,
    }));

    this.prohibitedNow = this.prayer.activeProhibited(now);
    if (this.prohibitedNow) {
      // The gauge counts down the prohibited time instead.
      const { start: from, end: until } = this.prohibitedNow;
      const q = (now.getTime() - from.getTime()) / (until.getTime() - from.getTime());
      this.arcDone = q * ARC_LENGTH;
      this.dotX = 120 - 100 * Math.cos(q * Math.PI);
      this.dotY = 120 - 100 * Math.sin(q * Math.PI);
      this.gaugeTitle = t_('Prohibited time');
      this.gaugeNext = '';
      this.gaugeLabel = t_('Time remaining');
      this.gaugeCountdown = countdown(until.getTime() - now.getTime());
    } else {
      this.bannerClosed = '';
    }
    this.prohibitedLeft = this.prohibitedNow ? countdown(this.prohibitedNow.end.getTime() - now.getTime()) : '';
    this.prohibited = this.prayer.prohibitedTimes(now).map(w => ({
      label: this.prayer.prohibitedLabel(w.key),
      range: this.timeRange(w.start, w.end),
      active: now >= w.start && now < w.end,
    }));

    if (now < t.fajr) {
      this.fastingLabel = t_('Sehri ends in');
      this.fastingCountdown = countdown(t.fajr.getTime() - now.getTime());
    } else if (now < t.maghrib) {
      this.fastingLabel = t_('Iftar in');
      this.fastingCountdown = countdown(t.maghrib.getTime() - now.getTime());
    } else {
      const tomorrow = this.prayer.timesFor(this.prayer.addDays(now, 1));
      this.fastingLabel = t_('Next Sehri ends in');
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
      title: this.lang.t('Prayer times'),
      text: `${this.topLine}\n${this.bottomLine}\n${this.prayer.location.name}\n\n${lines.join('\n')}`,
      dialogTitle: this.lang.t('Share prayer times'),
    });
  }

  async shareHadith() {
    if (!this.hadith) {
      return;
    }
    await Share.share({
      text: `${this.hadith.text}\n\n— ${this.bookName(this.hadith.book)} ${this.hadith.number}`,
      dialogTitle: this.lang.t('Share hadith'),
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

  /** "5:09 AM - 6:29 AM", each time bidi-isolated so the order stays right in RTL layouts. */
  private timeRange(start: Date, end: Date): string {
    const iso = (d: Date) => `\u2068${this.prayer.formatTime(d)}\u2069`;
    return `${iso(start)} - ${iso(end)}`;
  }
}
