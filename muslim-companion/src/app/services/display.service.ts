import { Injectable } from '@angular/core';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { BehaviorSubject } from 'rxjs';

import { DEFAULT_SHORTCUTS, SHORTCUTS } from './shortcuts';

export type HomeCard = 'shortcuts' | 'amal' | 'nafl' | 'sahaba' | 'prohibited' | 'ramadan' | 'hadith';
export const HOME_CARDS: { key: HomeCard; label: string; icon: string }[] = [
  { key: 'shortcuts', label: 'Shortcuts', icon: 'apps' },
  { key: 'amal', label: "Today's deeds", icon: 'leaf' },
  { key: 'nafl', label: 'Nafl prayers', icon: 'star' },
  { key: 'sahaba', label: 'Companion of the day', icon: 'people' },
  { key: 'prohibited', label: 'Prohibited times for salah', icon: 'ban' },
  { key: 'ramadan', label: 'Ramadan', icon: 'moon' },
  { key: 'hadith', label: 'Hadith of the day', icon: 'book' },
];

export interface DisplaySettings {
  theme: 'system' | 'light' | 'dark';
  /** Percent of the normal size. */
  fontSize: number;
  lineHeight: number;
  homeDesign: 'modern' | 'classic';
  homeOrder: HomeCard[];
  /** Cards the user took off the Home page. */
  homeHidden: HomeCard[];
  /** Shortcut tiles on the Home page, in order (services/shortcuts.ts). */
  homeShortcuts: string[];
  keepScreenOn: boolean;
}

/** DisplayPlugin.java: things only Android itself can change. */
interface DisplayPlugin {
  setTextZoom(options: { percent: number }): Promise<void>;
  keepScreenOn(options: { on: boolean }): Promise<void>;
  isNight(): Promise<{ night: boolean }>;
}
const Native = registerPlugin<DisplayPlugin>('Display');
const KEY = 'displaySettings';

/** How the app looks: theme, text size, Home page arrangement. Stored on the device. */
@Injectable({ providedIn: 'root' })
export class DisplayService {
  readonly settings$ = new BehaviorSubject<DisplaySettings>(this.read());

  get settings(): DisplaySettings {
    return this.settings$.value;
  }

  update(patch: Partial<DisplaySettings>) {
    const next = { ...this.settings, ...patch };
    localStorage.setItem(KEY, JSON.stringify(next));
    this.settings$.next(next);
    this.apply();
  }

  /** At start-up, and again when the app returns: the phone's own theme may have changed. */
  async apply() {
    const s = this.settings;
    document.body.style.setProperty('--app-line-height', String(s.lineHeight / 100));
    let dark = s.theme === 'dark' || (s.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    if (Capacitor.isNativePlatform()) {
      try {
        Native.setTextZoom({ percent: s.fontSize });
        Native.keepScreenOn({ on: s.keepScreenOn });
        if (s.theme === 'system') {
          dark = (await Native.isNight()).night;
        }
      } catch (e) {
        console.warn('Display settings', e);
      }
    } else {
      (document.body.style as any).zoom = s.fontSize / 100;
    }
    document.body.setAttribute('color-theme', dark ? 'dark' : 'light');
  }

  private read(): DisplaySettings {
    const defaults: DisplaySettings = {
      // 'themenote' is the old dark-mode switch.
      theme: localStorage.getItem('themenote') ? 'dark' : 'light',
      fontSize: 100,
      lineHeight: 100,
      homeDesign: 'modern',
      homeOrder: HOME_CARDS.map(c => c.key),
      homeHidden: [],
      homeShortcuts: DEFAULT_SHORTCUTS,
      keepScreenOn: false,
    };
    try {
      const saved: DisplaySettings = { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
      // Cards added in an update go where they are in HOME_CARDS; cards removed from the app are dropped.
      const known = HOME_CARDS.map(c => c.key);
      const order = saved.homeOrder.filter(k => known.includes(k));
      known.forEach((k, i) => {
        if (!order.includes(k)) {
          order.splice(Math.min(i, order.length), 0, k);
        }
      });
      saved.homeOrder = order;
      saved.homeShortcuts = saved.homeShortcuts.filter(k => SHORTCUTS.some(s => s.key === k));
      return saved;
    } catch (e) {
      return defaults;
    }
  }
}
