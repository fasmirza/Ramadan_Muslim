import { Component, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { countdown } from '../services/countdown';
import { DatesService } from '../services/dates.service';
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

/** Duas from authentic sources, with Bangla and English meanings. */
const DUAS = [
  {
    title: 'Dua when breaking the fast',
    arabic: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللَّهُ',
    bangla: 'পিপাসা দূর হয়েছে, শিরাগুলো সিক্ত হয়েছে এবং আল্লাহ চাহেন তো সওয়াব নির্ধারিত হয়েছে।',
    english: 'The thirst has gone, the veins are moistened, and the reward is assured, if Allah wills.',
    source: 'Sunan Abu Dawud 2357',
  },
  {
    title: 'Dua at Iftar',
    arabic: 'اللَّهُمَّ لَكَ صُمْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ',
    bangla: 'হে আল্লাহ! আমি তোমারই জন্য রোজা রেখেছি এবং তোমারই রিজিক দিয়ে ইফতার করছি।',
    english: 'O Allah, for You I have fasted, and with Your provision I break my fast.',
    source: 'Sunan Abu Dawud 2358',
  },
  {
    title: 'Laylat al-Qadr',
    arabic: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
    bangla: 'হে আল্লাহ! তুমি ক্ষমাশীল, ক্ষমা করতে ভালোবাস; অতএব আমাকে ক্ষমা করো।',
    english: 'O Allah, You are Most Forgiving and love forgiveness, so forgive me.',
    source: "Jami' at-Tirmidhi 3513",
  },
];

@Component({
  selector: 'app-ramadan',
  templateUrl: './ramadan.page.html',
  styleUrls: ['./ramadan.page.scss'],
})
export class RamadanPage implements OnDestroy {
  duas = DUAS;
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

  constructor(private prayer: PrayerTimesService, private dates: DatesService) {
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
      this.headline = `Ramadan Mubarak · Roza ${n}`;
      this.subline = `${ramadan.length - n} days remaining`;
    } else if (ramadan.length) {
      const startMidnight = ramadan[0].getTime();
      const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      const days = Math.round((startMidnight - todayMidnight) / 86400000);
      this.headline = `Ramadan ${this.hijriYear} in ${days} days`;
      this.subline = 'Expected to begin ' + ramadan[0].toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
        + ' (depends on moon sighting)';
    }

    this.days = ramadan.map((d, i) => {
      const t = this.prayer.timesFor(d);
      return {
        roza: i + 1,
        date: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
        dateBn: this.dates.banglaDayMonth(d),
        weekday: d.toLocaleDateString('en-GB', { weekday: 'short' }),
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
      this.label = 'Sehri ends in';
      this.countdownText = countdown(t.fajr.getTime() - now.getTime());
      this.progress = 0;
    } else if (now < t.maghrib) {
      this.label = 'Iftar in';
      this.countdownText = countdown(t.maghrib.getTime() - now.getTime());
      this.progress = (now.getTime() - t.fajr.getTime()) / (t.maghrib.getTime() - t.fajr.getTime());
    } else {
      const tomorrow = this.prayer.timesFor(this.prayer.addDays(now, 1));
      this.label = 'Next Sehri ends in';
      this.countdownText = countdown(tomorrow.fajr.getTime() - now.getTime());
      this.progress = 1;
    }
  }
}
