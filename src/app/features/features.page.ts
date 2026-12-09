import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { LangService } from '../services/lang.service';
import { PRAYER_KEYS } from '../services/prayer-times.service';
import { TrackerService } from '../services/tracker.service';

interface Tile {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-features',
  templateUrl: './features.page.html',
  styleUrls: ['./features.page.scss'],
})
export class FeaturesPage {
  doneCount = 0;
  total = PRAYER_KEYS.length;

  readonly knowledge: Tile[] = [
    { label: 'Quran', icon: 'book', route: '/tabs/quran' },
    { label: 'Names of Allah', icon: 'sparkles', route: '/allah' },
    { label: 'Hadiths', icon: 'library', route: '/hadiths' },
    { label: 'Duas', icon: 'hand-left', route: '/tabs/duas' },
    { label: 'Translation', icon: 'language', route: '/quran-translation' },
    { label: 'Juzz', icon: 'albums', route: '/juz' },
  ];

  readonly tools: Tile[] = [
    { label: 'Prayer Time', icon: 'time', route: '/tabs/prayer' },
    { label: 'Ramadan', icon: 'moon', route: '/tabs/ramadan' },
    { label: 'Qibla', icon: 'compass', route: '/qibla' },
    { label: 'Tasbih', icon: 'radio-button-on', route: '/tasbah' },
    { label: 'Mosques', icon: 'business', route: '/mosque' },
    { label: 'Hijrah', icon: 'calendar', route: '/hijra' },
    { label: 'Quran Audio', icon: 'headset', route: '/quran-audio' },
    { label: 'Settings', icon: 'settings', route: '/tabs/settings' },
  ];

  constructor(private router: Router, private tracker: TrackerService, public lang: LangService) {}

  ionViewWillEnter() {
    this.doneCount = this.tracker.countDone();
  }

  get percent(): number {
    return Math.round((this.doneCount / this.total) * 100);
  }

  go(route: string) {
    this.router.navigate([route]);
  }
}
