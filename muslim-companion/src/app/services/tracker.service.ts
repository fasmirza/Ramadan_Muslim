import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { PRAYER_KEYS, PrayerKey } from './prayer-times.service';

const KEY = 'salahTracker.v1';
/** Days of history kept on the device. */
const KEEP_DAYS = 90;

type DayRecord = Partial<Record<PrayerKey, boolean>>;

/**
 * Which of the five prayers the user has marked as prayed, per calendar day.
 * Stored only on the device (localStorage).
 */
@Injectable({ providedIn: 'root' })
export class TrackerService {
  /** Emits whenever a prayer is ticked or unticked. */
  readonly changed$ = new BehaviorSubject<void>(undefined);

  isDone(key: PrayerKey, day: Date = new Date()): boolean {
    return !!this.read()[this.dayKey(day)]?.[key];
  }

  toggle(key: PrayerKey, day: Date = new Date()): boolean {
    const all = this.read();
    const k = this.dayKey(day);
    const rec: DayRecord = all[k] || {};
    rec[key] = !rec[key];
    all[k] = rec;
    this.write(all);
    this.changed$.next();
    return !!rec[key];
  }

  countDone(day: Date = new Date()): number {
    const rec = this.read()[this.dayKey(day)] || {};
    return PRAYER_KEYS.filter(k => rec[k]).length;
  }

  private dayKey(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  private read(): Record<string, DayRecord> {
    try {
      return JSON.parse(localStorage.getItem(KEY) || '{}');
    } catch (e) {
      return {};
    }
  }

  private write(all: Record<string, DayRecord>) {
    const keys = Object.keys(all).sort();
    keys.slice(0, Math.max(0, keys.length - KEEP_DAYS)).forEach(k => delete all[k]);
    localStorage.setItem(KEY, JSON.stringify(all));
  }
}
