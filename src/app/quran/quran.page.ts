import { Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { IonSearchbar } from '@ionic/angular';
import { JUZS, JuzInfo, SURAHS, SurahInfo } from '../services/datas/surahs';
import { LangService } from '../services/lang.service';

interface QuickLink {
  label: string;
  surah: number;
}

@Component({
  selector: 'app-quran',
  templateUrl: './quran.page.html',
  styleUrls: ['./quran.page.scss'],
})
export class QuranPage {
  @ViewChild(IonSearchbar) searchbar: IonSearchbar;

  segment: 'surah' | 'juz' = 'surah';
  term = '';
  searching = false;
  juzs = JUZS;

  readonly quick: QuickLink[] = [
    { label: 'Ayatul Kursi', surah: 2 },
    { label: 'Surah Yasin', surah: 36 },
    { label: 'Surah Kahf', surah: 18 },
    { label: 'Surah Mulk', surah: 67 },
    { label: 'Surah Rahman', surah: 55 },
  ];

  constructor(private router: Router, public lang: LangService) {}

  get surahs(): SurahInfo[] {
    const t = this.term.trim().toLowerCase();
    if (!t) {
      return SURAHS;
    }
    return SURAHS.filter(s =>
      String(s.n) === t || `${s.name} ${s.en} ${s.bn} ${s.ar}`.toLowerCase().includes(t));
  }

  meaning(s: SurahInfo): string {
    return this.lang.bn ? s.bn : s.en;
  }

  place(s: SurahInfo): string {
    return s.makki ? this.lang.pick('Makki', 'মাক্কী') : this.lang.pick('Madani', 'মাদানী');
  }

  toggleSearch() {
    this.searching = !this.searching;
    this.segment = 'surah';
    if (this.searching) {
      setTimeout(() => this.searchbar?.setFocus(), 150);
    } else {
      this.term = '';
    }
  }

  openSurah(s: SurahInfo) {
    this.router.navigate(['/quran-translation-details', {
      name: s.name,
      chapterId: s.n,
      revelation: s.makki ? 'Mecca' : 'Medina',
      Ayah: s.verses,
    }]);
  }

  openSurahNo(n: number) {
    this.openSurah(SURAHS[n - 1]);
  }

  openJuz(j: JuzInfo) {
    this.router.navigate(['/juz-details', { id: j.n }]);
  }

  juzRange(j: JuzInfo): string {
    const a = SURAHS[j.from[0] - 1].name;
    const b = SURAHS[j.to[0] - 1].name;
    return `${a} ${this.lang.num(j.from[1])} – ${b} ${this.lang.num(j.to[1])}`;
  }

  go(path: string) {
    this.router.navigate([path]);
  }
}
