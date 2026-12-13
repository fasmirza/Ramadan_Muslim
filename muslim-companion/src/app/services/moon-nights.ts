/**
 * Full-moon and new-moon (amavasya) nights, for the protection reminders: some people practise
 * sihr on these nights, and on Kali Puja (the amavasya of Kartik, Oct/Nov), so the app reminds
 * the user to recite the protection adhkar that evening.
 *
 * Phase times use the corrected mean-phase formula from Meeus, "Astronomical Algorithms" (as in
 * John Walker's moontool), accurate to a few minutes.
 */

export type MoonNightKind = 'full' | 'new' | 'kali';

export interface MoonNight {
  kind: MoonNightKind;
  /** Local calendar day whose evening (after Maghrib) is the night in question. */
  evening: Date;
  /** The exact moment of the phase. */
  at: Date;
}

const SYNODIC = 29.53058868;
const rad = (d: number) => d * Math.PI / 180;
const dsin = (d: number) => Math.sin(rad(d));

/** Julian day of new moon (phase 0) or full moon (0.5) of lunation k, counted from January 1900. */
function phaseJd(k: number, phase: 0 | 0.5): number {
  k += phase;
  const t = k / 1236.85;
  const t2 = t * t;
  const t3 = t2 * t;
  let jd = 2415020.75933 + SYNODIC * k + 0.0001178 * t2 - 0.000000155 * t3
    + 0.00033 * dsin(166.56 + 132.87 * t - 0.009173 * t2);
  const m = 359.2242 + 29.10535608 * k - 0.0000333 * t2 - 0.00000347 * t3;
  const mp = 306.0253 + 385.81691806 * k + 0.0107306 * t2 + 0.00001236 * t3;
  const f = 21.2964 + 390.67050646 * k - 0.0016528 * t2 - 0.00000239 * t3;
  jd += (0.1734 - 0.000393 * t) * dsin(m) + 0.0021 * dsin(2 * m) - 0.4068 * dsin(mp)
    + 0.0161 * dsin(2 * mp) - 0.0004 * dsin(3 * mp) + 0.0104 * dsin(2 * f) - 0.0051 * dsin(m + mp)
    - 0.0074 * dsin(m - mp) + 0.0004 * dsin(2 * f + m) - 0.0004 * dsin(2 * f - m)
    - 0.0006 * dsin(2 * f + mp) + 0.0010 * dsin(2 * f - mp) + 0.0005 * dsin(m + 2 * mp);
  return jd;
}

const jdToDate = (jd: number) => new Date((jd - 2440587.5) * 86400000);

/**
 * The evening whose night holds the phase. A tithi (lunar day) ends at the phase moment, so the
 * night just before it is the amavasya/purnima night, unless the phase comes late in the evening,
 * when that same evening still belongs to it.
 */
function eveningOf(at: Date): Date {
  const day = new Date(at.getFullYear(), at.getMonth(), at.getDate());
  if (at.getHours() < 21) {
    day.setDate(day.getDate() - 1);
  }
  return day;
}

/** Kali Puja is the amavasya of the month of Kartik, which falls between mid-October and mid-November. */
function isKaliPuja(evening: Date): boolean {
  const m = evening.getMonth();
  const d = evening.getDate();
  return (m === 9 && d >= 15) || (m === 10 && d <= 14);
}

/** Moon nights whose evening falls between `from` and `to` (local days), in order. */
export function moonNights(from: Date, to: Date): MoonNight[] {
  const startDay = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const endDay = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  const k0 = Math.floor((from.getFullYear() - 1900 + from.getMonth() / 12) * 12.3685) - 2;
  const list: MoonNight[] = [];
  for (let k = k0; k < k0 + 8; k++) {
    for (const phase of [0, 0.5] as const) {
      const at = jdToDate(phaseJd(k, phase));
      const evening = eveningOf(at);
      if (evening < startDay || evening > endDay) {
        continue;
      }
      const kind: MoonNightKind = phase === 0.5 ? 'full' : isKaliPuja(evening) ? 'kali' : 'new';
      list.push({ kind, evening, at });
      // A Kali Puja new moon in the afternoon or evening: the amavasya still holds that evening,
      // and calendars differ on which night the puja is, so remind on both.
      const sameDay = new Date(at.getFullYear(), at.getMonth(), at.getDate());
      if (kind === 'kali' && at.getHours() >= 15 && sameDay.getTime() !== evening.getTime() && sameDay <= endDay) {
        list.push({ kind, evening: sameDay, at });
      }
    }
  }
  return list.sort((a, b) => a.evening.getTime() - b.evening.getTime());
}
