/**
 * Pronunciation of fully vowelled Arabic (as in Hisnul Muslim), written in the reader's script:
 * Bangla, Devanagari, Cyrillic, Turkish, Indonesian/Malay and a common Latin spelling — the same
 * scripts and conventions as the hand-written pronunciations in datas/dua-texts.ts.
 *
 * The Arabic is read into sounds first (consonants, short/long vowels, doubled letters, the
 * article, joined words, the pause at the end of each phrase), then the sounds are spelled out.
 */
import type { PronScript } from './datas/dua-texts';

type Tok =
  | { k: 'C'; c: string; gem?: boolean; tan?: boolean }
  | { k: 'V'; v: Vowel }
  | { k: 'sp' }   // between words
  | { k: 'sep' }  // between a joined article and its word: "ar-rahman", "আর রাহমান"
  | { k: 'glue' }; // a word joined to the one before, written together

/** a i u short, A I U long, ay aw diphthongs. */
type Vowel = 'a' | 'i' | 'u' | 'A' | 'I' | 'U' | 'ay' | 'aw';

interface Unit {
  l: string;
  v: '' | 'a' | 'i' | 'u';
  tan: boolean;
  gem: boolean;
  sukun: boolean;
  marked: boolean;
  /** Dagger alif after the letter: its vowel is long. */
  dagger?: boolean;
}

const CONS: Record<string, string> = {
  'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'j', 'ح': 'H', 'خ': 'kh', 'د': 'd', 'ذ': 'dh', 'ر': 'r', 'ز': 'z',
  'س': 's', 'ش': 'sh', 'ص': 'S', 'ض': 'D', 'ط': 'T', 'ظ': 'Z', 'ع': 'E', 'غ': 'gh', 'ف': 'f', 'ق': 'q',
  'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'w', 'ي': 'y', 'ء': "'", 'أ': "'", 'إ': "'",
  'ؤ': "'", 'ئ': "'", 'آ': "'", 'ة': 't', 'ى': 'y',
};
const SUN = new Set('تثدذرزسشصضطظلن'.split(''));
const PREFIX = new Set('وفبكل'.split(''));
const MARKS: Record<string, Partial<Unit>> = {
  'َ': { v: 'a' }, 'ِ': { v: 'i' }, 'ُ': { v: 'u' },
  'ً': { v: 'a', tan: true }, 'ٍ': { v: 'i', tan: true }, 'ٌ': { v: 'u', tan: true },
  'ّ': { gem: true }, 'ْ': { sukun: true },
};
const SHORT: Record<string, Vowel> = { a: 'A', i: 'I', u: 'U' };

const NORMAL: Record<string, string> = { 'ہ': 'ه', 'ۃ': 'ة', 'ی': 'ي', 'ک': 'ك', 'ٱ': 'ا', 'ے': 'ي' };

function parseWord(word: string): Unit[] {
  const units: Unit[] = [];
  for (let ch of word) {
    ch = NORMAL[ch] || ch;
    if (ch === '\u0670') {
      const u = units[units.length - 1];
      if (u) {
        u.dagger = true;
      }
    } else if (MARKS[ch]) {
      const u = units[units.length - 1];
      if (u) {
        Object.assign(u, MARKS[ch]);
        u.marked = true;
      }
    } else if (CONS[ch] || ch === 'ا') {
      units.push({ l: ch, v: '', tan: false, gem: false, sukun: false, marked: false });
    }
  }
  // "لاَ", "إِلاَّ", "عِلْماً": a mark typed after the alif belongs to the letter before it.
  for (let i = 1; i < units.length; i++) {
    const a = units[i], p = units[i - 1];
    if (a.l === 'ا' && a.marked && !p.v && !p.sukun) {
      Object.assign(p, { v: a.v, tan: a.tan, gem: p.gem || a.gem, marked: true });
      Object.assign(a, { v: '', tan: false, gem: false, marked: false });
    }
  }
  // A word-initial alif carrying a vowel mark is still the joining alif ("اَلْحَمْدُ").
  const first = units[0];
  if (first && first.l === 'ا' && first.marked && !first.gem) {
    first.marked = false;
  }
  // A letter without a mark before a bare long-vowel letter takes that vowel ("الَّذي").
  for (let i = 0; i < units.length - 1; i++) {
    const u = units[i], n = units[i + 1];
    if (!u.marked && u.l !== 'ا' && !n.marked && 'اىيو'.includes(n.l)) {
      const v = n.l === 'ا' || n.l === 'ى' ? 'a' : n.l === 'ي' ? 'i' : n.l === 'و' ? 'u' : '';
      if (v && !(u.l === 'ل' && units[i - 1]?.l === 'ا' && i === 1)) {
        u.v = v;
        u.marked = true;
      }
    }
  }
  return units;
}

