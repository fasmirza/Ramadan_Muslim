import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { duaList } from '../services/datas/duas';
import { DUA_TEXTS, duaMeaning, duaPronunciation, pronScript } from '../services/datas/dua-texts';
import { transliterate } from '../services/translit';
import { TourService } from '../services/tour.service';
import { TranslateService } from '@ngx-translate/core';
import { LangService } from '../services/lang.service';
import { HISN_GROUPS, HISN_TITLES_BN } from '../services/datas/hisn-meta';

/** One Hisnul Muslim chapter (assets/data/hisn.json): ar = Arabic, tr = transliteration, en = meaning, n = times to say it. */
export interface HisnChapter {
  id: number;
  t: string;
  ta: string;
  items: { ar: string; tr: string; en: string; n: number }[];
}

let hisnCache: Promise<HisnChapter[]> | null = null;
const loadHisn = () => (hisnCache = hisnCache || fetch('assets/data/hisn.json').then(r => r.json()).then(d => d.chapters as HisnChapter[]).catch(() => { hisnCache = null; return []; }));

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
  { label: 'Morning & evening', icon: 'partly-sunny', names: [] },
  { label: 'Salat', icon: 'body', names: ['When starting ablution', 'After Compulsory Prayer', 'Dua e Qunoot'] },
  { label: 'Daily life', icon: 'sunny', names: ['When you wake up', 'Before sleeping', 'Before entering toilet', 'For accomodation'] },
  { label: 'Mosque & azan', icon: 'business', names: [] },
  { label: 'Worry & protection', icon: 'shield-checkmark', names: [] },
  { label: 'Ramadan', icon: 'moon', route: '/tabs/ramadan' },
  { label: 'Food', icon: 'restaurant', names: ['After finishing a meal'] },
  { label: 'Weather', icon: 'rainy', names: ['After rainfall', 'During a windstorm'] },
  { label: 'Family & health', icon: 'heart', names: ['For a blissful Family', 'For a healthy life'] },
  { label: 'Social life', icon: 'people', names: [] },
  { label: 'Travel', icon: 'airplane', names: [] },
  { label: 'Hajj & Umrah', icon: 'navigate-circle', names: [] },
  { label: 'Dhikr & repentance', icon: 'sparkles', names: [] },
];

const MAX_SEARCH_CHAPTERS = 30;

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
  hisn: HisnChapter[] = [];
  private hisnById = new Map<number, HisnChapter>();

  constructor(private router: Router, public lang: LangService, private translate: TranslateService, private tour: TourService) {
    loadHisn().then(list => {
      this.hisn = list;
      list.forEach(c => this.hisnById.set(c.id, c));
    });
  }

  /** The chapter title in the reader's language: Bangla, Arabic (also for Urdu/Persian readers), else English. */
  chapterTitle(c: HisnChapter): string {
    if (this.lang.code === 'bn' && HISN_TITLES_BN[c.id]) {
      return HISN_TITLES_BN[c.id];
    }
    return ['ar', 'ur', 'fa'].includes(this.lang.code) && c.ta ? c.ta : c.t;
  }

  private pronCache = new WeakMap<object, Record<string, string>>();

  /** How to say a Hisnul Muslim dua, in the reader's script (none for Arabic, Urdu and Persian readers). */
  hisnPron(item: HisnChapter['items'][number]): string {
    const script = pronScript(this.lang.code);
    if (!script) {
      return '';
    }
    let cached = this.pronCache.get(item);
    if (!cached) {
      this.pronCache.set(item, (cached = {}));
    }
    if (cached[script] === undefined) {
      cached[script] = transliterate(item.ar, script);
    }
    return cached[script];
  }

  /** Hisnul Muslim gives the meaning in English only. */
  get englishNote(): boolean {
    return this.lang.code !== 'en';
  }

  /** Hisnul Muslim chapters to show: the selected category's, or those matching the search. */
  get chapters(): HisnChapter[] {
    const t = this.term.trim().toLowerCase();
    if (t) {
      const label = (c: HisnChapter) => Object.keys(HISN_GROUPS).find(k => HISN_GROUPS[k].includes(c.id)) || '';
      return this.hisn.filter(c => {
        const head = `${c.t} ${c.ta} ${HISN_TITLES_BN[c.id] || ''} ${this.translate.instant(label(c))}`.toLowerCase();
        return head.includes(t) || c.items.some(i => `${i.en} ${i.tr} ${i.ar} ${this.hisnPron(i)}`.toLowerCase().includes(t));
      }).slice(0, MAX_SEARCH_CHAPTERS);
    }
    const ids = this.selected ? HISN_GROUPS[this.selected.label] || [] : [];
    return ids.map(id => this.hisnById.get(id)).filter(Boolean);
  }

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
    // First time in a dua list: show what the arrow opens.
    this.tour.showOnce('dua-list', 'app-duas', [{ target: 'section.dua .dua-head ion-icon', text: 'tour.duas.expand' }]);
  }

  /** Readers of a non-Latin script also get the pronunciation in English letters. */
  get showLatin(): boolean {
    return ['bn', 'hi', 'ru'].includes(pronScript(this.lang.code) || '');
  }

  latinPron(d: Dua): string {
    return this.showLatin ? DUA_TEXTS[d.name]?.pron.latin || d.transliteration : '';
  }

  hisnLatin(item: HisnChapter['items'][number]): string {
    if (!this.showLatin) {
      return '';
    }
    let cached = this.pronCache.get(item);
    if (!cached) {
      this.pronCache.set(item, (cached = {}));
    }
    if (cached.latin === undefined) {
      cached.latin = transliterate(item.ar, 'latin');
    }
    return cached.latin;
  }

  back() {
    this.selected = null;
    this.term = '';
  }

  count(c: DuaCategory): number {
    if (!c.names) {
      return 0;
    }
    return c.names.length + (HISN_GROUPS[c.label] || []).reduce((n, id) => n + (this.hisnById.get(id)?.items.length || 0), 0);
  }
}
