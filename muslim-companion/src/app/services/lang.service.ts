import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Constants } from '../models/language-constant';

export interface AppLanguage {
  /** ngx-translate code: the file name in assets/i18n. */
  code: string;
  /** Native name, shown in the language picker. */
  name: string;
  /** BCP 47 locale for dates, times and digits (Intl). */
  locale: string;
  rtl?: boolean;
}

/** Languages the app is translated into, in picker order. */
export const APP_LANGUAGES: AppLanguage[] = [
  { code: 'en', name: 'English', locale: 'en-GB' },
  { code: 'bn', name: 'বাংলা (Bangla)', locale: 'bn-BD' },
  { code: 'ar', name: 'العربية (Arabic)', locale: 'ar', rtl: true },
  { code: 'ur', name: 'اردو (Urdu)', locale: 'ur-PK', rtl: true },
  { code: 'fa', name: 'فارسی (Persian)', locale: 'fa-IR', rtl: true },
  { code: 'hi', name: 'हिन्दी (Hindi)', locale: 'hi-IN' },
  { code: 'id', name: 'Bahasa Indonesia', locale: 'id-ID' },
  { code: 'ms', name: 'Bahasa Melayu', locale: 'ms-MY' },
  { code: 'tr', name: 'Türkçe (Turkish)', locale: 'tr-TR' },
  { code: 'fr', name: 'Français (French)', locale: 'fr-FR' },
  { code: 'es', name: 'Español (Spanish)', locale: 'es-ES' },
  { code: 'pt', name: 'Português (Portuguese)', locale: 'pt-BR' },
  { code: 'de', name: 'Deutsch (German)', locale: 'de-DE' },
  { code: 'ru', name: 'Русский (Russian)', locale: 'ru-RU' },
  { code: 'zh', name: '中文 (Chinese)', locale: 'zh-CN' },
  { code: 'sw', name: 'Kiswahili (Swahili)', locale: 'sw-KE' },
];

const known = (code: string | null) => APP_LANGUAGES.some(l => l.code === code);

/** The phone's language if the app has it, otherwise English. assets/splash.js does the same. */
function deviceLang(): string {
  const code = (navigator.language || '').toLowerCase().split(/[-_]/)[0];
  // Old Android versions call Indonesian "in".
  const lang = code === 'in' ? 'id' : code;
  return known(lang) ? lang : 'en';
}

/** The app language: the one chosen in Others → App language, or else the phone's. */
export function appLang(): string {
  const chosen = localStorage.getItem(Constants.KEY_DEFAULT_LANGUAGE);
  return known(chosen) ? chosen : deviceLang();
}

export function appLanguage(): AppLanguage {
  return APP_LANGUAGES.find(l => l.code === appLang());
}

/** Locale for Intl formatting of dates, times and numbers. */
export function appLocale(): string {
  return appLanguage().locale;
}

export function isBangla(): boolean {
  return appLang() === 'bn';
}

let digitCache: { locale: string; digits: string[] } | null = null;

/** Western digits → the app language's own digits (Bangla ০১২, Arabic ٠١٢, Persian ۰۱۲…). */
export function localDigits(value: string | number): string {
  const locale = appLocale();
  if (!digitCache || digitCache.locale !== locale) {
    const nf = new Intl.NumberFormat(locale, { useGrouping: false });
    digitCache = { locale, digits: Array.from({ length: 10 }, (_, i) => nf.format(i)) };
  }
  const digits = digitCache.digits;
  return String(value).replace(/[0-9]/g, c => digits[+c]);
}

/**
 * Text the code builds at runtime (prayer names, countdown labels, notifications) goes
 * through here, so it follows the app language like the templates' `| translate`.
 * Keys are the English text (or, with values, an id like "prayer.time_for"); English is
 * the fallback for anything a language file lacks.
 */
@Injectable({ providedIn: 'root' })
export class LangService {
  constructor(private translate: TranslateService) {}

  get code(): string {
    return appLang();
  }

  get bn(): boolean {
    return isBangla();
  }

  get rtl(): boolean {
    return !!appLanguage().rtl;
  }

  get locale(): string {
    return appLocale();
  }

  num(value: string | number): string {
    return localDigits(value);
  }

  t(key: string, params?: Record<string, unknown>): string {
    return this.translate.instant(key, params);
  }

  /** Resolves once the current language file is loaded, so `t()` returns real text. */
  async ready(): Promise<void> {
    try {
      await this.translate.get('Home').toPromise();
    } catch (e) {
      // Missing file: English fallback still works.
    }
  }
}