const lastV = (t: Tok[]) => {
  const x = t[t.length - 1];
  return x && x.k === 'V' ? x : null;
};

/** One word's sounds. `first`: starts a phrase. `pause`: ends one (final vowel not said). */
function wordTokens(word: string, first: boolean, pause: boolean): { toks: Tok[]; join: boolean } {
  const units = parseWord(word);
  const toks: Tok[] = [];
  let join = false;
  if (!units.length) {
    return { toks, join };
  }
  const skel = units.map(u => u.l).join('');

  // Allah, with its prefixes: bi-llāhi, wa-llāhi, li-llāhi, Allāhumma.
  const allah = skel.match(/^([وفبت]?)(ا?)لله(م?)$/);
  if (allah) {
    const pre = allah[1] ? units[0] : null;
    if (pre) {
      toks.push({ k: 'C', c: CONS[pre.l] }, { k: 'V', v: pre.v || (pre.l === 'ب' ? 'i' : 'a') });
    }
    if (!allah[2]) {
      toks.push({ k: 'C', c: 'l' }, { k: 'V', v: 'i' });
    } else if (!pre) {
      if (first) {
        toks.push({ k: 'V', v: 'a' });
      } else {
        join = true;
      }
    }
    // The lam of Allah is heavy after a or u (Allāh, wallāh), light after i (lillāh, bismillāh).
    const before = toks.length ? lastV(toks)?.v : first ? 'a' : 'x';
    toks.push({ k: 'C', c: before === 'i' || before === 'I' ? 'l' : 'L', gem: true }, { k: 'V', v: 'A' }, { k: 'C', c: 'h' });
    if (allah[3]) {
      toks.push({ k: 'V', v: 'u' }, { k: 'C', c: 'm', gem: true }, { k: 'V', v: 'a' });
    } else {
      const h = units[units.length - 1];
      if (h.v && !pause) {
        toks.push({ k: 'V', v: h.v });
      }
    }
    return { toks, join };
  }

  let i = 0;
  // The article, alone or after one or two one-letter prefixes (wa-, bi-, fa-...).
  let art = -1;
  for (let p = 0; p <= 2 && p < units.length - 1; p++) {
    if (units[p].l === 'ا' && !units[p].marked && units[p + 1].l === 'ل' && units.slice(0, p).every(u => PREFIX.has(u.l) && u.v)) {
      art = p;
      break;
    }
    if (!PREFIX.has(units[p].l) || !units[p].v) {
      break;
    }
  }
  const pushUnitVowel = (u: Unit) => {
    if (u.v) {
      toks.push({ k: 'V', v: u.v });
      if (u.tan) {
        toks.push({ k: 'C', c: 'n', tan: true });
      }
    }
  };
  if (art >= 0) {
    for (; i < art; i++) {
      toks.push({ k: 'C', c: CONS[units[i].l] });
      pushUnitVowel(units[i]);
    }
    if (art === 0) {
      if (first) {
        toks.push({ k: 'V', v: 'a' });
      } else {
        join = true;
      }
    }
    const lam = units[art + 1];
    const next = units[art + 2];
    if (lam.v) {
      // "الَّذِي": the article's lam is doubled into the word's own: al-ladhī.
      toks.push({ k: 'C', c: 'l' }, { k: 'sep' });
      lam.gem = false;
      i = art + 1;
    } else if (next && next.gem && SUN.has(next.l) && next.l !== 'ل') {
      toks.push({ k: 'C', c: CONS[next.l] }, { k: 'sep' });
      next.gem = false;
    } else {
      // "Alhamdu": at the start of a phrase, before a moon letter, the article joins its word.
      const glue = art === 0 && first && next && !"ءأإؤئآع".includes(next.l);
      toks.push({ k: 'C', c: 'l' }, glue ? { k: 'glue' } : { k: 'sep' });
      if (next && next.l === 'ل' && next.gem) {
        next.gem = false;
      }
    }
    if (!lam.v) {
      i = art + 2;
    }
  } else if (units[0].l === 'ا' && !units[0].marked) {
    // Other words starting with a joining alif: ihdinā, ighfir, ibni.
    if (first) {
      toks.push({ k: 'V', v: units[2]?.v === 'u' ? 'u' : 'i' });
    } else {
      join = true;
    }
    i = 1;
  }

  // "وَإِلَيْهِ", "فَأَنْتَ": the conjunction is written as its own word.
  if (art < 0 && i === 0 && units.length > 2 && 'وف'.includes(units[0].l) && units[0].v === 'a' && !units[0].gem && 'أإآ'.includes(units[1].l)) {
    toks.push({ k: 'C', c: CONS[units[0].l] }, { k: 'V', v: 'a' }, { k: 'sp' });
    i = 1;
  }

  for (; i < units.length; i++) {
    const u = units[i];
    const isLast = i === units.length - 1;
    const prev = lastV(toks);
    if (u.l === 'ا' && !u.marked) {
      if (prev && prev.v === 'a' && !(toks[toks.length - 1] as any).tan) {
        prev.v = 'A';
      }
      continue;
    }
    if (u.l === 'آ') {
      toks.push({ k: 'C', c: "'" }, { k: 'V', v: 'A' });
      continue;
    }
    if ((u.l === 'و' || u.l === 'ي' || u.l === 'ى') && !u.v && !u.gem) {
      if (prev && prev.v === 'u' && u.l === 'و') {
        prev.v = 'U';
        continue;
      }
      if (prev && prev.v === 'i' && u.l !== 'و') {
        prev.v = 'I';
        continue;
      }
      if (prev && prev.v === 'a') {
        prev.v = u.l === 'و' ? 'aw' : u.l === 'ى' ? 'A' : 'ay';
        continue;
      }
      if (u.l === 'ى') {
        continue;
      }
    }
    if (u.l === 'ة' && isLast && pause) {
      toks.push({ k: 'C', c: 'h' });
      break;
    }
    // A lam before a doubled sun letter is not said: li-n-nāsi.
    if (u.l === 'ل' && !u.v && !u.sukun && units[i + 1]?.gem && SUN.has(units[i + 1].l)) {
      continue;
    }
    toks.push({ k: 'C', c: CONS[u.l], gem: u.gem || undefined });
    if (u.v) {
      pushUnitVowel(u);
      if (u.dagger) {
        const v = lastV(toks);
        if (v && v.v === 'a') {
          v.v = 'A';
        }
      }
    } else if (u.dagger) {
      toks.push({ k: 'V', v: 'A' });
    } else if (!u.sukun && "أإؤئ".includes(u.l)) {
      toks.push({ k: 'V', v: u.l === 'أ' ? 'a' : u.l === 'ؤ' ? 'u' : 'i' });
    }
  }

  if (pause) {
    const t = toks[toks.length - 1] as any;
    if (t?.tan) {
      toks.pop();
      const v = lastV(toks);
      if (v && v.v === 'a') {
        v.v = 'A';
      } else if (v) {
        toks.pop();
      }
    } else if (t?.k === 'V' && 'aiu'.includes(t.v) && t.v.length === 1) {
      toks.pop();
    }
  }
  return { toks, join };
}

