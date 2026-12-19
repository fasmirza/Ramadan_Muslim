import { Injectable } from '@angular/core';

/** A companion's life, in one language (assets/data/sahaba/<lang>.json). */
export interface Companion {
  id: string;
  name: string;
  /** The name they were known by: "The Truthful", "The first muezzin". */
  title: string;
  /** Short, surprising facts: one is the daily reminder's text. */
  hooks: string[];
  story: string;
  struggle: string;
  lesson: string;
}

/** Arabic name and the colour of each companion's card, the same in every language. */
export const COMPANIONS: { id: string; ar: string; color: string }[] = [
  { id: 'abubakr', ar: 'أبو بكر الصديق', color: '#1b8a5a' },
  { id: 'umar', ar: 'عمر بن الخطاب', color: '#8a5a2b' },
  { id: 'uthman', ar: 'عثمان بن عفان', color: '#2f6fd1' },
  { id: 'ali', ar: 'علي بن أبي طالب', color: '#4b3fa8' },
  { id: 'khadijah', ar: 'خديجة بنت خويلد', color: '#b5476b' },
  { id: 'bilal', ar: 'بلال بن رباح', color: '#2c2c2c' },
  { id: 'talha', ar: 'طلحة بن عبيد الله', color: '#c0392b' },
  { id: 'zubair', ar: 'الزبير بن العوام', color: '#0f7a8a' },
  { id: 'abdurrahman', ar: 'عبد الرحمن بن عوف', color: '#c49a1a' },
  { id: 'saad', ar: 'سعد بن أبي وقاص', color: '#6a7d1a' },
  { id: 'said', ar: 'سعيد بن زيد', color: '#7b4fd6' },
  { id: 'abuubaydah', ar: 'أبو عبيدة بن الجراح', color: '#e0662b' },
];

const READ_KEY = 'sahabaRead';
const DATA = 'assets/data/sahaba';

/** Days since 1 Jan 2024, in local time: the same companion all day, everywhere in the app. */
function dayNumber(d: Date): number {
  return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2024, 0, 1)) / 86400000);
}

/** The lives of the Prophet's ﷺ companions, read in the app language, and which ones the user has read. */
@Injectable({ providedIn: 'root' })
export class SahabaService {
  private cache = new Map<string, Promise<Companion[]>>();

  /** Companions in the given language; English where a language file is missing. */
  list(lang: string): Promise<Companion[]> {
    if (!this.cache.has(lang)) {
      const load = (code: string) => fetch(`${DATA}/${code}.json`).then(r => {
        if (!r.ok) {
          throw new Error(`${code}: ${r.status}`);
        }
        return r.json() as Promise<Companion[]>;
      });
      const order = (list: Companion[]) => COMPANIONS.map(c => list.find(x => x.id === c.id)).filter(Boolean) as Companion[];
      this.cache.set(lang, load(lang).catch(() => load('en')).then(order));
    }
    return this.cache.get(lang);
  }

  async get(lang: string, id: string): Promise<Companion | undefined> {
    return (await this.list(lang)).find(c => c.id === id);
  }

  /**
   * The day's companion and one of their facts. Each companion comes every twelve days with a
   * different fact each time, so the reminder doesn't repeat for over a month.
   */
  async ofDay(lang: string, date = new Date()): Promise<{ companion: Companion; hook: string } | null> {
    const list = await this.list(lang);
    if (!list.length) {
      return null;
    }
    const n = dayNumber(date);
    const companion = list[n % list.length];
    const hook = companion.hooks[Math.floor(n / list.length) % companion.hooks.length];
    return { companion, hook };
  }

  meta(id: string) {
    return COMPANIONS.find(c => c.id === id);
  }

  isRead(id: string): boolean {
    return this.read().includes(id);
  }

  markRead(id: string) {
    const read = this.read();
    if (!read.includes(id)) {
      localStorage.setItem(READ_KEY, JSON.stringify([...read, id]));
    }
  }

  countRead(): number {
    return this.read().filter(id => COMPANIONS.some(c => c.id === id)).length;
  }

  private read(): string[] {
    try {
      return JSON.parse(localStorage.getItem(READ_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }
}
