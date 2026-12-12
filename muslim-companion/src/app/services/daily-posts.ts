import type { HijriDate } from './dates.service';

/**
 * The daily reminder ("post") and the evening nafl-fasting reminder: which one a day gets.
 * Pure functions, so the choice can be checked without a phone. The texts are in
 * assets/i18n as `post.<key>.title` and `post.<key>.body`; each body names its source.
 */
export interface DailyPost {
  key: string;
  /** Where a tap on the notification goes; `?play=` starts that surah. */
  route: string;
}

const play = (surah: number) => `/tabs/quran-audio?play=${surah}`;

const POSTS: Record<string, string> = {
  kahf: play(18),
  waqiah: play(56),
  mulk: play(67),
  quran: '/tabs/quran',
  adhkar: '/tabs/duas',
  kursi: '/tabs/duas',
  durood: '/amal',
  istighfar: '/tasbah',
  subhan: '/tasbah',
  duha: '/amal',
  tahajjud: '/amal',
  smile: '/amal',
  dhulhijjah: '/amal',
  arafah: '/tabs/duas',
  shawwal: '/amal',
  qadr: '/amal',
  fast_arafah: '/amal',
  fast_ashura: '/amal',
  fast_tasua: '/amal',
  fast_white: '/amal',
  fast_monthu: '/amal',
};

/** Ordinary days take turns through these; Al-Waqi'ah comes twice in each round. */
const ROTATION = ['waqiah', 'durood', 'mulk', 'adhkar', 'istighfar', 'quran', 'waqiah', 'subhan', 'duha', 'kursi', 'tahajjud', 'smile'];

const post = (key: string): DailyPost => ({ key, route: POSTS[key] });

/** Days since 1 January 1970 in local time: the same date always gets the same post. */
function dayNumber(date: Date): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

/** The morning post for `date`, whose Hijri date is `hijri`. */
export function morningPost(date: Date, hijri: HijriDate): DailyPost {
  const { day, month } = hijri;
  if (month === 12 && day === 9) {
    return post('arafah');
  }
  if (date.getDay() === 5) {
    return post('kahf');
  }
  // Every few days, not each day, so the same text doesn't come eight days running.
  if (month === 12 && [1, 4, 7].includes(day)) {
    return post('dhulhijjah');
  }
  if (month === 10 && [2, 9, 16].includes(day)) {
    return post('shawwal');
  }
  return post(ROTATION[dayNumber(date) % ROTATION.length]);
}

/**
 * The reminder for the evening of `today`: a nafl fast tomorrow, or in Ramadan's last ten
 * the coming odd night. `tomorrowHijri` is the Hijri date of tomorrow's daytime.
 */
export function eveningPost(today: Date, todayHijri: HijriDate, tomorrowHijri: HijriDate): DailyPost | null {
  // Tonight is the 21st, 23rd, 25th, 27th or 29th night.
  if (todayHijri.month === 9 && [20, 22, 24, 26, 28].includes(todayHijri.day)) {
    return post('qadr');
  }
  const { day, month } = tomorrowHijri;
  // No nafl fast in Ramadan (obligatory), on Eid al-Fitr, on Eid al-Adha or the days after it.
  if (month === 9 || (month === 10 && day === 1) || (month === 12 && day >= 10 && day <= 13)) {
    return null;
  }
  if (month === 12 && day === 9) {
    return post('fast_arafah');
  }
  if (month === 1 && day === 10) {
    return post('fast_ashura');
  }
  if (month === 1 && day === 9) {
    return post('fast_tasua');
  }
  if (day >= 13 && day <= 15) {
    return post('fast_white');
  }
  const weekday = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1).getDay();
  if (weekday === 1 || weekday === 4) {
    return post('fast_monthu');
  }
  return null;
}