/** Sounds of one phrase (words between pauses). */
function phraseTokens(phrase: string): Tok[] {
  const words = phrase.split(/\s+/).filter(w => /[ء-ي]/.test(w));
  const out: Tok[] = [];
  words.forEach((w, j) => {
    const { toks, join } = wordTokens(w, j === 0, j === words.length - 1);
    if (!toks.length) {
      return;
    }
    // A word starting with a doubled letter takes in the tanween before it: "nawmun lahu" → "nawmul lahu".
    const head = toks[0];
    if (j > 0 && !join && head.k === 'C' && head.gem) {
      const last = out[out.length - 1];
      if (last?.k === 'C' && last.tan) {
        out[out.length - 1] = { k: 'C', c: head.c };
      }
      toks[0] = { k: 'C', c: head.c };
    }
    if (j > 0) {
      if (join) {
        const last = out[out.length - 1];
        if (last?.k === 'C') {
          out.push({ k: 'V', v: /^من$/.test(words[j - 1].replace(/[ً-ْ]/g, '')) ? 'a' : 'i' });
        } else if (last?.k === 'V' && SHORT[last.v.toLowerCase()] === last.v) {
          last.v = last.v.toLowerCase() as Vowel; // fī l-ard → fil-ard
        }
        out.push({ k: 'glue' });
      } else {
        out.push({ k: 'sp' });
      }
    }
    out.push(...toks);
  });
  return out;
}

