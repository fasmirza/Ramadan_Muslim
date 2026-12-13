import { Component, ElementRef, ViewChild } from '@angular/core';
import { Browser } from '@capacitor/browser';
import { Geolocation } from '@capacitor/geolocation';
import * as L from 'leaflet';
import { LangService } from '../services/lang.service';
import { PrayerTimesService } from '../services/prayer-times.service';

export interface Mosque {
  id: string;
  name: string;
  lat: number;
  lng: number;
  /** Metres from the user. */
  distance: number;
  address: string;
}

/** Public Overpass servers (OpenStreetMap data, free, no key), asked together: the first answer wins. */
const OVERPASS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];
const TIMEOUT_MS = 20000;
/** Fallback when every Overpass server fails: OpenStreetMap's own search (max 50 results, 1 request a second). */
const NOMINATIM = 'https://nominatim.openstreetmap.org/search';
const MOSQUE_WORDS = /mosque|masjid|masjed|mescit|camii|moschee|mosquée|mezquita|mesquita|мечеть|清真寺|msikiti|মসজিদ|मस्जिद|مسجد|جامع/i;
/** The last search, shown at once on the next visit while a new one runs. */
const CACHE_KEY = 'mosquesCache';
/** Search radii in metres: a wider circle is tried when the first finds too few mosques. */
const RADII = [2500, 8000, 25000];
const ENOUGH = 5;

/** Nearby mosques from OpenStreetMap, on a map and in a list sorted by distance. */
@Component({
  selector: 'app-mosque',
  templateUrl: './mosque.page.html',
  styleUrls: ['./mosque.page.scss'],
})
export class MosquePage {
  @ViewChild('map', { static: true }) mapEl: ElementRef<HTMLElement>;
  mosques: Mosque[] = [];
  loading = false;
  failed = false;
  /** Where the search was done from: GPS, else the saved prayer-time location. */
  fromGps = false;
  selected: string | null = null;
  radius = 0;

  /** Overpass failed during this search: go straight to Nominatim for the wider radii. */
  private overpassDown = false;
  private map: L.Map;
  private layer: L.LayerGroup;
  private markers = new Map<string, L.Marker>();
  private here: { lat: number; lng: number };

  constructor(public lang: LangService, private prayer: PrayerTimesService) {}

  ionViewDidEnter() {
    if (!this.map) {
      const { lat, lng } = this.prayer.location;
      this.map = L.map(this.mapEl.nativeElement, { zoomControl: false }).setView([lat, lng], 14);
      L.control.zoom({ position: 'bottomright' }).addTo(this.map);
      this.map.attributionControl.setPrefix(false);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(this.map);
      this.layer = L.layerGroup().addTo(this.map);
      this.search();
    } else {
      this.map.invalidateSize();
    }
  }

  ngOnDestroy() {
    this.map?.remove();
  }

  async search(event?: any) {
    this.loading = true;
    this.failed = false;
    try {
      this.here = await this.position();
      const cached = this.cached();
      if (cached) {
        this.mosques = cached;
        this.draw();
        this.loading = false;
      }
      this.overpassDown = false;
      let found: Mosque[] = [];
      for (const r of RADII) {
        this.radius = r;
        found = await this.fetchMosques(this.here.lat, this.here.lng, r);
        if (found.length >= ENOUGH) {
          break;
        }
      }
      this.mosques = found;
      this.draw();
      localStorage.setItem(CACHE_KEY, JSON.stringify({ lat: this.here.lat, lng: this.here.lng, mosques: this.mosques }));
    } catch (e) {
      this.failed = !this.mosques.length;
    }
    this.loading = false;
    event?.target?.complete();
  }

  /** GPS if it answers in time, else the location prayer times use. */
  private async position(): Promise<{ lat: number; lng: number }> {
    try {
      const perm = await Geolocation.checkPermissions();
      if (perm.location !== 'granted' && perm.coarseLocation !== 'granted') {
        await Geolocation.requestPermissions({ permissions: ['location', 'coarseLocation'] });
      }
      const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
      this.fromGps = true;
      return { lat: pos.coords.latitude, lng: pos.coords.longitude };
    } catch (e) {
      this.fromGps = false;
      const { lat, lng } = this.prayer.location;
      return { lat, lng };
    }
  }

  /** The last results, if they were found within 1 km of here (distances recomputed). */
  private cached(): Mosque[] | null {
    try {
      const c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (c && distance(c.lat, c.lng, this.here.lat, this.here.lng) < 1000 && c.mosques?.length) {
        return (c.mosques as Mosque[])
          .map(m => ({ ...m, distance: distance(this.here.lat, this.here.lng, m.lat, m.lng) }))
          .sort((a, b) => a.distance - b.distance);
      }
    } catch (e) {}
    return null;
  }

  private async fetchMosques(lat: number, lng: number, radius: number): Promise<Mosque[]> {
    if (!this.overpassDown) {
      try {
        return await this.fromOverpass(lat, lng, radius);
      } catch (e) {
        this.overpassDown = true;
      }
    }
    return this.fromNominatim(lat, lng, radius);
  }

