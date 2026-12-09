import { Injectable } from '@angular/core';
import { appLang, appLocale, localDigits } from './lang.service';

export interface HijriDate {
  day: number;
  /** 1-12; 9 = Ramadan. */
  month: number;
  year: number;
}

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

const BN_MONTHS = ['বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন',
  'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন', 'চৈত্র'];
const BN_MONTHS_EN = ['Boishakh', 'Joishtho', 'Asharh', 'Srabon', 'Bhadro', 'Ashwin',
  'Kartik', 'Agrahayan', 'Poush', 'Magh', 'Falgun', 'Chaitra'];
const BN_SEASONS = ['গ্রীষ্ম', 'বর্ষা', 'শরৎ', 'হেমন্ত', 'শীত', 'বসন্ত'];
const BN_WEEKDAYS = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];

const BN_WEEKDAYS_SHORT = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহস্পতি', 'শুক্র', 'শনি'];
const BN_GREGORIAN_MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই',
  'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];

const HIJRI_MONTHS_EN = ['Muharram', 'Safar', "Rabi' al-Awwal", "Rabi' al-Thani", 'Jumada al-Ula',
  'Jumada al-Akhirah', 'Rajab', "Sha'ban", 'Ramadan', 'Shawwal', "Dhu al-Qi'dah", 'Dhu al-Hijjah'];
const HIJRI_MONTHS_BN = ['মুহাররম', 'সফর', 'রবিউল আউয়াল', 'রবিউস সানি', 'জমাদিউল আউয়াল',
  'জমাদিউস সানি', 'রজব', 'শাবান', 'রমজান', 'শাওয়াল', 'জিলকদ', 'জিলহজ'];
const HIJRI_MONTHS_AR = ['مُحَرَّم', 'صَفَر', 'رَبِيع الأَوَّل', 'رَبِيع الثَّانِي', 'جُمَادَى الأُولَى',
  'جُمَادَى الآخِرَة', 'رَجَب', 'شَعْبَان', 'رَمَضَان', 'شَوَّال', 'ذُو القَعْدَة', 'ذُو الحِجَّة'];
/** Hijri month names for locales whose WebView ICU data lacks them; others use English. */
const HIJRI_FALLBACK: Record<string, { months: string[]; era: string }> = {
  en: { months: ['Muharram', 'Safar', "Rabi' al-Awwal", "Rabi' al-Thani", 'Jumada al-Ula', 'Jumada al-Akhirah',
    'Rajab', "Sha'ban", 'Ramadan', 'Shawwal', "Dhu al-Qi'dah", 'Dhu al-Hijjah'], era: 'AH' },
  ur: { months: ['محرم', 'صفر', 'ربیع الاول', 'ربیع الثانی', 'جمادی الاول', 'جمادی الثانی',
    'رجب', 'شعبان', 'رمضان', 'شوال', 'ذوالقعدہ', 'ذوالحجہ'], era: 'ہجری' },
  fa: { months: ['محرم', 'صفر', 'ربیع‌الاول', 'ربیع‌الثانی', 'جمادی‌الاول', 'جمادی‌الثانی',
    'رجب', 'شعبان', 'رمضان', 'شوال', 'ذی‌القعده', 'ذی‌الحجه'], era: 'ه‍.ق.' },
  hi: { months: ['मुहर्रम', 'सफ़र', 'रबी उल-अव्वल', 'रबी उस-सानी', 'जुमादा अल-अव्वल', 'जुमादा अस-सानी',
    'रजब', 'शाबान', 'रमज़ान', 'शव्वाल', 'ज़िल-क़ादा', 'ज़िल-हिज्जा'], era: 'हिजरी' },
  zh: { months: ['穆哈兰姆月', '色法尔月', '赖比尔·敖外鲁月', '赖比尔·阿色尼月', '主马达·敖外鲁月', '主马达·阿色尼月',
    '赖哲卜月', '舍尔邦月', '莱麦丹月', '闪瓦鲁月', '都尔喀尔德月', '都尔黑哲月'], era: '伊斯兰历' },
  tr: { months: ['Muharrem', 'Safer', 'Rebiülevvel', 'Rebiülahir', 'Cemaziyelevvel', 'Cemaziyelahir',
    'Recep', 'Şaban', 'Ramazan', 'Şevval', 'Zilkade', 'Zilhicce'], era: 'Hicri' },
  fr: { months: ['Mouharram', 'Safar', 'Rabia al-awal', 'Rabia ath-thani', 'Joumada al-oula', 'Joumada ath-thania',
    'Rajab', 'Chaabane', 'Ramadan', 'Chawwal', 'Dhou al-qi\'da', 'Dhou al-hijja'], era: 'H' },
  es: { months: ['Muharram', 'Safar', 'Rabi al-awwal', 'Rabi al-thani', 'Yumada al-ula', 'Yumada al-thani',
    'Rayab', 'Shaabán', 'Ramadán', 'Shawwal', 'Dhu al-qada', 'Dhu al-hiyya'], era: 'H' },
  pt: { months: ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula', 'Jumada al-Thani',
    'Rajab', 'Shaban', 'Ramadã', 'Shawwal', 'Dhu al-Qadah', 'Dhu al-Hijjah'], era: 'H' },
  de: { months: ['Muharram', 'Safar', 'Rabi al-awwal', 'Rabi ath-thani', 'Dschumada l-ula', 'Dschumada th-thaniya',
    'Radschab', 'Schaban', 'Ramadan', 'Schawwal', 'Dhu l-qada', 'Dhu l-hiddscha'], era: 'n. H.' },
  ru: { months: ['Мухаррам', 'Сафар', 'Раби аль-авваль', 'Раби ас-сани', 'Джумада аль-уля', 'Джумада ас-сани',
    'Раджаб', 'Шаабан', 'Рамадан', 'Шавваль', 'Зуль-када', 'Зуль-хиджа'], era: 'г. х.' },
  sw: { months: ['Muharram', 'Safar', 'Rabiul Awwal', 'Rabiul Akhir', 'Jumadal Ula', 'Jumadal Akhira',
    'Rajab', 'Shaaban', 'Ramadhani', 'Shawwal', 'Dhul Qaada', 'Dhul Hijja'], era: 'H' },
  ms: { months: ['Muharam', 'Safar', 'Rabiulawal', 'Rabiulakhir', 'Jamadilawal', 'Jamadilakhir',
    'Rejab', 'Syaaban', 'Ramadan', 'Syawal', 'Zulkaedah', 'Zulhijah'], era: 'H' },
  id: { months: ['Muharam', 'Safar', 'Rabiulawal', 'Rabiulakhir', 'Jumadilawal', 'Jumadilakhir',
    'Rajab', 'Syakban', 'Ramadan', 'Syawal', 'Zulkaidah', 'Zulhijah'], era: 'H' },
};

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