// ---- Spelling -------------------------------------------------------------------------------

interface Abugida {
  cons: Record<string, string>;
  sign: Record<Vowel, string>;
  indep: Record<Vowel, string>;
  halant: string;
  /** Write a halant between two different consonants (Devanagari does, Bangla style doesn't). */
  clusterHalant: boolean;
  sep: string;
}

const BN: Abugida = {
  cons: { b: 'ব', t: 'ত', th: 'স', j: 'জ', H: 'হ', kh: 'খ', d: 'দ', dh: 'য', r: 'র', z: 'য', s: 'স', sh: 'শ', S: 'স', D: 'দ', T: 'ত', Z: 'য', gh: 'গ', f: 'ফ', q: 'ক', k: 'ক', l: 'ল', L: 'ল', m: 'ম', n: 'ন', h: 'হ', w: 'ও', y: 'য়' },
  sign: { a: 'া', A: 'া', i: 'ি', I: 'ী', u: 'ু', U: 'ূ', ay: 'াই', aw: 'াউ' },
  indep: { a: 'আ', A: 'আ', i: 'ই', I: 'ঈ', u: 'উ', U: 'ঊ', ay: 'আই', aw: 'আউ' },
  halant: '্',
  clusterHalant: false,
  sep: ' ',
};

const HI: Abugida = {
  cons: { b: 'ब', t: 'त', th: 'स', j: 'ज', H: 'ह', kh: 'ख़', d: 'द', dh: 'ज़', r: 'र', z: 'ज़', s: 'स', sh: 'श', S: 'स', D: 'ज़', T: 'त', Z: 'ज़', gh: 'ग़', f: 'फ़', q: 'क़', k: 'क', l: 'ल', L: 'ल', m: 'म', n: 'न', h: 'ह', w: 'व', y: 'य' },
  sign: { a: '', A: 'ा', i: 'ि', I: 'ी', u: 'ु', U: 'ू', ay: 'ै', aw: 'ौ' },
  indep: { a: 'अ', A: 'आ', i: 'इ', I: 'ई', u: 'उ', U: 'ऊ', ay: 'ऐ', aw: 'औ' },
  halant: '्',
  clusterHalant: true,
  sep: ' ',
};

const BN_W: Record<Vowel, string> = { a: 'ওয়া', A: 'ওয়া', i: 'উই', I: 'উঈ', u: 'উ', U: 'ঊ', ay: 'ওয়াই', aw: 'ওয়াউ' };
const BN_Y_START: Record<Vowel, string> = { a: 'ইয়া', A: 'ইয়া', i: 'ইয়ি', I: 'ঈ', u: 'ইউ', U: 'ইউ', ay: 'ইয়াই', aw: 'ইয়াউ' };

