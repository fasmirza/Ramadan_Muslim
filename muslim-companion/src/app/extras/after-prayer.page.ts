import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { AFTER_PRAYER_TEXTS, HASHR_ARABIC } from '../services/datas/after-prayer-texts';
import { DHIKR_PRESETS } from '../services/datas/dhikr-presets';
import { DUA_TEXTS, DuaText, duaMeaning, duaPronunciation } from '../services/datas/dua-texts';
import { RUQYAH_TEXTS } from '../services/datas/ruqyah-texts';
import { LangService } from '../services/lang.service';
import { PRAYER_KEYS, PrayerKey, PrayerTimesService } from '../services/prayer-times.service';

/**
 * One Sunnah deed after a prayer. Its title and note are i18n keys `ap.<id>` and `ap.<id>.note`.
 * Words come from `arabic` + `text`, or from Ruqyah verses (`ruqyah`, Arabic read from ruqyah.json).
 */
interface Deed {
  id: string;
  /** Which prayers it follows; omitted = after every obligatory prayer. */
  prayers?: PrayerKey[];
  /** How many times; `fajrMaghrib` overrides it after Fajr and Maghrib. */
  times?: number;
  fajrMaghrib?: number;
  arabic?: string;
  text?: DuaText;
  ruqyah?: number[];
  /** Tasbih preset to open for counting. */
  dhikr?: string;
  /** Surah to listen to on the Quran Audio page. */
  play?: number;
  /** Book and number, comma separated; book names are i18n keys. */
  source: string;
}

const MORNING_EVENING: PrayerKey[] = ['fajr', 'maghrib'];
const T = AFTER_PRAYER_TEXTS;
const preset = (id: string) => DHIKR_PRESETS.find(p => p.id === id)!;