  private async fromNominatim(lat: number, lng: number, radius: number): Promise<Mosque[]> {
    const dLat = radius / 111320;
    const dLng = dLat / Math.max(Math.cos(lat * Math.PI / 180), 0.1);
    const params = new URLSearchParams({
      format: 'jsonv2', q: '[amenity=place_of_worship]', limit: '50', bounded: '1', extratags: '1', namedetails: '1',
      viewbox: `${lng - dLng},${lat + dLat},${lng + dLng},${lat - dLat}`,
    });
    const res = await fetch(`${NOMINATIM}?${params}`);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const rows: any[] = await res.json();
    const elements = rows
      .filter(r => {
        const religion = r.extratags?.religion;
        return religion === 'muslim' || (!religion && MOSQUE_WORDS.test(r.name || ''));
      })
      .map(r => ({
        type: r.osm_type, id: r.osm_id, lat: +r.lat, lon: +r.lon,
        tags: { ...(r.namedetails || {}), name: r.name || r.namedetails?.name || '' },
      }));
    return this.toMosques(elements, lat, lng).filter(m => m.distance <= radius * 1.45);
  }

  private async fromOverpass(lat: number, lng: number, radius: number): Promise<Mosque[]> {
    const around = `(around:${radius},${lat},${lng})`;
    const query = `[out:json][timeout:25];(nwr["amenity"="place_of_worship"]["religion"="muslim"]${around};nwr["building"="mosque"]${around};);out center 150;`;
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
    const ask = async (url: string) => {
      const res = await fetch(url, {
        method: 'POST',
        body: 'data=' + encodeURIComponent(query),
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        signal: abort.signal,
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const json = await res.json();
      if (!Array.isArray(json.elements)) {
        throw new Error('bad answer');
      }
      return json.elements as any[];
    };
    try {
      const elements = await firstSuccess(OVERPASS.map(ask));
      return this.toMosques(elements, lat, lng);
    } finally {
      clearTimeout(timer);
      abort.abort();
    }
  }

  private toMosques(elements: any[], lat: number, lng: number): Mosque[] {
    const seen = new Set<string>();
    const list: Mosque[] = [];
    for (const el of elements) {
      const p = el.center || el;
      if (p.lat == null || seen.has(`${el.type}${el.id}`)) {
        continue;
      }
      seen.add(`${el.type}${el.id}`);
      const t = el.tags || {};
      const name = t[`name:${this.lang.code}`] || t.name || t['name:en'] || '';
      const address = [t['addr:housenumber'], t['addr:street'], t['addr:suburb'] || t['addr:city']].filter(Boolean).join(', ');
      list.push({ id: `${el.type}${el.id}`, name, lat: p.lat, lng: p.lon, address, distance: distance(lat, lng, p.lat, p.lon) });
    }
    return list.sort((a, b) => a.distance - b.distance);
  }

  private draw() {
    this.layer.clearLayers();
    this.markers.clear();
    const you = L.divIcon({ className: 'you-pin', html: '<span></span>', iconSize: [20, 20], iconAnchor: [10, 10] });
    L.marker([this.here.lat, this.here.lng], { icon: you, zIndexOffset: 1000 }).addTo(this.layer);
    const icon = L.divIcon({ className: 'mosque-pin', html: '<ion-icon name="moon"></ion-icon>', iconSize: [34, 34], iconAnchor: [17, 32] });
    for (const m of this.mosques) {
      const marker = L.marker([m.lat, m.lng], { icon }).addTo(this.layer);
      marker.bindPopup(`<b>${escapeHtml(this.label(m))}</b><br>${this.dist(m)}`);
      marker.on('click', () => this.selected = m.id);
      this.markers.set(m.id, marker);
    }
    const points = [[this.here.lat, this.here.lng], ...this.mosques.slice(0, 10).map(m => [m.lat, m.lng])] as L.LatLngTuple[];
    if (points.length > 1) {
      this.map.fitBounds(L.latLngBounds(points), { padding: [30, 30], maxZoom: 16 });
    } else {
      this.map.setView([this.here.lat, this.here.lng], 14);
    }
  }

  label(m: Mosque): string {
    return m.name || this.lang.t('Mosque');
  }

  dist(m: Mosque): string {
    return m.distance < 1000
      ? `${this.lang.num(Math.round(m.distance))} ${this.lang.t('m')}`
      : `${this.lang.num((m.distance / 1000).toFixed(1))} ${this.lang.t('km')}`;
  }

  show(m: Mosque) {
    this.selected = m.id;
    this.map.setView([m.lat, m.lng], 17);
    this.markers.get(m.id)?.openPopup();
    this.mapEl.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  directions(m: Mosque, ev: Event) {
    ev.stopPropagation();
    Browser.open({ url: `https://www.google.com/maps/dir/?api=1&destination=${m.lat},${m.lng}&travelmode=walking` });
  }
}

/** Resolves with the first promise to succeed; rejects only when all fail. */
function firstSuccess<T>(promises: Promise<T>[]): Promise<T> {
  return new Promise((resolve, reject) => {
    let failed = 0;
    promises.forEach(p => p.then(resolve, e => {
      if (++failed === promises.length) {
        reject(e);
      }
    }));
  });
}

function distance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const rad = Math.PI / 180;
  const a = Math.sin((lat2 - lat1) * rad / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin((lng2 - lng1) * rad / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
