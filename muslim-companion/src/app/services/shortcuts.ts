/**
 * The Home page's shortcut tiles. The user picks and orders them (Customize Home), like the
 * quick settings panel on Android. Each tile has its own colour and a picture of the thing
 * itself (beads for Tasbih, the Kaaba for Qibla), so it can be found without reading.
 */
export interface Shortcut {
  key: string;
  label: string;
  /** An Ionicons name, or a picture of our own in assets/glyphs. */
  icon?: string;
  glyph?: string;
  route: string;
  color: string;
}

export const SHORTCUTS: Shortcut[] = [
  { key: 'quran', label: 'Quran', glyph: 'quran', route: '/tabs/quran', color: '#1b8a5a' },
  { key: 'tasbih', label: 'Tasbih', glyph: 'tasbih', route: '/tasbah', color: '#7b4fd6' },
  { key: 'qibla', label: 'Qibla', glyph: 'kaaba', route: '/qibla', color: '#2c2c2c' },
  { key: 'duas', label: 'Duas', glyph: 'dua', route: '/tabs/duas', color: '#e08a1e' },
  { key: 'sahaba', label: 'Sahaba', glyph: 'companions', route: '/sahaba', color: '#b5476b' },
  { key: 'mosques', label: 'Mosques', glyph: 'mosque', route: '/mosque', color: '#0f7a8a' },
  { key: 'hadiths', label: 'Hadiths', icon: 'library', route: '/hadiths', color: '#8a5a2b' },
  { key: 'allah', label: 'Names of Allah', icon: 'sparkles', route: '/allah', color: '#c49a1a' },
  { key: 'prayer', label: 'Prayer Time', icon: 'time', route: '/tabs/prayer', color: '#2f6fd1' },
  { key: 'audio', label: 'Quran Audio', icon: 'headset', route: '/quran-audio', color: '#1f9d8b' },
  { key: 'translation', label: 'Quran Translation', icon: 'language', route: '/quran-translation', color: '#3d8b37' },
  { key: 'ramadan', label: 'Ramadan', icon: 'moon', glyph: 'lantern', route: '/tabs/ramadan', color: '#4b3fa8' },
  { key: 'amal', label: "Today's deeds", icon: 'checkmark-done-circle', route: '/amal', color: '#2e9e5b' },
  { key: 'after', label: 'After prayer', icon: 'sparkles', route: '/after-prayer', color: '#6a7d1a' },
  { key: 'ruqyah', label: 'Ruqyah', icon: 'shield-checkmark', route: '/ruqyah', color: '#5a6b7d' },
  { key: 'qaza', label: 'Qaza tracker', icon: 'checkbox', route: '/qaza', color: '#a0522d' },
  { key: 'zakat', label: 'Zakat', icon: 'wallet', route: '/zakat', color: '#2b7a4b' },
  { key: 'hijra', label: 'Hijrah', icon: 'calendar', route: '/hijra', color: '#d0483b' },
  { key: 'umrah', label: 'Umrah guide', icon: 'cube', route: '/umrah', color: '#6b4f2b' },
  { key: 'lectures', label: 'Islamic lectures', icon: 'play-circle', route: '/lectures', color: '#c0392b' },
  { key: 'inbox', label: 'Notifications', icon: 'notifications', route: '/inbox', color: '#e0662b' },
  { key: 'reminders', label: 'Reminders', icon: 'alarm', route: '/reminders', color: '#8e44ad' },
  { key: 'settings', label: 'Settings', icon: 'settings', route: '/tabs/settings', color: '#607080' },
];

export const DEFAULT_SHORTCUTS = ['quran', 'tasbih', 'qibla', 'duas', 'sahaba', 'mosques', 'hadiths', 'allah'];

export function shortcut(key: string): Shortcut | undefined {
  return SHORTCUTS.find(s => s.key === key);
}