const DEEDS: Deed[] = [
  // After every obligatory prayer
  { id: 'istighfar', arabic: 'أَسْتَغْفِرُ اللَّهَ (٣) اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ', text: DUA_TEXTS['After Compulsory Prayer'], source: 'Sahih Muslim 591' },
  { id: 'mulk', arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ', text: T.mulk, source: 'Sahih al-Bukhari 844' },
  { id: 'tasbih', arabic: 'سُبْحَانَ اللَّهِ (٣٣) الْحَمْدُ لِلَّهِ (٣٣) اللَّهُ أَكْبَرُ (٣٣) لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ', text: T.tasbih, dhikr: 'subhan', source: 'Sahih Muslim 597' },
  { id: 'kursi', ruqyah: [1], source: "Sunan an-Nasa'i (as-Sunan al-Kubra) 9928" },
  { id: 'quls', ruqyah: [3, 4, 5], times: 1, fajrMaghrib: 3, source: 'Sunan Abu Dawud 1523, Sunan Abu Dawud 5082' },
  { id: 'help', arabic: 'اللَّهُمَّ أَعِنِّي عَلَىٰ ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ', text: T.help, source: 'Sunan Abu Dawud 1522' },
  // Fajr (and Maghrib: the morning and evening adhkar)
  { id: 'ilm', prayers: ['fajr'], arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا', text: T.ilm, source: 'Sunan Ibn Majah 925' },
  { id: 'ten', prayers: MORNING_EVENING, times: 10, arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، يُحْيِي وَيُمِيتُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ', text: T.ten, source: "Jami' at-Tirmidhi 3474" },
  { id: 'bismillah', prayers: MORNING_EVENING, times: 3, arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ، وَهُوَ السَّمِيعُ الْعَلِيمُ', text: T.bismillah, source: 'Sunan Abu Dawud 5088' },
  { id: 'sayyid', prayers: MORNING_EVENING, arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ', text: T.sayyid, source: 'Sahih al-Bukhari 6306' },
  { id: 'bihamdihi', prayers: MORNING_EVENING, times: 100, arabic: preset('bihamdihi').arabic, text: preset('bihamdihi'), dhikr: 'bihamdihi', source: 'Sahih Muslim 2692' },
  { id: 'hashr', prayers: ['fajr'], arabic: HASHR_ARABIC, text: T.hashr, source: "Jami' at-Tirmidhi 2922" },
  { id: 'ishraq', prayers: ['fajr'], source: "Jami' at-Tirmidhi 586" },
  // Dhuhr, Asr
  { id: 'dhuhr', prayers: ['dhuhr'], source: "Sahih Muslim 728, Jami' at-Tirmidhi 428" },
  { id: 'asr', prayers: ['asr'], source: 'Sahih al-Bukhari 586' },
  // Maghrib
  { id: 'maghrib', prayers: ['maghrib'], source: "Jami' at-Tirmidhi 415" },
  { id: 'kalimat', prayers: ['maghrib'], times: 3, arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ', text: T.kalimat, source: "Sahih Muslim 2709, Jami' at-Tirmidhi 3604" },
  // Isha
  { id: 'isha', prayers: ['isha'], source: 'Sahih al-Bukhari 998' },
  { id: 'baqarah', prayers: ['isha'], ruqyah: [2], source: 'Sahih al-Bukhari 5009' },
  { id: 'surah-mulk', prayers: ['isha'], play: 67, source: "Jami' at-Tirmidhi 2891" },
];

/** After-prayer Sunnah deeds, one tab per prayer, ticked off per day on the device. */
@Component({
  selector: 'app-after-prayer',
  styleUrls: ['./extras.scss'],
  template: `
<app-bar heading="After prayer"></app-bar>
<ion-content class="app-page">
  <div class="prayer-tabs">
    <button *ngFor="let k of prayers" [class.on]="k === prayer" (click)="prayer = k">{{ times.prayerName(k) }}</button>
  </div>
  <section class="app-card progress">
    <b class="big">{{ lang.num(doneCount) }}/{{ lang.num(shown.length) }}</b>
    <div class="bar"><div [style.width.%]="shown.length ? 100 * doneCount / shown.length : 0"></div></div>
    <p class="app-muted small">{{ 'ap.intro' | translate }}</p>
  </section>
  <ng-container *ngFor="let d of shown; let i = index">
    <h3 class="group" *ngIf="i === 0 || !shown[i - 1].prayers !== !d.prayers">
      {{ (d.prayers ? 'ap.group.prayer' : 'ap.group.all') | translate: { prayer: times.prayerName(prayer) } }}
    </h3>
    <section class="app-card article deed" [class.done]="isDone(d)">
      <button class="check" [class.on]="isDone(d)" (click)="toggle(d)">
        <span><b>{{ 'ap.' + d.id | translate }}</b></span>
        <em class="times" *ngIf="count(d) > 1">×{{ lang.num(count(d)) }}</em>
        <i><ion-icon name="checkmark" *ngIf="isDone(d)"></ion-icon></i>
      </button>
      <p class="arabic" dir="rtl" *ngIf="arabic(d)">{{ arabic(d) }}</p>
      <p class="pron" *ngIf="pron(d)">{{ pron(d) }}</p>
      <p class="reading" *ngIf="meaning(d)">{{ meaning(d) }}</p>
      <p class="reading note">{{ 'ap.' + d.id + '.note' | translate }}</p>
      <div class="deed-actions" *ngIf="d.dhikr || d.play">
        <button *ngIf="d.dhikr" (click)="countOn(d)"><ion-icon name="radio-button-on"></ion-icon>{{ 'Count on Tasbih' | translate }}</button>
        <button *ngIf="d.play" (click)="listen(d)"><ion-icon name="headset"></ion-icon>{{ 'Listen' | translate }}</button>
      </div>
      <p class="app-muted small">{{ reference(d) }}</p>
    </section>
  </ng-container>
  <div class="end"></div>
</ion-content>`,
})
export class AfterPrayerPage {
  readonly prayers = PRAYER_KEYS;
  prayer: PrayerKey;
  private verses: Record<string, { ar: string; en: string; bn: string }> = {};
  private done: Record<string, boolean> = {};
  private day = '';

  constructor(public lang: LangService, public times: PrayerTimesService, private translate: TranslateService, private router: Router) {
    // Open on the prayer whose time it is now (before Fajr: last night's Isha).
    this.prayer = times.currentPrayer()?.key || 'isha';
    fetch('assets/data/ruqyah.json').then(r => r.json()).then(v => (this.verses = v));
  }

  ionViewWillEnter() {
    const d = new Date();
    this.day = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    try {
      const saved = JSON.parse(localStorage.getItem('afterPrayer') || '{}');
      this.done = saved.day === this.day ? saved.done : {};
    } catch (e) {
      this.done = {};
    }
  }

  get shown(): Deed[] {
    return DEEDS.filter(d => !d.prayers || d.prayers.includes(this.prayer));
  }

  get doneCount(): number {
    return this.shown.filter(d => this.isDone(d)).length;
  }

  private key(d: Deed) {
    return `${this.prayer}:${d.id}`;
  }

  isDone(d: Deed): boolean {
    return !!this.done[this.key(d)];
  }

  toggle(d: Deed) {
    this.done[this.key(d)] = !this.isDone(d);
    localStorage.setItem('afterPrayer', JSON.stringify({ day: this.day, done: this.done }));
  }

  count(d: Deed): number {
    return (MORNING_EVENING.includes(this.prayer) && d.fajrMaghrib) || d.times || 1;
  }

  private ruqyahVerses(i: number) {
    const from = ['1:', '2:255', '2:28', '112:', '113:', '114:'][i];
    return Object.keys(this.verses).filter(k => k.startsWith(from)).map(k => this.verses[k]);
  }

  arabic(d: Deed): string {
    if (d.ruqyah) {
      return d.ruqyah.map(i => this.ruqyahVerses(i).map(v => v.ar).join(' ۝ ')).join('  ۞  ');
    }
    return d.arabic || '';
  }

  pron(d: Deed): string {
    if (d.ruqyah) {
      return d.ruqyah.map(i => duaPronunciation(RUQYAH_TEXTS[i], this.lang.code)).filter(Boolean).join(' • ');
    }
    return duaPronunciation(d.text, this.lang.code);
  }

  /** English and Bangla Quran meanings come from ruqyah.json, as on the Ruqyah page. */
  meaning(d: Deed): string {
    const code = this.lang.code;
    if (d.ruqyah) {
      if (code === 'ar') {
        return '';
      }
      return d.ruqyah.map(i => {
        if (code === 'en' || code === 'bn') {
          return this.ruqyahVerses(i).map(v => v[code]).join(' ');
        }
        return duaMeaning(RUQYAH_TEXTS[i], code, this.ruqyahVerses(i).map(v => v.en).join(' '));
      }).join(' • ');
    }
    return duaMeaning(d.text, code);
  }

  reference(d: Deed): string {
    return d.source.split(', ').map(part => {
      const m = part.match(/^(.*?) ([\d:]+)$/);
      return m ? `${this.translate.instant(m[1])} ${this.lang.num(m[2])}` : this.translate.instant(part);
    }).join(', ');
  }

  countOn(d: Deed) {
    this.router.navigate(['/tasbah'], { queryParams: { d: d.dhikr } });
  }

  listen(d: Deed) {
    this.router.navigate(['/tabs/quran-audio'], { queryParams: { play: d.play } });
  }
}