const HIJRI_ADJUST_KEY = 'hijriAdjust';

/**
 * Gregorian (English), Bangla (Bangabda) and Hijri (Arabic / Bangla / English) dates.
 *
 * Hijri comes from the Umm al-Qura calendar built into Android's WebView, shifted by the
 * user's adjustment (Settings) because the start of a month depends on local moon sighting;
 * Bangladesh is often one day behind Saudi Arabia.
 */
@Injectable({ providedIn: 'root' })
export class DatesService {
  private hijriFormatter = this.makeHijriFormatter();

  get hijriAdjust(): number {
    return parseInt(localStorage.getItem(HIJRI_ADJUST_KEY) || '0', 10) || 0;
  }

  set hijriAdjust(days: number) {
    localStorage.setItem(HIJRI_ADJUST_KEY, String(days));
  }

  englishDate(d: Date = new Date()): string {
    return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  /** e.g. "সোমবার, ২৩ অগ্রহায়ণ ১৪৩৩ বঙ্গাব্দ" */
  banglaDate(d: Date = new Date()): string {
    const b = this.bangabda(d);
    return `${BN_WEEKDAYS[d.getDay()]}, ${this.bnDigits(b.day)} ${BN_MONTHS[b.month]} ${this.bnDigits(b.year)} বঙ্গাব্দ`;
  }

  /** e.g. "২৩ অগ্রহায়ণ" */
  banglaDayMonth(d: Date = new Date()): string {
    const b = this.bangabda(d);
    return `${this.bnDigits(b.day)} ${BN_MONTHS[b.month]}`;
  }

  banglaSeason(d: Date = new Date()): string {
    return BN_SEASONS[Math.floor(this.bangabda(d).month / 2)] + 'কাল';
  }

  hijri(d: Date = new Date()): HijriDate {
    const shifted = new Date(d.getFullYear(), d.getMonth(), d.getDate() + this.hijriAdjust, 12);
    const parts = this.hijriFormatter.formatToParts(shifted);
    const get = (type: string) => parseInt(parts.find(p => p.type === type)?.value || '0', 10);
    return { day: get('day'), month: get('month'), year: get('year') };
  }

  hijriEnglish(d: Date = new Date()): string {
    const h = this.hijri(d);
    return `${h.day} ${HIJRI_MONTHS_EN[h.month - 1]} ${h.year} AH`;
  }

  hijriArabic(d: Date = new Date()): string {
    const h = this.hijri(d);
    return `${this.arDigits(h.day)} ${HIJRI_MONTHS_AR[h.month - 1]} ${this.arDigits(h.year)} هـ`;
  }

  hijriBangla(d: Date = new Date()): string {
    const h = this.hijri(d);
    return `${this.bnDigits(h.day)} ${HIJRI_MONTHS_BN[h.month - 1]} ${this.bnDigits(h.year)} হিজরি`;
  }

  isRamadan(d: Date = new Date()): boolean {
    return this.hijri(d).month === 9;
  }

  /**
   * The days of the current Ramadan, or of the next one if it is not Ramadan now.
   * Each entry is a local-midnight Date; the list is 29 or 30 days long.
   */
  ramadanDays(from: Date = new Date()): Date[] {
    let d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
    // Walk back to the 1st if we are inside Ramadan, otherwise forward to the next 1st.
    if (this.isRamadan(d)) {
      while (this.isRamadan(this.addDays(d, -1))) {
        d = this.addDays(d, -1);
      }
    } else {
      for (let i = 0; i < 400 && !this.isRamadan(d); i++) {
        d = this.addDays(d, 1);
      }
    }
    const days: Date[] = [];
    while (this.isRamadan(d) && days.length < 30) {
      days.push(d);
      d = this.addDays(d, 1);
    }
    return days;
  }

  /** Header line 1: weekday + Hijri day and month — "Wed, 28 Jumada al-Akhirah", "বুধ, ২৮ জমাদিউস সানি", "الأربعاء، ٢٨ جمادى الآخرة". */
  topLine(d: Date = new Date()): string {
    const lang = appLang();
    const h = this.hijri(d);
    if (lang === 'bn') {
      return `${BN_WEEKDAYS_SHORT[d.getDay()]}, ${this.bnDigits(h.day)} ${HIJRI_MONTHS_BN[h.month - 1]}`;
    }
    if (lang === 'en') {
      return `${d.toLocaleDateString('en-GB', { weekday: 'short' })}, ${h.day} ${HIJRI_MONTHS_EN[h.month - 1]}`;
    }
    return `${this.weekdayShort(d)}, ${this.hijriIntl(d, { day: 'numeric', month: 'long' })}`;
  }

  /** Header line 2: Gregorian day and month, plus the Bangla calendar in English and Bangla. */
  bottomLine(d: Date = new Date()): string {
    const lang = appLang();
    const b = this.bangabda(d);
    if (lang === 'bn') {
      return `${this.bnDigits(String(d.getDate()).padStart(2, '0'))} ${BN_GREGORIAN_MONTHS[d.getMonth()]}, ${this.bnDigits(b.day)} ${BN_MONTHS[b.month]}`;
    }
    if (lang === 'en') {
      return `${d.getDate()} ${d.toLocaleDateString('en-GB', { month: 'long' })}, ${b.day} ${BN_MONTHS_EN[b.month]}`;
    }
    return d.toLocaleDateString(appLocale(), { day: 'numeric', month: 'long', year: 'numeric' });
  }

  /** Full Gregorian date in the app language: "Wednesday, 9 December 2026". */
  localDate(d: Date = new Date()): string {
    return d.toLocaleDateString(appLocale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  /** Full Hijri date in the app language: "29 Jumada al-Akhirah 1448 AH", "২৯ জমাদিউস সানি ১৪৪৮ হিজরি", Intl otherwise. */
  hijriLocal(d: Date = new Date()): string {
    const lang = appLang();
    if (lang === 'bn') {
      return this.hijriBangla(d);
    }
    if (lang === 'en') {
      return this.hijriEnglish(d);
    }
    return this.hijriIntl(d, { day: 'numeric', month: 'long', year: 'numeric' });
  }

  /** "9 Dec" in the app language. */
  dayMonth(d: Date): string {
    if (appLang() === 'bn') {
      return `${this.bnDigits(d.getDate())} ${BN_GREGORIAN_MONTHS[d.getMonth()]}`;
    }
    return d.toLocaleDateString(appLocale(), { day: 'numeric', month: 'short' });
  }

  weekdayShort(d: Date): string {
    if (appLang() === 'bn') {
      return BN_WEEKDAYS_SHORT[d.getDay()];
    }
    return d.toLocaleDateString(appLocale(), { weekday: 'short' });
  }

  /**
   * Hijri parts formatted by Intl in the app language, shifted by the user's adjustment.
   * Some WebView ICU builds have no Hijri month names for a locale (Urdu, Hindi, Swahili…) and
   * print Gregorian months and a BC era instead; then the month and era come from HIJRI_FALLBACK.
   */
  private hijriIntl(d: Date, opts: Intl.DateTimeFormatOptions): string {
    const shifted = new Date(d.getFullYear(), d.getMonth(), d.getDate() + this.hijriAdjust, 12);
    const locale = appLocale();
    const f = this.hijriFormatFor(locale, opts);
    if (!opts.month || opts.month === 'numeric' || opts.month === '2-digit' || !this.hijriNamesBroken(locale)) {
      return f.format(shifted);
    }
    const num = (type: string) =>
      Number(this.hijriFormatFor('en', { day: 'numeric', month: 'numeric', year: 'numeric' })
        .formatToParts(shifted).find(p => p.type === type)?.value) || 1;
    const lang = appLang();
    const fb = HIJRI_FALLBACK[lang] || HIJRI_FALLBACK.en;
    const day = localDigits(num('day')) + (lang === 'de' ? '.' : '');
    const month = fb.months[num('month') - 1];
    const year = opts.year ? localDigits(num('year')) : '';
    if (lang === 'zh') {
      return year ? `${fb.era}${year}年${month}${day}日` : `${month}${day}日`;
    }
    return year ? `${day} ${month} ${year} ${fb.era}` : `${day} ${month}`;
  }

  private hijriFormatFor(locale: string, opts: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
    const f = new Intl.DateTimeFormat(`${locale}-u-ca-islamic-umalqura`, opts);
    return f.resolvedOptions().calendar === 'islamic-umalqura' ? f : new Intl.DateTimeFormat(`${locale}-u-ca-islamic`, opts);
  }

  private brokenCache: Record<string, boolean> = {};

  /**
   * True when the WebView has no real Hijri data for the locale: the "Hijri" month is a Gregorian
   * month name or a bare number, or the era is the Gregorian BC era (Urdu, Chinese, Hindi…).
   */
  private hijriNamesBroken(locale: string): boolean {
    if (!(locale in this.brokenCache)) {
      const sample = Array.from({ length: 12 }, (_, i) => new Date(2025, i, 15));
      const gregorian = new Set(sample.map(d => d.toLocaleDateString(locale, { month: 'long' })));
      const bcEra = new Intl.DateTimeFormat(locale, { era: 'short', year: 'numeric' })
        .formatToParts(new Date(-100, 0, 1)).find(p => p.type === 'era')?.value;
      const full = this.hijriFormatFor(locale, { day: 'numeric', month: 'long', year: 'numeric', era: 'short' });
      this.brokenCache[locale] = sample.some(d => {
        const parts = full.formatToParts(d);
        const month = parts.find(p => p.type === 'month')?.value || '';
        const era = parts.find(p => p.type === 'era')?.value;
        return gregorian.has(month) || /^[\d\u0660-\u0669\u06f0-\u06f9]+$/.test(month) || (!!bcEra && era === bcEra);
      });
    }
    return this.brokenCache[locale];
  }

  bnDigits(n: number | string): string {
    return String(n).replace(/[0-9]/g, c => BN_DIGITS[+c]);
  }

  arDigits(n: number | string): string {
    return String(n).replace(/[0-9]/g, c => AR_DIGITS[+c]);
  }

  /**
   * Bangladesh's revised Bangla calendar (2019): the year starts on 14 April; Boishakh to
   * Ashwin have 31 days, Falgun 29 (30 in a Gregorian leap year), the rest 30.
   */
  private bangabda(d: Date): { day: number; month: number; year: number } {
    const date = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    let startYear = date.getFullYear();
    if (date < new Date(startYear, 3, 14)) {
      startYear -= 1;
    }
    const start = new Date(startYear, 3, 14);
    let offset = Math.round((date.getTime() - start.getTime()) / 86400000);
    const leap = this.isLeapYear(startYear + 1);
    const lengths = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, leap ? 30 : 29, 30];
    let month = 0;
    while (offset >= lengths[month]) {
      offset -= lengths[month];
      month++;
    }
    return { day: offset + 1, month, year: startYear - 593 };
  }

  private isLeapYear(y: number): boolean {
    return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  }

  private addDays(d: Date, n: number): Date {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  }

  private makeHijriFormatter(): Intl.DateTimeFormat {
    const opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'numeric', year: 'numeric' };
    const umalqura = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', opts);
    if (umalqura.resolvedOptions().calendar === 'islamic-umalqura') {
      return umalqura;
    }
    return new Intl.DateTimeFormat('en-u-ca-islamic-nu-latn', opts);
  }
}
