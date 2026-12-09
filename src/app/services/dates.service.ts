import { Injectable } from '@angular/core';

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

  /** "Wed, 28 Jumada al-Akhirah" / "বুধ, ২৮ জমাদিউস সানি" */
  weekdayHijri(d: Date = new Date(), bn = false): string {
    const h = this.hijri(d);
    if (bn) {
      return `${BN_WEEKDAYS_SHORT[d.getDay()]}, ${this.bnDigits(h.day)} ${HIJRI_MONTHS_BN[h.month - 1]}`;
    }
    return `${d.toLocaleDateString('en-GB', { weekday: 'short' })}, ${h.day} ${HIJRI_MONTHS_EN[h.month - 1]}`;
  }

  /** "9 December, 24 Agrahayan" / "০৯ ডিসেম্বর, ২৪ অগ্রহায়ণ" — Gregorian plus Bangla calendar. */
  gregorianBangla(d: Date = new Date(), bn = false): string {
    const b = this.bangabda(d);
    if (bn) {
      return `${this.bnDigits(String(d.getDate()).padStart(2, '0'))} ${BN_GREGORIAN_MONTHS[d.getMonth()]}, ${this.bnDigits(b.day)} ${BN_MONTHS[b.month]}`;
    }
    return `${d.getDate()} ${d.toLocaleDateString('en-GB', { month: 'long' })}, ${b.day} ${BN_MONTHS_EN[b.month]}`;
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
