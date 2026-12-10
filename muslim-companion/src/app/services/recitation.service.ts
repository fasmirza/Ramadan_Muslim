import { HttpClient } from '@angular/common/http';
import { Injectable, NgZone } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { POPULAR_RECITERS } from './datas/popular-reciters';
import { SURAHS } from './datas/surahs';
import { LangService } from './lang.service';
import { recitationPlayer } from './recitation-player';

/** One complete recording of the Quran (a reciter can have several, e.g. Murattal and Mujawwad). */
export interface Reciter {
  id: number;
  name: string;
  style: string;
  /** Folder holding 001.mp3 … 114.mp3. */
  server: string;
}

interface ApiReciters {
  reciters: {
    name: string;
    moshaf: { id: number; name: string; rewaya_id: number; surah_total: number; server: string }[];
  }[];
}

const API = 'https://www.mp3quran.net/api/v3/reciters';
/** App languages whose code differs on mp3quran.net, or that it doesn't have (→ English). */
const API_LANG: Record<string, string> = { en: 'eng', zh: 'cn', hi: 'eng', ms: 'eng' };
/** Hafs: the reading the app's Quran text follows. */
const HAFS = 1;
const LAST_SURAH = SURAHS.length;
const LIST_KEY = 'reciters.v1';
const CHOSEN_KEY = 'reciter.v1';
const REFRESH_MS = 7 * 24 * 60 * 60 * 1000;
/** Reciter ids of the old built-in list → the same reciter here. */
const OLD_IDS: Record<string, number> = { 1: 54, 2: 123, 3: 30, 4: 31, 5: 4, 7: 53 };

/**
 * Quran recitation from mp3quran.net (free, no key): the list of reciters, the one the user
 * chose, and a single player that keeps going while the user moves between pages.
 */
@Injectable({ providedIn: 'root' })
export class RecitationService {
  reciters: Reciter[] = POPULAR_RECITERS;
  reciter: Reciter;

  /** Surah in the player, or null when nothing has been played. */
  surah: number | null = null;
  playing = false;
  loading = false;
  position = 0;
  duration = 0;

  constructor(
    private http: HttpClient,
    private lang: LangService,
    private toast: ToastController,
    private zone: NgZone,
  ) {
    this.reciter = this.savedReciter();
    this.listen();
  }

  /** Loads the reciters in the app language: the saved copy at once, then a fresh one if it's old. */
  async loadReciters(): Promise<void> {
    const code = API_LANG[this.lang.code] || this.lang.code;
    const saved = this.read<{ code: string; at: number; list: Reciter[] }>(LIST_KEY);
    if (saved?.code === code && saved.list?.length) {
      this.useList(saved.list);
      if (Date.now() - saved.at < REFRESH_MS) {
        return;
      }
    }
    try {
      const list = this.parse(await this.http.get<ApiReciters>(API, { params: { language: code } }).toPromise());
      if (list.length) {
        this.useList(list);
        localStorage.setItem(LIST_KEY, JSON.stringify({ code, at: Date.now(), list }));
      }
    } catch (e) {
      // Offline: the saved or built-in list still shows.
    }
  }

  /** Switches reciter; a surah that is playing starts again in the new voice. */
  choose(reciter: Reciter) {
    const changed = reciter.id !== this.reciter.id;
    this.reciter = reciter;
    localStorage.setItem(CHOSEN_KEY, JSON.stringify(reciter));
    if (!changed || this.surah === null) {
      return;
    }
    if (this.playing || this.loading) {
      this.play(this.surah);
    } else {
      this.stop();
    }
  }

  play(surah: number) {
    this.surah = surah;
    this.position = 0;
    this.duration = 0;
    this.playing = false;
    this.loading = true;
    recitationPlayer.play({
      surah,
      server: this.reciter.server,
      artist: this.reciter.name,
      titles: SURAHS.map(s => s.name),
    }).catch(() => this.failed());
  }

  toggle() {
    if (this.playing || this.loading) {
      this.loading = false;
      recitationPlayer.pause();
    } else {
      this.loading = true;
      recitationPlayer.resume().catch(() => this.failed());
    }
  }

  next() {
    this.play(this.surah === LAST_SURAH ? 1 : this.surah + 1);
  }

  previous() {
    this.play(this.surah === 1 ? LAST_SURAH : this.surah - 1);
  }

  seek(seconds: number) {
    this.position = seconds;
    recitationPlayer.seek({ position: seconds });
  }

  stop() {
    this.surah = null;
    this.playing = this.loading = false;
    // A last "state" event can still be on its way; don't let it bring the player back.
    recitationPlayer.stop().then(() => {
      if (!this.loading) {
        this.surah = null;
        this.playing = false;
      }
    });
  }

  private listen() {
    // Plugin events arrive outside Angular, which wouldn't redraw the page for them.
    recitationPlayer.addListener('state', state => this.zone.run(() => Object.assign(this, state)));
    recitationPlayer.addListener('failed', () => this.zone.run(() => this.failed()));
    recitationPlayer.sync();
  }

  private failed() {
    this.playing = this.loading = false;
    if (this.surah !== null) {
      this.showError();
    }
  }

  private async showError() {
    const toast = await this.toast.create({
      message: this.lang.t('Could not play the recitation. Check your internet connection.'),
      duration: 3000,
      position: 'top',
    });
    toast.present();
  }

  private parse(response: ApiReciters): Reciter[] {
    const list: Reciter[] = [];
    for (const r of response.reciters) {
      for (const m of r.moshaf) {
        if (m.rewaya_id === HAFS && m.surah_total === LAST_SURAH) {
          // "Rewayat Hafs A'n Assem - Murattal" → "Murattal"
          list.push({ id: m.id, name: r.name.trim(), style: m.name.split(' - ').pop().trim(), server: m.server });
        }
      }
    }
    return list;
  }

  private useList(list: Reciter[]) {
    this.reciters = list;
    // Same recording, but with the name in the current language and an up-to-date address.
    this.reciter = list.find(r => r.id === this.reciter.id) || this.reciter;
  }

  private savedReciter(): Reciter {
    const saved = this.read<Reciter>(CHOSEN_KEY);
    if (saved?.server) {
      return saved;
    }
    const old = OLD_IDS[localStorage.getItem('reciterId')];
    return POPULAR_RECITERS.find(r => r.id === old) || POPULAR_RECITERS[0];
  }

  private read<T>(key: string): T | null {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch (e) {
      return null;
    }
  }
}
