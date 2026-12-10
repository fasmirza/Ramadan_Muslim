import { PluginListenerHandle, registerPlugin, WebPlugin } from '@capacitor/core';

export interface PlaybackState {
  surah: number;
  playing: boolean;
  loading: boolean;
  /** Seconds. */
  position: number;
  /** Seconds; 0 until known. */
  duration: number;
}

export interface PlayOptions {
  /** First surah to play (1-based); the following ones come after it. */
  surah: number;
  /** Folder holding 001.mp3, 002.mp3… */
  server: string;
  /** Surah names in order and the reciter, for the notification. */
  titles: string[];
  artist: string;
}

export interface RecitationPlayer {
  play(options: PlayOptions): Promise<void>;
  pause(): Promise<void>;
  resume(): Promise<void>;
  seek(options: { position: number }): Promise<void>;
  stop(): Promise<void>;
  /** Sends a "state" event if something was already loaded. */
  sync(): Promise<void>;
  addListener(event: 'state', listener: (state: PlaybackState) => void): Promise<PluginListenerHandle>;
  addListener(event: 'failed', listener: () => void): Promise<PluginListenerHandle>;
}

/** Browser version, for development; on Android, RecitationPlugin.java plays through a media service. */
class RecitationPlayerWeb extends WebPlugin implements RecitationPlayer {
  private audio = new Audio();
  private options: PlayOptions | null = null;

  constructor() {
    super();
    for (const event of ['playing', 'pause', 'waiting', 'durationchange', 'timeupdate']) {
      this.audio.addEventListener(event, () => this.announce(event === 'waiting'));
    }
    this.audio.addEventListener('ended', () => {
      if (this.options && this.options.surah < this.options.titles.length) {
        this.play({ ...this.options, surah: this.options.surah + 1 });
      }
    });
    this.audio.addEventListener('error', () => {
      if (this.options) {
        this.notifyListeners('failed', {});
      }
    });
  }

  async play(options: PlayOptions) {
    this.options = options;
    this.audio.src = `${options.server}${String(options.surah).padStart(3, '0')}.mp3`;
    this.start();
  }

  async pause() {
    this.audio.pause();
  }

  async resume() {
    if (this.audio.error) {
      this.audio.load();
    }
    this.start();
  }

  async seek(options: { position: number }) {
    this.audio.currentTime = options.position;
  }

  async stop() {
    this.options = null;
    this.audio.pause();
    this.audio.removeAttribute('src');
    this.audio.load();
  }

  async sync() {}

  private start() {
    // Rejects when interrupted by a pause or another surah, which is fine; real failures also
    // raise the "error" event.
    this.audio.play().catch(() => {});
  }

  private announce(loading: boolean) {
    if (!this.options) {
      return;
    }
    const state: PlaybackState = {
      surah: this.options.surah,
      playing: !this.audio.paused,
      loading,
      position: this.audio.currentTime,
      duration: isFinite(this.audio.duration) ? this.audio.duration : 0,
    };
    this.notifyListeners('state', state);
  }
}

export const recitationPlayer = registerPlugin<RecitationPlayer>('Recitation', {
  web: () => new RecitationPlayerWeb(),
});
