import { Injectable } from '@angular/core';
import { Constants } from '../models/language-constant';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

/** True when the app language (Settings → App language) is Bangla. */
export function isBangla(): boolean {
  return localStorage.getItem(Constants.KEY_DEFAULT_LANGUAGE) === 'bn';
}

/** Western digits → Bangla digits when the app is in Bangla; unchanged otherwise. */
export function localDigits(value: string | number): string {
  const s = String(value);
  return isBangla() ? s.replace(/[0-9]/g, c => BN_DIGITS[+c]) : s;
}

/**
 * Small helpers for the screens that mix computed text (dates, times, counts) with the
 * ngx-translate strings: numbers in Bangla digits and Bangla/English picks.
 */
@Injectable({ providedIn: 'root' })
export class LangService {
  get bn(): boolean {
    return isBangla();
  }

  num(value: string | number): string {
    return localDigits(value);
  }

  /** Picks the Bangla or English variant. */
  pick(en: string, bn: string): string {
    return this.bn ? bn : en;
  }
}
