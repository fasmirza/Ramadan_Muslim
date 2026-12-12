import { Component, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { countdown } from '../services/countdown';
import { DatesService } from '../services/dates.service';
import { LangService } from '../services/lang.service';
import { duaPronunciation } from '../services/datas/dua-texts';
import { RAMADAN_DUA_TEXTS } from '../services/datas/dua-texts-more';
import { PrayerTimesService } from '../services/prayer-times.service';

interface FastDay {
  roza: number;
  date: string;
  dateBn: string;
  weekday: string;
  sehri: string;
  iftar: string;
  today: boolean;
  past: boolean;
}

/** Duas from authentic sources. Bangla meaning inline; other languages via the dua.* keys. */
const DUAS = [
  {
    title: 'Dua when breaking the fast',
    arabic: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللَّهُ',
    bangla: 'পিপাসা দূর হয়েছে, শিরাগুলো সিক্ত হয়েছে এবং আল্লাহ চাহেন তো সওয়াব নির্ধারিত হয়েছে।',
    key: 'dua.iftar1',
    book: 'Sunan Abu Dawud',
    number: 2357,
  },
  {
    title: 'Dua at Iftar',
    arabic: 'اللَّهُمَّ لَكَ صُمْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ',
    bangla: 'হে আল্লাহ! আমি তোমারই জন্য রোজা রেখেছি এবং তোমারই রিজিক দিয়ে ইফতার করছি।',
    key: 'dua.iftar2',
    book: 'Sunan Abu Dawud',
    number: 2358,
  },
  {
    title: 'Laylat al-Qadr',
    arabic: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
    bangla: 'হে আল্লাহ! তুমি ক্ষমাশীল, ক্ষমা করতে ভালোবাস; অতএব আমাকে ক্ষমা করো।',
    key: 'dua.qadr',
    book: "Jami' at-Tirmidhi",
    number: 3513,
  },
];

@Component({
  selector: 'app-ramadan',
  templateUrl: './ramadan.page.html',
  styleUrls: ['./ramadan.page.scss'],
})
export class RamadanPage implements OnDestroy {
  duas = DUAS;

  pron(key: string): string {
    return duaPronunciation(RAMADAN_DUA_TEXTS[key], this.lang.code);
  }
  isRamadan = false;
  hijriYear = 0;
  headline = '';
  subline = '';
  todaySehri = '';
  todayIftar = '';
  label = '';
  countdownText = '';
  progress = 0;
  days: FastDay[] = [];
  locationName = '';

  private timer: any;
  private sub: Subscription;

  constructor(private prayer: PrayerTimesService, private dates: DatesService, public lang: LangService) {
    this.sub = this.prayer.location$.subscribe(loc => {
      this.locationName = loc.name;
      this.build();
    });
  }

  ionViewWillEnter() {
    this.build();
    clearInterval(this.timer);
    this.timer = setInterval(() => this.tick(), 1000);
  }

  ionViewWillLeave() {
    clearInterval(this.timer);
  }

  ngOnDestroy() {
    clearInterval(this.timer);
    this.sub.unsubscribe();
  }

  private build() {
    const now = new Date();
    const todayKey = now.toDateString();
    const ramadan = this.dates.ramadanDays(now);
    this.isRamadan = this.dates.isRamadan(now);
    this.hijriYear = ramadan.length ? this.dates.hijri(ramadan[0]).year : 0;

    if (this.isRamadan) {
      const n = ramadan.findIndex(d => d.toDateString() === todayKey) + 1;
      this.headline = this.lang.t('ramadan.mubarak_day', { n: this.lang.num(n) });
      this.subline = this.lang.t('ramadan.days_left', { n: this.lang.num(ramadan.length - n) });
    } else if (ramadan.length) {
      const startMidnight = ramadan[0].getTime();
      const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      const days = Math.round((startMidnight - todayMidnight) / 86400000);
      this.headline = this.lang.t('ramadan.in_days', { year: this.lang.num(this.hijriYear), n: this.lang.num(days) });
      this.subline = this.lang.t('ramadan.expected', { date: this.dates.localDate(ramadan[0]) });
    }

    this.days = ramadan.map((d, i) => {
      const t = this.prayer.timesFor(d);
      return {
        roza: i + 1,
        date: this.dates.dayMonth(d),
        dateBn: this.lang.bn || this.lang.code === 'en' ? this.dates.banglaDayMonth(d) : '',
        weekday: this.dates.weekdayShort(d),
        sehri: this.prayer.formatTime(t.fajr),
        iftar: this.prayer.formatTime(t.maghrib),
        today: d.toDateString() === todayKey,
        past: d < new Date(now.getFullYear(), now.getMonth(), now.getDate()),
      };
    });
    this.tick();
  }

  private tick() {
    const now = new Date();
    const t = this.prayer.timesFor(now);
    this.todaySehri = this.prayer.formatTime(t.fajr);
    this.todayIftar = this.prayer.formatTime(t.maghrib);
    if (now < t.fajr) {
      this.label = this.lang.t('Sehri ends in');
      this.countdownText = countdown(t.fajr.getTime() - now.getTime());
      this.progress = 0;
    } else if (now < t.maghrib) {
      this.label = this.lang.t('Iftar in');
      this.countdownText = countdown(t.maghrib.getTime() - now.getTime());
      this.progress = (now.getTime() - t.fajr.getTime()) / (t.maghrib.getTime() - t.fajr.getTime());
    } else {
      const tomorrow = this.prayer.timesFor(this.prayer.addDays(now, 1));
      this.label = this.lang.t('Next Sehri ends in');
      this.countdownText = countdown(tomorrow.fajr.getTime() - now.getTime());
      this.progress = 1;
    }
  }
}
