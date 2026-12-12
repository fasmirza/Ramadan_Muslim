import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { duaList } from '../services/datas/duas';
import { DUA_TEXTS, duaMeaning, duaPronunciation } from '../services/datas/dua-texts';
import { TranslateService } from '@ngx-translate/core';
import { LangService } from '../services/lang.service';

interface Dua {
  name: string;
  dua: string;
  transliteration: string;
  translation: string;
  refereance: string;
}

interface DuaCategory {
  label: string;
  icon: string;
  /** Names (from duas.ts) in this category. */
  names?: string[];
  /** Opens another page instead of a list. */
  route?: string;
}

const CATEGORIES: DuaCategory[] = [
  { label: 'Salat', icon: 'body', names: ['When starting ablution', 'After Compulsory Prayer', 'Dua e Qunoot'] },
  { label: 'Daily life', icon: 'sunny', names: ['When you wake up', 'Before sleeping', 'Before entering toilet', 'For accomodation'] },
  { label: 'Ramadan', icon: 'moon', route: '/tabs/ramadan' },
  { label: 'Food', icon: 'restaurant', names: ['After finishing a meal'] },
  { label: 'Weather', icon: 'rainy', names: ['After rainfall', 'During a windstorm'] },
  { label: 'Family & health', icon: 'heart', names: ['For a blissful Family', 'For a healthy life'] },
];

@Component({
  selector: 'app-duas',
  templateUrl: './duas.page.html',
  styleUrls: ['./duas.page.scss'],
})
export class DuasPage {
  categories = CATEGORIES;
  selected: DuaCategory | null = null;
  term = '';
  open: Record<string, boolean> = {};

  constructor(private router: Router, public lang: LangService, private translate: TranslateService) {}

  /** How to say it, in the reader's script (none for Arabic, Urdu and Persian readers). */
  pron(d: Dua): string {
    return duaPronunciation(DUA_TEXTS[d.name], this.lang.code);
  }

  /** "Sahih al-Bukhari 142, Sahih Muslim 375" with the book names and digits in the app language. */
  reference(d: Dua): string {
    return d.refereance.split(', ').map(part => {
      const m = part.match(/^(.*?) ([\d:]+)$/);
      return m ? `${this.translate.instant(m[1])} ${this.lang.num(m[2])}` : this.translate.instant(part);
    }).join(', ');
  }

  meaning(d: Dua): string {
    return duaMeaning(DUA_TEXTS[d.name], this.lang.code, d.translation);
  }

  /** Duas shown in the list: the selected category, or search results across all. */
  get shown(): Dua[] {
    const all = duaList as Dua[];
    const t = this.term.trim().toLowerCase();
    if (t) {
      return all.filter(d => `${d.name} ${this.translate.instant(d.name)} ${d.translation} ${this.meaning(d)} ${d.transliteration} ${this.pron(d)}`.toLowerCase().includes(t));
    }
    return this.selected ? all.filter(d => this.selected.names.includes(d.name)) : [];
  }

  pick(c: DuaCategory) {
    if (c.route) {
      this.router.navigate([c.route]);
      return;
    }
    this.selected = c;
    this.open = {};
  }

  back() {
    this.selected = null;
    this.term = '';
  }

  count(c: DuaCategory): number {
    return c.names ? c.names.length : 0;
  }
}
