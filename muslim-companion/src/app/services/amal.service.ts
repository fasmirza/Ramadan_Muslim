import { Injectable } from '@angular/core';
import { PRAYER_KEYS, PrayerKey } from './prayer-times.service';
import { TrackerService } from './tracker.service';

const KEY = 'amalTracker.v1';

export interface Deed {
  key: string;
  label: string;
  icon: string;
}

/** Deeds besides the five prayers, which TrackerService keeps. */
export const DEEDS: { title: string; deeds: Deed[] }[] = [
  {
    title: 'Sunnah and nafl prayers',
    deeds: [
      { key: 'fajrSunnah', label: 'Sunnah of Fajr', icon: 'partly-sunny-outline' },
      { key: 'duha', label: 'Duha prayer', icon: 'sunny-outline' },
      { key: 'witr', label: 'Witr', icon: 'moon-outline' },
      { key: 'tahajjud', label: 'Tahajjud', icon: 'star-outline' },
    ],
  },
  {
    title: 'Quran and dhikr',
    deeds: [
      { key: 'quran', label: 'Quran Recitation', icon: 'book-outline' },
      { key: 'durood', label: 'Durood', icon: 'heart-outline' },
      { key: 'istighfar', label: 'Istighfar', icon: 'refresh-outline' },
      { key: 'morning', label: 'Morning adhkar', icon: 'sunny-outline' },
      { key: 'evening', label: 'Evening adhkar', icon: 'cloudy-night-outline' },
      { key: 'kursi', label: 'Ayatul Kursi after salah', icon: 'shield-checkmark-outline' },
      { key: 'mulk', label: 'Surah Mulk at night', icon: 'reader-outline' },
      { key: 'sleep', label: 'Bedtime adhkar', icon: 'bed-outline' },
      { key: 'charity', label: 'Charity', icon: 'gift-outline' },
    ],
  },
];
const KEYS = DEEDS.reduce((all, g) => all.concat(g.deeds.map(d => d.key)), [] as string[]);

/** Which of today's 18 deeds are done. Only today's ticks are kept. */
@Injectable({ providedIn: 'root' })
export class AmalService {
  readonly total = KEYS.length + PRAYER_KEYS.length;

  constructor(private tracker: TrackerService) {}

  isDone(key: string): boolean {
    return PRAYER_KEYS.includes(key as PrayerKey) ? this.tracker.isDone(key as PrayerKey) : this.today().includes(key);
  }

  toggle(key: string) {
    if (PRAYER_KEYS.includes(key as PrayerKey)) {
      this.tracker.toggle(key as PrayerKey);
      return;
    }
    const done = this.today();
    const next = done.includes(key) ? done.filter(k => k !== key) : [...done, key];
    localStorage.setItem(KEY, JSON.stringify({ day: new Date().toDateString(), done: next }));
    this.tracker.changed$.next();
  }

  countDone(): number {
    return this.tracker.countDone() + this.today().length;
  }

  private today(): string[] {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && saved.day === new Date().toDateString()) {
        return saved.done.filter((k: string) => KEYS.includes(k));
      }
    } catch (e) {}
    return [];
  }
}
