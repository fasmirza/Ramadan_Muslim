import { Component, ElementRef, ViewChild } from '@angular/core';
import { NavController, ToastController } from '@ionic/angular';
import * as L from 'leaflet';
import { Geolocation } from '@capacitor/geolocation';
import { LangService } from '../services/lang.service';
import { NotificationService } from '../services/notification.service';
import { PrayerTimesService, SavedLocation } from '../services/prayer-times.service';

interface City {
  name: string;
  country: string;
  code: string;
  lat: number;
  lng: number;
  /** What the search box is compared with. */
  search: string;
}

const MAX_RESULTS = 40;
const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
let cities: City[] | null = null;

/** Choose where prayer times are for: GPS, a city from the built-in list, or a tap on the map. */
@Component({ selector: 'app-location', templateUrl: './location.page.html', styleUrls: ['./extras.scss'] })
export class LocationPage {
  @ViewChild('map') mapEl: ElementRef<HTMLElement>;
  /** Chosen on this page but not saved yet. */
  pick: SavedLocation | null = null;
  searching = false;
  term = '';
  results: City[] = [];
  locating = false;
  /** Location permission already given: the button then updates the location instead of asking. */
  allowed = false;

  private map: L.Map;
  private marker: L.Marker;

  constructor(
    public prayer: PrayerTimesService,
    public lang: LangService,
    private notifications: NotificationService,
    private nav: NavController,
    private toast: ToastController,
  ) {}

  get shown(): SavedLocation {
    return this.pick || this.prayer.location;
  }

  ionViewWillEnter() {
    this.checkAllowed();
  }

  private async checkAllowed() {
    try {
      const p = await Geolocation.checkPermissions();
      this.allowed = p.location === 'granted' || p.coarseLocation === 'granted';
    } catch (e) {
      this.allowed = false;
    }
  }

  ionViewDidEnter() {
    const { lat, lng } = this.shown;
    this.map = L.map(this.mapEl.nativeElement, { zoomControl: false }).setView([lat, lng], 12);
    L.control.zoom({ position: 'bottomright' }).addTo(this.map);
    this.map.attributionControl.setPrefix(false);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(this.map);
    const icon = L.divIcon({ className: 'map-pin', html: '<ion-icon name="location"></ion-icon>', iconSize: [40, 40], iconAnchor: [20, 38] });
    this.marker = L.marker([lat, lng], { icon, draggable: true }).addTo(this.map);
    this.marker.on('dragend', () => this.pickPoint(this.marker.getLatLng()));
    this.map.on('click', (e: L.LeafletMouseEvent) => this.pickPoint(e.latlng));
  }

  ionViewWillLeave() {
    this.map?.remove();
  }

  async useGps() {
    this.locating = true;
    const found = await this.prayer.refreshLocation(true, true);
    this.locating = false;
    await this.checkAllowed();
    if (!found) {
      const t = await this.toast.create({ message: this.lang.t('perm.location_failed'), duration: 4000 });
      t.present();
      return;
    }
    this.pick = null;
    this.showOnMap();
  }

  async openSearch() {
    this.searching = true;
    if (!cities) {
      const rows: [string, string, number, number, string?][] = await (await fetch('assets/data/cities.json')).json();
      let region: any;
      try {
        region = new (Intl as any).DisplayNames([this.lang.locale, 'en'], { type: 'region' });
      } catch (e) {}
      const countries: Record<string, string> = {};
      cities = rows.map(([name, code, lat, lng, bn]) => {
        const country = (countries[code] = countries[code] || (region ? region.of(code) : code));
        return {
          name: bn && this.lang.bn ? bn : name, country, code, lat, lng,
          search: [plain(name), bn || '', plain(country)].join(' '),
        };
      });
    }
    this.search('');
  }

  search(term: string) {
    this.term = term;
    const words = plain(term).split(/\s+/).filter(Boolean);
    const found = (cities || []).filter(c => words.every(w => c.search.includes(w)));
    // Names that start with what was typed first; the list itself is in order of population.
    const first = found.filter(c => words.length && c.search.startsWith(words[0]));
    this.results = [...first, ...found.filter(c => !first.includes(c))].slice(0, MAX_RESULTS);
  }

  choose(c: City) {
    this.pick = { lat: c.lat, lng: c.lng, name: `${c.name}, ${c.country}`, country: c.code, manual: true };
    this.searching = false;
    this.showOnMap();
  }

  async save() {
    if (this.pick) {
      this.prayer.setLocation(this.pick);
    }
    this.notifications.reschedule();
    this.nav.back();
  }

  private async pickPoint(p: L.LatLng) {
    const at = p.wrap();
    const pick: SavedLocation = { lat: at.lat, lng: at.lng, name: `${at.lat.toFixed(2)}, ${at.lng.toFixed(2)}`, manual: true };
    this.pick = pick;
    this.marker.setLatLng(at);
    const place = await this.prayer.placeAt(pick);
    if (place && this.pick === pick) {
      this.pick = { ...pick, ...place };
    }
  }

  private showOnMap() {
    const { lat, lng } = this.shown;
    this.marker.setLatLng([lat, lng]);
    this.map.setView([lat, lng], 12);
  }
}