function spellAbugida(toks: Tok[], s: Abugida, bangla: boolean): string {
  let out = '';
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.k === 'sp') {
      out += ' ';
    } else if (t.k === 'sep') {
      out += s.sep;
    } else if (t.k === 'glue') {
      // written together
    } else if (t.k === 'V') {
      out += s.indep[t.v];
    } else {
      const next = toks[i + 1];
      if (t.c === "'" || t.c === 'E') {
        // Before a vowel the vowel letter shows it; otherwise an apostrophe.
        if (next?.k !== 'V') {
          out += "'";
        }
        continue;
      }
      const prevTok = toks[i - 1];
      const afterVowel = prevTok?.k === 'V';
      if (bangla && (t.c === 'w' || t.c === 'y') && next?.k === 'V') {
        if (t.c === 'w') {
          out += (t.gem ? 'উ' : '') + BN_W[next.v];
        } else if (t.gem) {
          out += 'য়্য' + s.sign[next.v];
        } else {
          out += afterVowel ? 'য়' + s.sign[next.v] : BN_Y_START[next.v];
        }
        i++;
        continue;
      }
      const letter = s.cons[t.c] || '';
      let base = t.gem ? letter + s.halant + letter : letter;
      if (next?.k === 'V') {
        // Devanagari: a final short a is written as ā, or it would not be said.
        const after = toks[i + 2];
        const end = !after || after.k === 'sp' || after.k === 'sep';
        const before = toks[i - 1];
        const initial = !before || before.k === 'sp' || before.k === 'sep' || before.k === 'glue';
        base += !bangla && next.v === 'a' && end && !initial ? s.sign.A : s.sign[next.v];
        i++;
      } else if (next?.k === 'C' && s.clusterHalant && next.c !== "'" && next.c !== 'E') {
        base += s.halant;
      }
      out += base;
    }
  }
  return out;
}

interface Alphabet {
  cons: Record<string, string>;
  vowel: (v: Vowel, prev: string | null, next: string | null) => string;
  sep: string;
  /** Special spellings for a consonant followed by a vowel (Russian ля, я, ю). */
  pair?: (c: string, v: Vowel) => string | null;
  final?: (c: string) => string | null;
}

const plain: Record<Vowel, string> = { a: 'a', A: 'a', i: 'i', I: 'i', u: 'u', U: 'u', ay: 'ay', aw: 'aw' };

const LATIN: Alphabet = {
  cons: { b: 'b', t: 't', th: 'th', j: 'j', H: 'h', kh: 'kh', d: 'd', dh: 'dh', r: 'r', z: 'z', s: 's', sh: 'sh', S: 's', D: 'd', T: 't', Z: 'z', E: "'", gh: 'gh', f: 'f', q: 'q', k: 'k', l: 'l', L: 'l', m: 'm', n: 'n', h: 'h', w: 'w', y: 'y', "'": "'" },
  vowel: v => plain[v],
  sep: '-',
};

const ID: Alphabet = {
  cons: { ...LATIN.cons, th: 'ts', dh: 'dz', sh: 'sy', S: 'sh', D: 'dh', T: 'th', Z: 'zh' },
  vowel: v => (v === 'ay' ? 'ai' : v === 'aw' ? 'au' : plain[v]),
  sep: ' ',
};

const THICK = new Set(['H', 'kh', 'S', 'D', 'T', 'Z', 'gh', 'q', 'E', 'L']);
const TR: Alphabet = {
  cons: { b: 'b', t: 't', th: 's', j: 'c', H: 'h', kh: 'h', d: 'd', dh: 'z', r: 'r', z: 'z', s: 's', sh: 'ş', S: 's', D: 'd', T: 't', Z: 'z', E: "'", gh: 'ğ', f: 'f', q: 'k', k: 'k', l: 'l', L: 'l', m: 'm', n: 'n', h: 'h', w: 'v', y: 'y', "'": "'" },
  vowel: (v, prev, next) => {
    const thick = THICK.has(prev || '') || THICK.has(next || '');
    switch (v) {
      case 'a': return thick ? 'a' : 'e';
      case 'A': return 'â';
      case 'i': return 'i';
      case 'I': return 'î';
      case 'u': return thick ? 'u' : 'ü';
      case 'U': return 'û';
      case 'ay': return thick ? 'ay' : 'ey';
      case 'aw': return thick ? 'av' : 'ev';
    }
  },
  sep: '-',
};

