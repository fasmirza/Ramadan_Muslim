import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { isPlatform } from '@ionic/angular';
import { AdMob, AdOptions } from '@capacitor-community/admob';
import { environment } from 'src/environments/environment';
import { LangService } from '../services/lang.service';
import { RecitationService } from '../services/recitation.service';
import { SURAH_MEANINGS } from '../services/datas/surah-meanings';
import { SURAHS, SurahInfo } from '../services/datas/surahs';

@Component({
  selector: 'app-quran-audio',
  templateUrl: './quran-audio.page.html',
  styleUrls: ['./quran-audio.page.scss'],
})
export class QuranAudioPage implements OnInit {
  term = '';
  /** Where the seek bar is while a finger is on it; null otherwise. */
  dragging: number | null = null;

  constructor(
    private router: Router,
    public lang: LangService,
    public recitation: RecitationService,
  ) {}

  ngOnInit() {
    this.recitation.loadReciters();
  }

  ionViewDidEnter() {
    setTimeout(() => this.showInterstitial(), 4000);
  }

  get surahs(): SurahInfo[] {
    const t = this.term.trim().toLowerCase();
    if (!t) {
      return SURAHS;
    }
    return SURAHS.filter(s =>
      String(s.n) === t || `${s.name} ${s.en} ${s.bn} ${s.ar} ${this.meaning(s)}`.toLowerCase().includes(t));
  }

  get current(): SurahInfo | null {
    return this.recitation.surah === null ? null : SURAHS[this.recitation.surah - 1];
  }

  meaning(s: SurahInfo): string {
    return this.lang.bn ? s.bn : SURAH_MEANINGS[this.lang.code]?.[s.n - 1] || s.en;
  }

  tap(s: SurahInfo) {
    if (s.n === this.recitation.surah) {
      this.recitation.toggle();
    } else {
      this.recitation.play(s.n);
    }
  }

  icon(s: SurahInfo): string {
    return s.n === this.recitation.surah && (this.recitation.playing || this.recitation.loading) ? 'pause' : 'play';
  }

  drag(event: Event) {
    this.dragging = Number((event.target as HTMLInputElement).value);
  }

  drop() {
    if (this.dragging !== null) {
      this.recitation.seek(this.dragging);
      this.dragging = null;
    }
  }

  time(seconds: number): string {
    const s = Math.floor(seconds);
    const pad = (n: number) => String(n).padStart(2, '0');
    const hours = Math.floor(s / 3600);
    return this.lang.num(`${hours ? hours + ':' : ''}${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`);
  }

  chooseReciter() {
    this.router.navigate(['/reciters']);
  }

  private async showInterstitial() {
    const options: AdOptions = { adId: isPlatform('ios') ? 'ios-ad-id' : `${environment.api.bannerAdId}` };
    await AdMob.prepareInterstitial(options);
    await AdMob.showInterstitial();
  }
}
