import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { duaList } from '../services/datas/duas';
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

  constructor(private router: Router, public lang: LangService) {}

  /** Duas shown in the list: the selected category, or search results across all. */
  get shown(): Dua[] {
    const all = duaList as Dua[];
    const t = this.term.trim().toLowerCase();
    if (t) {
      return all.filter(d => `${d.name} ${d.translation} ${d.transliteration}`.toLowerCase().includes(t));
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