const RU: Alphabet = {
  cons: { b: 'б', t: 'т', th: 'с', j: 'дж', H: 'х', kh: 'х', d: 'д', dh: 'з', r: 'р', z: 'з', s: 'с', sh: 'ш', S: 'с', D: 'д', T: 'т', Z: 'з', E: "'", gh: 'г', f: 'ф', q: 'к', k: 'к', l: 'л', L: 'л', m: 'м', n: 'н', h: 'х', w: 'в', y: 'й', "'": "'" },
  vowel: v => ({ a: 'а', A: 'а', i: 'и', I: 'и', u: 'у', U: 'у', ay: 'ай', aw: 'ав' } as Record<Vowel, string>)[v],
  sep: '-',
  pair: (c, v) => {
    if (c === 'l') {
      return { a: 'ля', A: 'ля', u: 'лю', U: 'лю', i: 'ли', I: 'ли', ay: 'ляй', aw: 'ляв' }[v];
    }
    if (c === 'y') {
      return { a: 'я', A: 'я', u: 'ю', U: 'ю', i: 'йи', I: 'йи', ay: 'яй', aw: 'яв' }[v];
    }
    return null;
  },
  final: c => (c === 'l' ? 'ль' : null),
};

function spellAlphabet(toks: Tok[], s: Alphabet): string {
  let out = '';
  let wordStart = true;
  const consAt = (j: number, step: number) => {
    while (toks[j]?.k === 'glue') {
      j += step;
    }
    const t = toks[j];
    return t && t.k === 'C' ? t.c : null;
  };
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.k === 'sp' || t.k === 'sep') {
      out += t.k === 'sp' ? ' ' : s.sep;
      wordStart = true;
      continue;
    }
    if (t.k === 'glue') {
      continue;
    }
    if (t.k === 'V') {
      out += s.vowel(t.v, consAt(i - 1, -1), consAt(i + 1, 1));
      wordStart = false;
      continue;
    }
    if ((t.c === "'" || t.c === 'E') && (wordStart || toks[i - 1]?.k === 'glue')) {
      continue; // not written at the start of a word
    }
    const next = toks[i + 1];
    const one = s.cons[t.c] || '';
    if (next?.k === 'V' && s.pair) {
      const p = s.pair(t.c, next.v);
      if (p) {
        out += (t.gem ? one : '') + p;
        i++;
        wordStart = false;
        continue;
      }
    }
    if (next?.k !== 'V' && s.final) {
      const f = s.final(t.c);
      if (f) {
        out += (t.gem ? one : '') + f;
        wordStart = false;
        continue;
      }
    }
    out += t.gem ? one + one : one;
    wordStart = false;
  }
  return out;
}

const PHRASE_BREAK = /[،,.:؛;؟?!()[\]﴾﴿*«»"–]+/;

/** How to say vowelled Arabic in a reader's script. */
export function transliterate(arabic: string, script: PronScript): string {
  const phrases = arabic
    .replace(/ـ/g, '')
    // Often written without vowels in the narrations: "may Allah bless him and grant him peace".
    .replace(/صلى\s*الله\s*عليه\s*وسلم/g, 'صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ')
    .replace(/بسم\s*الله\s*الرحمن\s*الرحيم/g, 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ')
    .replace(/\[[^\]]*\]/g, ' ') // notes in brackets (unvowelled)
    .split(PHRASE_BREAK)
    .map(p => p.trim())
    .filter(p => {
      // Unvowelled text can't be read reliably: leave it out.
      const letters = (p.match(/[\u0621-\u064A]/g) || []).length;
      const marks = (p.match(/[\u064B-\u0652]/g) || []).length;
      return letters > 0 && marks / letters >= 0.3;
    });
  const parts = phrases.map(p => {
    const toks = phraseTokens(p);
    switch (script) {
      case 'bn': return spellAbugida(toks, BN, true);
      case 'hi': return spellAbugida(toks, HI, false);
      case 'ru': return spellAlphabet(toks, RU);
      case 'tr': return spellAlphabet(toks, TR);
      case 'id': return spellAlphabet(toks, ID);
      default: return spellAlphabet(toks, LATIN);
    }
  }).filter(Boolean);
  const text = parts.join(', ');
  return script === 'bn' || script === 'hi' ? text : text.charAt(0).toUpperCase() + text.slice(1);
}
