import type { DayTimes } from './prayer-times.service';

/** What the Home header's sky looks like at a moment: colours, sun or moon, stars. */
export interface Sky {
  /** Gradient colours, top and bottom of the header. */
  top: string;
  bottom: string;
  body: 'sun' | 'moon';
  /** Across the header, 0 (east, rising) to 1 (west, setting). */
  x: number;
  /** Height above the horizon, 0 to 1 (1 at noon / midnight). */
  alt: number;
  /** Star brightness, 0 by day to 1 in full night. */
  stars: number;
}

type Pair = [string, string];
const NIGHT: Pair = ['#070d22', '#1a2547'];
const FAJR: Pair = ['#141c46', '#4a3f7a'];
const DAWN: Pair = ['#2c4a8c', '#e7896a'];
const MORNING: Pair = ['#2a74c0', '#76b6e6'];
const NOON: Pair = ['#1d66b5', '#56a4dc'];
const AFTERNOON: Pair = ['#2a63a3', '#8fb2d4'];
const GOLDEN: Pair = ['#344c8a', '#eb9a4f'];
const SUNSET: Pair = ['#2b2b66', '#d65a52'];
const DUSK: Pair = ['#121a42', '#3b2f66'];

const MIN = 60000;

function mix(a: string, b: string, f: number): string {
  const ca = parseInt(a.slice(1), 16);
  const cb = parseInt(b.slice(1), 16);
  const ch = (c: number, s: number) => (c >> s) & 255;
  const out = [16, 8, 0].map(s => Math.round(ch(ca, s) + (ch(cb, s) - ch(ca, s)) * f));
  return '#' + out.map(v => v.toString(16).padStart(2, '0')).join('');
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * The sky for `now`, from the day's prayer times, so it follows the real sun wherever the user
 * is: night → Fajr → sunrise → day → Asr → sunset → Isha → night. Colours blend smoothly between
 * those moments. The sun crosses from sunrise to sunset, the moon from sunset to the next sunrise.
 */
export function skyAt(now: Date, yesterday: DayTimes, today: DayTimes, tomorrow: DayTimes): Sky {
  const t = now.getTime();
  const at = (d: Date, offsetMin = 0) => d.getTime() + offsetMin * MIN;
  const keys: [number, Pair][] = [
    [at(yesterday.isha, 40), NIGHT],
    // Full night holds until an hour before Fajr.
    [at(today.fajr, -60), NIGHT],
    [at(today.fajr), FAJR],
    [at(today.sunrise, -10), DAWN],
    [at(today.sunrise, 45), MORNING],
    [at(today.dhuhr), NOON],
    [at(today.asr), AFTERNOON],
    [at(today.sunset, -35), GOLDEN],
    [at(today.sunset), SUNSET],
    [at(today.isha), DUSK],
    [at(today.isha, 40), NIGHT],
    [at(tomorrow.fajr, -60), NIGHT],
    [at(tomorrow.fajr), FAJR],
  ];
  let top = NIGHT[0];
  let bottom = NIGHT[1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, c0] = keys[i];
    const [t1, c1] = keys[i + 1];
    if (t >= t0 && t < t1) {
      const f = (t - t0) / (t1 - t0);
      top = mix(c0[0], c1[0], f);
      bottom = mix(c0[1], c1[1], f);
      break;
    }
  }

  const day = t >= at(today.sunrise) && t < at(today.sunset);
  let from: number;
  let to: number;
  if (day) {
    from = at(today.sunrise);
    to = at(today.sunset);
  } else if (t >= at(today.sunset)) {
    from = at(today.sunset);
    to = at(tomorrow.sunrise);
  } else {
    from = at(yesterday.sunset);
    to = at(today.sunrise);
  }
  const x = clamp01((t - from) / (to - from));

  // Stars fade in between sunset and Isha, and out between Fajr and sunrise.
  let stars = 0;
  if (!day) {
    const evening = t >= at(today.sunset) ? clamp01((t - at(today.sunset)) / (at(today.isha) - at(today.sunset))) : 1;
    const sunrise = t >= at(today.sunset) ? at(tomorrow.sunrise) : at(today.sunrise);
    const fajr = t >= at(today.sunset) ? at(tomorrow.fajr) : at(today.fajr);
    const morning = clamp01((sunrise - t) / (sunrise - fajr));
    stars = Math.min(evening, morning);
  }

  return { top, bottom, body: day ? 'sun' : 'moon', x, alt: Math.sin(Math.PI * x), stars };
}
