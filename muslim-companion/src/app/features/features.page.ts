import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { LangService } from '../services/lang.service';
import { AmalService } from '../services/amal.service';

interface Tile {
  label: string;
  icon?: string;
  /** A picture of our own in assets/glyphs, for things Ionicons has no picture of. */
  glyph?: string;
  route: string;
}

@Component({
  selector: 'app-features',
  templateUrl: './features.page.html',
  styleUrls: ['./features.page.scss'],
})
export class FeaturesPage {
  doneCount = 0;
  total = this.amal.total;

  readonly knowledge: Tile[] = [
    { label: 'Quran', glyph: 'quran', route: '/tabs/quran' },
    { label: 'Names of Allah', icon: 'sparkles', route: '/allah' },
    { label: 'Hadiths', icon: 'library', route: '/hadiths' },
    { label: 'Duas', glyph: 'dua', route: '/tabs/duas' },
    { label: 'Lives of the Sahaba', glyph: 'companions', route: '/sahaba' },
    { label: 'Quran Translation', icon: 'language', route: '/quran-translation' },
    { label: 'Juzz', icon: 'albums', route: '/juz' },
    { label: 'Ruqyah', icon: 'medkit', route: '/ruqyah' },
    { label: 'Selected articles', icon: 'document-text', route: '/articles/selected' },
  ];

  readonly tools: Tile[] = [
    { label: 'Prayer Time', icon: 'time', route: '/tabs/prayer' },
    { label: 'Ramadan', icon: 'moon', route: '/tabs/ramadan' },
    { label: 'Qibla', glyph: 'kaaba', route: '/qibla' },
    { label: 'Tasbih', glyph: 'tasbih', route: '/tasbah' },
    { label: 'Mosques', glyph: 'mosque', route: '/mosque' },
    { label: 'Qaza tracker', icon: 'checkbox', route: '/qaza' },
    { label: 'Zakat', icon: 'wallet', route: '/zakat' },
    { label: 'Umrah guide', icon: 'cube', route: '/umrah' },
    { label: 'Islamic lectures', icon: 'play-circle', route: '/lectures' },
    { label: 'Hijrah', icon: 'calendar', route: '/hijra' },
    { label: 'Quran Audio', icon: 'headset', route: '/quran-audio' },
    { label: 'Notifications', icon: 'notifications', route: '/inbox' },
    { label: 'Customize Home', icon: 'apps', route: '/customize-home' },
    { label: 'Settings', icon: 'settings', route: '/tabs/settings' },
  ];

  readonly reminders: Tile[] = [
    { label: 'Durood reminder', icon: 'heart', route: '/reminders' },
    { label: 'Istighfar reminder', icon: 'refresh-circle', route: '/reminders' },
    { label: 'Daily notification', icon: 'notifications', route: '/reminders' },
    { label: 'Vibrating notification', icon: 'phone-portrait', route: '/reminders' },
  ];

  readonly blog: Tile[] = [
    { label: 'Lessons from the Quran', icon: 'book', route: '/articles/quran' },
    { label: 'Ramadan diet', icon: 'restaurant', route: '/articles/diet' },
    { label: 'Articles', icon: 'newspaper', route: '/articles/selected' },
    { label: 'After prayer', icon: 'sparkles', route: '/after-prayer' },
    { label: 'Sunnah deeds', icon: 'leaf', route: '/articles/sunnah' },
    { label: 'Questions and answers', icon: 'help-circle', route: '/articles/masail' },
    { label: 'Common mistakes', icon: 'alert-circle', route: '/articles/mistakes' },
  ];

  constructor(private router: Router, private amal: AmalService, public lang: LangService) {}

  ionViewWillEnter() {
    this.doneCount = this.amal.countDone();
  }

  get percent(): number {
    return Math.round((this.doneCount / this.total) * 100);
  }

  go(route: string) {
    this.router.navigate([route]);
  }
}
