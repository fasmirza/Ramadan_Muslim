import { Injectable } from '@angular/core';
import { DHIKR_COLORS, DHIKR_PRESETS, DhikrPreset } from './datas/dhikr-presets';

/** One dhikr on the Tasbih page: a built-in one (`preset` set) or one the user made. */
export interface Dhikr {
  id: string;
  /** Built-in dhikrs take their words, pronunciation and meaning from DHIKR_PRESETS. */
  preset?: DhikrPreset;
  /** What the user typed for their own dhikr, in any language. */
  name?: string;
  arabic?: string;
  target: number;
  color: string;
  /** Count in the current round (resets at the target). */
  count: number;
  /** Every count ever, including counts the user added from before they used the app. */
  total: number;
  /** Counts made today (`day` is the local date they belong to). */
  today: number;
  day: string;
}

interface Saved {
  current: string;
  /** Per-dhikr progress, built-in or not; built-ins keep only what the user changed. */
  items: Omit<Dhikr, 'preset'>[];
}

const KEY = 'tasbih';

/**
 * The Tasbih page's dhikrs and their counts, kept on the device (localStorage).
 * Built-ins come first, then the user's own in the order they were made.
 */
@Injectable({ providedIn: 'root' })
export class TasbihService {
  list: Dhikr[] = [];
  current!: Dhikr;

  constructor() {
    this.load();
  }

  private today(): string {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  private load() {
    let saved: Saved | null = null;
    try {
      saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    } catch (e) {}
    const items = saved?.items || [];
    const fresh = (p: DhikrPreset): Dhikr => ({ id: p.id, preset: p, target: p.target, color: p.color, count: 0, total: 0, today: 0, day: this.today() });
    this.list = DHIKR_PRESETS.map(p => ({ ...fresh(p), ...(items.find(i => i.id === p.id) || {}), preset: p }));
    this.list.push(...items.filter(i => !DHIKR_PRESETS.some(p => p.id === i.id)) as Dhikr[]);
    this.list.forEach(d => this.rollDay(d));
    this.current = this.list.find(d => d.id === saved?.current) || this.list[0];
  }

  private save() {
    const items = this.list.map(({ preset, ...rest }) => rest);
    localStorage.setItem(KEY, JSON.stringify({ current: this.current.id, items } as Saved));
  }

  /** A new day starts the "today" count again. */
  private rollDay(d: Dhikr) {
    const today = this.today();
    if (d.day !== today) {
      d.day = today;
      d.today = 0;
    }
  }

  select(d: Dhikr) {
    this.current = d;
    this.save();
  }

  /** Counts one. Returns true when this count completed a round. */
  tap(): boolean {
    const d = this.current;
    this.rollDay(d);
    d.count++;
    d.total++;
    d.today++;
    const done = d.count >= d.target;
    if (done) {
      d.count = 0;
    }
    this.save();
    return done;
  }

  /** Completed rounds over the whole total. */
  rounds(d: Dhikr): number {
    return Math.floor(d.total / d.target);
  }

  /** Adds counts made before (or away from) the app to the total; the current round is untouched. */
  addPast(d: Dhikr, n: number) {
    d.total += n;
    this.save();
  }

  resetRound(d: Dhikr) {
    d.count = 0;
    this.save();
  }

  setTarget(d: Dhikr, target: number) {
    d.target = target;
    d.count %= target;
    this.save();
  }

  create(name: string, arabic: string, target: number): Dhikr {
    const own = this.list.filter(d => !d.preset).length;
    const d: Dhikr = {
      id: `own-${Date.now()}`, name, arabic: arabic || undefined, target,
      color: DHIKR_COLORS[own % DHIKR_COLORS.length], count: 0, total: 0, today: 0, day: this.today(),
    };
    this.list.push(d);
    this.current = d;
    this.save();
    return d;
  }

  edit(d: Dhikr, name: string, arabic: string) {
    d.name = name;
    d.arabic = arabic || undefined;
    this.save();
  }

  /** Only the user's own dhikrs can be deleted. */
  remove(d: Dhikr) {
    if (d.preset) {
      return;
    }
    this.list = this.list.filter(x => x !== d);
    if (this.current === d) {
      this.current = this.list[0];
    }
    this.save();
  }
}
