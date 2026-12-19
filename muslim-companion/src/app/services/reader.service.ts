import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { BehaviorSubject } from 'rxjs';

/** One piece read aloud; `id` lets the page highlight what is being read. */
export interface ReadPart {
  id: string;
  text: string;
}

/**
 * Reads text aloud with the phone's own text-to-speech voices (Android), or
 * the browser's speech synthesis on the web. Parts are read one after another
 * so the page can follow along; stop() ends it at once.
 */
@Injectable({ providedIn: 'root' })
export class ReaderService {
  /** Id of the part being read, or null when silent. */
  readonly current$ = new BehaviorSubject<string | null>(null);
  private run = 0;

  get speaking(): boolean {
    return this.current$.value !== null;
  }

  /** Whether the phone has a voice for this BCP 47 language (e.g. bn-BD). */
  async hasVoice(lang: string): Promise<boolean> {
    try {
      if (Capacitor.isNativePlatform()) {
        for (const l of [lang, lang.split('-')[0]]) {
          if ((await TextToSpeech.isLanguageSupported({ lang: l })).supported) {
            return true;
          }
        }
        return false;
      }
      const base = lang.split('-')[0].toLowerCase();
      const voices = await webVoices();
      return voices.length === 0 || voices.some(v => v.lang.toLowerCase().replace('_', '-').startsWith(base));
    } catch {
      return false;
    }
  }

  /** Opens Android's screen for installing voice data. */
  async installVoice() {
    if (Capacitor.getPlatform() === 'android') {
      await TextToSpeech.openInstall().catch(() => undefined);
    }
  }

  /** Reads the parts in order; resolves when finished or stopped. */
  async read(parts: ReadPart[], lang: string) {
    await this.stop();
    const run = ++this.run;
    for (const part of parts) {
      if (run !== this.run) {
        return;
      }
      this.current$.next(part.id);
      for (const chunk of chunks(part.text)) {
        if (run !== this.run) {
          return;
        }
        try {
          await this.say(chunk, lang);
        } catch {
          // A voice error ends the reading instead of skipping ahead silently.
          if (run === this.run) {
            this.run++;
            this.current$.next(null);
          }
          return;
        }
      }
    }
    if (run === this.run) {
      this.current$.next(null);
    }
  }

  async stop() {
    this.run++;
    this.current$.next(null);
    try {
      if (Capacitor.isNativePlatform()) {
        await TextToSpeech.stop();
      } else if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
      }
    } catch {
      // nothing is being read
    }
  }

  private say(text: string, lang: string): Promise<void> {
    if (Capacitor.isNativePlatform()) {
      return TextToSpeech.speak({ text, lang, rate: 0.95, category: 'playback' });
    }
    return new Promise((resolve, reject) => {
      if (!('speechSynthesis' in window)) {
        reject(new Error('no speech'));
        return;
      }
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = 0.95;
      u.onend = () => resolve();
      u.onerror = e => (e.error === 'interrupted' || e.error === 'canceled' ? resolve() : reject(e));
      speechSynthesis.speak(u);
    });
  }
}

/** Android's engine refuses very long input, so long text goes in sentence groups. */
function chunks(text: string, max = 1500): string[] {
  const out: string[] = [];
  let cur = '';
  for (const s of text.split(/(?<=[.!?।۔。！？])\s+/)) {
    if (cur && (cur + ' ' + s).length > max) {
      out.push(cur);
      cur = s;
    } else {
      cur = cur ? cur + ' ' + s : s;
    }
  }
  if (cur) {
    out.push(cur);
  }
  return out;
}

function webVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!('speechSynthesis' in window)) {
    return Promise.resolve([]);
  }
  const now = speechSynthesis.getVoices();
  if (now.length) {
    return Promise.resolve(now);
  }
  return new Promise(resolve => {
    speechSynthesis.onvoiceschanged = () => resolve(speechSynthesis.getVoices());
    setTimeout(() => resolve(speechSynthesis.getVoices()), 1500);
  });
}
