import { Injectable } from '@angular/core';
import { appLang } from './lang.service';

/**
 * Hadith from the free, keyless fawazahmed0/hadith-api (served by the jsDelivr CDN), which
 * has English, Bangla and Arabic texts. Replaces the old api.m3o.com sunnah endpoints,
 * which shut down in 2023.
 */
const BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1';
const INDEX_KEY = 'hadithIndex.v1';
const DAILY_KEY = 'hadithDaily.v2';
const LANG_KEY = 'hadithLang';

export type HadithLang = 'eng' | 'ben' | 'ara';

export const HADITH_LANGS: { key: HadithLang; label: string }[] = [
  { key: 'eng', label: 'English' },
  { key: 'ben', label: 'বাংলা' },
  { key: 'ara', label: 'العربية' },
];

export interface HadithBook {
  key: string;
  name: string;
  nameBn: string;
  nameAr: string;
  /** Collections without a Bangla translation fall back to English. */
  hasBangla: boolean;
}

/** The collections offered in the app, in display order. */
export const HADITH_BOOKS: HadithBook[] = [
  { key: 'bukhari', name: 'Sahih al-Bukhari', nameBn: 'সহীহ বুখারী', nameAr: 'صحيح البخاري', hasBangla: true },
  { key: 'muslim', name: 'Sahih Muslim', nameBn: 'সহীহ মুসলিম', nameAr: 'صحيح مسلم', hasBangla: true },
  { key: 'abudawud', name: 'Sunan Abu Dawud', nameBn: 'সুনানে আবু দাউদ', nameAr: 'سنن أبي داود', hasBangla: true },
  { key: 'tirmidhi', name: "Jami' at-Tirmidhi", nameBn: 'জামে আত-তিরমিজি', nameAr: 'جامع الترمذي', hasBangla: true },
  { key: 'nasai', name: "Sunan an-Nasa'i", nameBn: 'সুনানে নাসাঈ', nameAr: 'سنن النسائي', hasBangla: true },
  { key: 'ibnmajah', name: 'Sunan Ibn Majah', nameBn: 'সুনানে ইবনে মাজাহ', nameAr: 'سنن ابن ماجه', hasBangla: true },
  { key: 'malik', name: 'Muwatta Malik', nameBn: 'মুয়াত্তা মালিক', nameAr: 'موطأ مالك', hasBangla: true },
  { key: 'nawawi', name: 'Forty Hadith of an-Nawawi', nameBn: 'আন-নাওয়াবীর চল্লিশ হাদিস', nameAr: 'الأربعون النووية', hasBangla: true },
  { key: 'qudsi', name: 'Forty Hadith Qudsi', nameBn: 'চল্লিশ হাদিসে কুদসি', nameAr: 'الأربعون القدسية', hasBangla: false },
];

/** Books the daily hadith is drawn from: the two Sahih collections. */
const DAILY_BOOKS = ['bukhari', 'muslim'];

/** Wording of entries that only give another chain of narrators for the hadith before them. */
const CHAIN_ONLY: Record<HadithLang, RegExp> = {
  eng: /chain of (transmitters|narrators)|hadith (like this )?(has been|is|was) (narrat|transmit|report)|reported this hadith|like this hadith/i,
  ben: /সানাদ|সনদ|অনুরূপ|হুবহু|সূত্রে হাদীস|এ হাদীস|হাদীসটি/,
  ara: /الإسناد|مثله|مثل حديث|نحوه|بمعناه|نحو حديث/,
};

/** Whether a hadith says something on its own, so it can be the hadith of the day. */
export function standsAlone(text: string, lang: HadithLang): boolean {
  // Arabic without its vowel marks, so the words above match.
  const plain = text.replace(/[\u064B-\u0652\u0670]/g, '').replace(/ٱ/g, 'ا');
  return plain.length >= 60 && !(plain.length < 400 && CHAIN_ONLY[lang].test(plain));
}

export interface HadithSection {
  number: number;
  name: string;
}

export interface Hadith {
  book: string;
  number: number;
  text: string;
  /** Present when the Arabic text was loaded alongside the translation. */
  arabic?: string;
  grades?: { name: string; grade: string }[];
}

interface BookIndex {
  sections: HadithSection[];
  lastHadith: number;
}

@Injectable({ providedIn: 'root' })
export class HadithService {
  private indexPromise: Promise<Record<string, BookIndex>> | null = null;

  get language(): HadithLang {
    const byApp: Record<string, HadithLang> = { bn: 'ben', ar: 'ara' };
    return (localStorage.getItem(LANG_KEY) as HadithLang) || byApp[appLang()] || 'eng';
  }

  set language(lang: HadithLang) {
    localStorage.setItem(LANG_KEY, lang);
  }

  book(key: string): HadithBook | undefined {
    return HADITH_BOOKS.find(b => b.key === key);
  }

