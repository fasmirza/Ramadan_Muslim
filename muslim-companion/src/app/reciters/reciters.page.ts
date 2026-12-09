import { Component, OnInit } from '@angular/core';
import { NavController } from '@ionic/angular';
import { POPULAR_RECITERS } from '../services/datas/popular-reciters';
import { RecitationService, Reciter } from '../services/recitation.service';

/** Photos bundled with the app, by reciter id. */
const PHOTOS: Record<number, string> = {
  4: 'assets/qari_shatri.jpg',
  30: 'assets/qari_ghamidi.jpg',
  31: 'assets/qari_saud_shuraim.jpg',
  53: 'assets/qari_basit.jpg',
  54: 'assets/qari_sudais.jpg',
  123: 'assets/qari_mishary.jpg',
};

@Component({
  selector: 'app-reciters',
  templateUrl: './reciters.page.html',
  styleUrls: ['./reciters.page.scss'],
})
export class RecitersPage implements OnInit {
  term = '';

  constructor(
    private nav: NavController,
    public recitation: RecitationService,
  ) {}

  ngOnInit() {
    this.recitation.loadReciters();
  }

  /** Popular ones first, then everyone else by name; one flat list while searching. */
  get groups(): { title: string; list: Reciter[] }[] {
    const all = this.recitation.reciters;
    const t = this.term.trim().toLowerCase();
    if (t) {
      return [{ title: '', list: all.filter(r => r.name.toLowerCase().includes(t)) }];
    }
    const popular = POPULAR_RECITERS.map(p => all.find(r => r.id === p.id) || p);
    const ids = new Set(popular.map(r => r.id));
    const others = all.filter(r => !ids.has(r.id));
    return [
      { title: 'Popular reciters', list: popular },
      ...(others.length ? [{ title: 'More reciters', list: others }] : []),
    ];
  }

  photo(r: Reciter): string | undefined {
    return PHOTOS[r.id];
  }

  trackId(_: number, r: Reciter) {
    return r.id;
  }

  trackTitle(_: number, group: { title: string }) {
    return group.title;
  }

  choose(r: Reciter) {
    this.recitation.choose(r);
    this.nav.back();
  }
}