  /** Language actually used for a book (English when it has no Bangla edition). */
  editionLang(bookKey: string, lang: HadithLang = this.language): HadithLang {
    return lang === 'ben' && !this.book(bookKey)?.hasBangla ? 'eng' : lang;
  }

  async sections(bookKey: string): Promise<HadithSection[]> {
    const index = await this.index();
    return (index[bookKey]?.sections || []).filter(s => s.name);
  }

  /** All hadiths of one chapter, translation plus Arabic, merged by hadith number. */
  async sectionHadiths(bookKey: string, section: number, lang: HadithLang = this.language): Promise<Hadith[]> {
    const edition = this.editionLang(bookKey, lang);
    const [translated, arabic] = await Promise.all([
      this.getJson(`${BASE}/editions/${edition}-${bookKey}/sections/${section}.min.json`),
      edition === 'ara' ? Promise.resolve(null) : this.getJson(`${BASE}/editions/ara-${bookKey}/sections/${section}.min.json`),
    ]);
    const arabicByNumber = new Map<number, string>();
    (arabic?.hadiths || []).forEach((h: any) => arabicByNumber.set(h.hadithnumber, h.text));
    return (translated.hadiths || [])
      .filter((h: any) => h.text && h.text.trim())
      .map((h: any) => ({
        book: bookKey,
        number: h.hadithnumber,
        text: h.text,
        arabic: arabicByNumber.get(h.hadithnumber),
        grades: h.grades,
      }));
  }

  /**
   * The hadith of the day for `date`: the same hadith all day, chosen from Bukhari and Muslim.
   * Cached so the home card and the notification show the same text.
   */
  async dailyHadith(date: Date = new Date(), lang: HadithLang = this.language): Promise<Hadith | null> {
    const dayNumber = Math.floor(new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12).getTime() / 86400000);
    const cacheKey = `${dayNumber}-${lang}`;
    const cache = this.readDailyCache();
    if (cache[cacheKey]) {
      return cache[cacheKey];
    }
    const index = await this.index();
    const bookKey = DAILY_BOOKS[dayNumber % DAILY_BOOKS.length];
    const last = index[bookKey]?.lastHadith || 3000;
    // Spread the days across the book; move on from missing entries and bare chains of narrators.
    const edition = this.editionLang(bookKey, lang);
    let failures = 0;
    let number = ((dayNumber * 7919) % last) + 1;
    for (let attempt = 0; attempt < 20; attempt++, number = ((number + 36) % last) + 1) {
      try {
        const data = await this.getJson(`${BASE}/editions/${edition}-${bookKey}/${number}.min.json`);
        const h = data.hadiths?.[0];
        if (h?.text && standsAlone(h.text.trim(), edition)) {
          const hadith: Hadith = { book: bookKey, number, text: h.text.trim() };
          this.writeDailyCache(cacheKey, hadith);
          return hadith;
        }
      } catch (e) {
        if (++failures === 5) {
          throw e;
        }
      }
    }
    return null;
  }

  /** Book + chapter list for every collection, downloaded once and cached. */
  private index(): Promise<Record<string, BookIndex>> {
    if (!this.indexPromise) {
      this.indexPromise = this.loadIndex().catch(e => {
        this.indexPromise = null;
        throw e;
      });
    }
    return this.indexPromise;
  }

  private async loadIndex(): Promise<Record<string, BookIndex>> {
    try {
      const cached = JSON.parse(localStorage.getItem(INDEX_KEY) || 'null');
      if (cached) {
        return cached;
      }
    } catch (e) {}
    const info = await this.getJson(`${BASE}/info.min.json`);
    const index: Record<string, BookIndex> = {};
    for (const key of Object.keys(info)) {
      const meta = info[key].metadata;
      index[key] = {
        lastHadith: meta.last_hadithnumber,
        sections: Object.keys(meta.sections).map(n => ({ number: +n, name: meta.sections[n] })),
      };
    }
    localStorage.setItem(INDEX_KEY, JSON.stringify(index));
    return index;
  }

  private async getJson(url: string): Promise<any> {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} for ${url}`);
    }
    return res.json();
  }

  private readDailyCache(): Record<string, Hadith> {
    try {
      return JSON.parse(localStorage.getItem(DAILY_KEY) || '{}');
    } catch (e) {
      return {};
    }
  }

  private writeDailyCache(key: string, hadith: Hadith) {
    const cache = this.readDailyCache();
    cache[key] = hadith;
    // Keep the most recent 40 entries so localStorage doesn't grow forever.
    const keys = Object.keys(cache).sort();
    keys.slice(0, Math.max(0, keys.length - 40)).forEach(k => delete cache[k]);
    localStorage.setItem(DAILY_KEY, JSON.stringify(cache));
  }
}
