import { duaMeaning, duaPronunciation } from '../services/datas/dua-texts';
import { RUQYAH_DUA_TEXTS, UMRAH_DUA_TEXTS } from '../services/datas/dua-texts-more';
import { RUQYAH_TEXTS } from '../services/datas/ruqyah-texts';
import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { Browser } from '@capacitor/browser';
import { AmalService, Deed, DEEDS } from '../services/amal.service';
import { DisplayService, HOME_CARDS, HomeCard } from '../services/display.service';
import { LangService } from '../services/lang.service';
import { NotificationService } from '../services/notification.service';
import { PRAYER_KEYS, PrayerTimesService } from '../services/prayer-times.service';
import { ARTICLES, RUQYAH_DUAS, Text, UMRAH } from './content';

function load<T>(key: string, fallback: T): T {
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(key) || '{}') };
  } catch (e) {
    return fallback;
  }
}

/** Asks before throwing away what the user entered. */
async function confirmReset(alerts: AlertController, lang: LangService): Promise<boolean> {
  const alert = await alerts.create({
    header: lang.t('Start over?'),
    buttons: [{ text: lang.t('Cancel'), role: 'cancel' }, { text: lang.t('Start over'), role: 'ok' }],
  });
  await alert.present();
  return (await alert.onDidDismiss()).role === 'ok';
}

const tx = (lang: LangService, t: Text) => (lang.bn ? t.bn : t.en);

// ---------- Today's deeds ----------
@Component({
  selector: 'app-amal',
  styleUrls: ['./extras.scss'],
  template: `
<app-bar heading="Today's deeds" back="/tabs/home"></app-bar>
<ion-content class="app-page">
  <section class="app-card progress">
    <b class="big">{{ lang.num(amal.countDone()) }}/{{ lang.num(amal.total) }}</b>
    <div class="bar"><div [style.width.%]="amal.countDone() / amal.total * 100"></div></div>
    <p class="app-muted">{{ 'The most beloved deed to Allah is the most regular, even if it is small.' | translate }} — {{ 'Bukhari' | translate }} {{ lang.num(6464) }}</p>
  </section>
  <section class="app-card" *ngFor="let g of groups">
    <h2 class="app-section-title">{{ g.title | translate }}</h2>
    <button class="check" *ngFor="let d of g.deeds" [class.on]="amal.isDone(d.key)" [disabled]="future(d.key)" (click)="amal.toggle(d.key)">
      <ion-icon [name]="d.icon"></ion-icon><span>{{ d.label | translate }}</span>
      <i><ion-icon *ngIf="amal.isDone(d.key)" name="checkmark"></ion-icon></i>
    </button>
  </section>
  <div class="end"></div>
</ion-content>`,
})
export class AmalPage {
  groups: { title: string; deeds: Deed[] }[] = [];

  constructor(public amal: AmalService, public lang: LangService, private prayer: PrayerTimesService) {
    const prayers = PRAYER_KEYS.map(key => ({ key, label: this.prayer.prayerName(key), icon: 'time-outline' }));
    this.groups = [{ title: "Today's salah", deeds: prayers }, ...DEEDS];
  }

  /** A prayer whose time hasn't come can't be ticked. */
  future(key: string): boolean {
    const time = (this.prayer.timesFor() as any)[key];
    return time instanceof Date && time > new Date();
  }
}

// ---------- Missed prayers and fasts ----------
@Component({
  selector: 'app-qaza',
  styleUrls: ['./extras.scss'],
  template: `
<app-bar heading="Qaza tracker"></app-bar>
<ion-content class="app-page">
  <section class="app-card">
    <p class="app-muted">{{ 'qaza.note' | translate }}</p>
    <div class="counter" *ngFor="let r of rows">
      <span>{{ r.label | translate }}</span>
      <button (click)="add(r.key, -1)" [disabled]="!counts[r.key]" aria-label="-"><ion-icon name="remove"></ion-icon></button>
      <input type="number" inputmode="numeric" min="0" [value]="counts[r.key] || 0" (change)="set(r.key, $any($event.target).value)">
      <button (click)="add(r.key, 1)" aria-label="+"><ion-icon name="add"></ion-icon></button>
    </div>
  </section>
</ion-content>`,
})
export class QazaPage {
  readonly rows = [
    ...PRAYER_KEYS.map(key => ({ key: key as string, label: this.prayer.prayerName(key, new Date(2024, 0, 1)) })),
    { key: 'witr', label: 'Witr' },
    { key: 'fast', label: 'Fasts' },
  ];
  counts = load<Record<string, number>>('qaza', {});

  constructor(private prayer: PrayerTimesService) {}

  add(key: string, n: number) {
    this.set(key, (this.counts[key] || 0) + n);
  }

  set(key: string, value: any) {
    this.counts = { ...this.counts, [key]: Math.max(0, Math.floor(Number(value)) || 0) };
    localStorage.setItem('qaza', JSON.stringify(this.counts));
  }
}

// ---------- Zakat ----------
/** Nisab in silver: 200 dirhams. */
const NISAB_SILVER_GRAMS = 612.36;

@Component({
  selector: 'app-zakat',
  styleUrls: ['./extras.scss'],
  template: `
<app-bar heading="Zakat"></app-bar>
<ion-content class="app-page">
  <section class="app-card">
    <label class="field" *ngFor="let f of fields">
      <span>{{ f.label | translate }}</span>
      <input type="number" inputmode="decimal" min="0" placeholder="0" [(ngModel)]="values[f.key]" (ngModelChange)="save()">
    </label>
  </section>
  <section class="app-card result">
    <div><span>{{ 'Net wealth' | translate }}</span><b>{{ money(net) }}</b></div>
    <div><span>{{ 'Nisab (silver)' | translate }}</span><b>{{ nisab ? money(nisab) : '—' }}</b></div>
    <div class="due"><span>{{ 'Zakat due' | translate }} ({{ lang.num('2.5') }}%)</span><b>{{ nisab ? money(due) : '—' }}</b></div>
    <p class="app-muted" *ngIf="!nisab">{{ 'zakat.need_price' | translate }}</p>
    <p class="app-muted" *ngIf="nisab && net < nisab">{{ 'zakat.below' | translate }}</p>
  </section>
  <p class="app-muted note">{{ 'zakat.note' | translate }}</p>
</ion-content>`,
})
export class ZakatPage {
  readonly fields = [
    { key: 'cash', label: 'Cash and bank savings' },
    { key: 'gold', label: 'Value of gold' },
    { key: 'silver', label: 'Value of silver' },
    { key: 'goods', label: 'Business goods and investments' },
    { key: 'owed', label: 'Money owed to you' },
    { key: 'debts', label: 'Debts you must pay now' },
    { key: 'price', label: 'Price of silver per gram' },
  ];
  values = load<Record<string, number>>('zakat', {});

  constructor(public lang: LangService) {}

  get net(): number {
    const v = (k: string) => Math.max(0, Number(this.values[k]) || 0);
    return Math.max(0, v('cash') + v('gold') + v('silver') + v('goods') + v('owed') - v('debts'));
  }

  get nisab(): number {
    return Math.max(0, Number(this.values.price) || 0) * NISAB_SILVER_GRAMS;
  }

  get due(): number {
    return this.net >= this.nisab ? this.net * 0.025 : 0;
  }

  money(n: number): string {
    return n.toLocaleString(this.lang.locale, { maximumFractionDigits: 2 });
  }

  save() {
    localStorage.setItem('zakat', JSON.stringify(this.values));
  }
}

// ---------- Umrah ----------
@Component({
  selector: 'app-umrah',
  styleUrls: ['./extras.scss'],
  template: `
<app-bar heading="Umrah guide"></app-bar>
<ion-content class="app-page">
  <section class="app-card article" *ngFor="let s of steps; let i = index">
    <button class="check" [class.on]="done[i]" (click)="toggle(i)">
      <b class="step">{{ lang.num(i + 1) }}</b><span><b>{{ tx(s.title) }}</b></span><i><ion-icon *ngIf="done[i]" name="checkmark"></ion-icon></i>
    </button>
    <p class="reading">{{ tx(s.body) }}</p>
    <ng-container *ngIf="s.arabic">
      <p class="arabic" dir="rtl">{{ s.arabic }}</p>
      <p class="pron" *ngIf="pron(i)">{{ pron(i) }}</p>
      <p class="reading" *ngIf="meaning(i)">{{ meaning(i) }}</p>
    </ng-container>
    <div class="rounds" *ngIf="i === 2 || i === 4">
      <button *ngFor="let n of seven" [class.on]="(rounds[i] || 0) >= n" (click)="round(i, n)">{{ lang.num(n) }}</button>
    </div>
  </section>
  <button class="plain" (click)="reset()">{{ 'Start over' | translate }}</button>
</ion-content>`,
})
export class UmrahPage {
  readonly steps = UMRAH;
  /** Step number → its phrase's index in UMRAH_DUA_TEXTS (only some steps have one). */
  private readonly phrase = UMRAH.map((s, i) => UMRAH.slice(0, i + 1).filter(x => x.arabic).length - 1);

  pron(step: number): string {
    return duaPronunciation(UMRAH_DUA_TEXTS[this.phrase[step]], this.lang.code);
  }

  meaning(step: number): string {
    return duaMeaning(UMRAH_DUA_TEXTS[this.phrase[step]], this.lang.code);
  }
  readonly seven = [1, 2, 3, 4, 5, 6, 7];
  private state = load<{ done: Record<number, boolean>; rounds: Record<number, number> }>('umrah', { done: {}, rounds: {} });

  constructor(public lang: LangService, private alerts: AlertController) {}

  get done() { return this.state.done; }
  get rounds() { return this.state.rounds; }

  tx(t: Text) { return tx(this.lang, t); }

  toggle(i: number) {
    this.done[i] = !this.done[i];
    this.save();
  }

  /** Tapping the last round counted takes it back. */
  round(i: number, n: number) {
    this.rounds[i] = this.rounds[i] === n ? n - 1 : n;
    this.save();
  }

  async reset() {
    if (await confirmReset(this.alerts, this.lang)) {
      this.state = { done: {}, rounds: {} };
      this.save();
    }
  }

  private save() {
    localStorage.setItem('umrah', JSON.stringify(this.state));
  }
}

// ---------- Articles ----------
@Component({
  selector: 'app-articles',
  styleUrls: ['./extras.scss'],
  template: `
<app-bar [heading]="category.title"></app-bar>
<ion-content class="app-page">
  <section class="app-card article" *ngFor="let a of category.items; let i = index" (click)="open = open === i ? -1 : i">
    <div class="head"><b>{{ tx(a.title) }}</b><ion-icon [name]="open === i ? 'chevron-up' : 'chevron-down'"></ion-icon></div>
    <ng-container *ngIf="open === i">
      <p class="reading">{{ tx(a.body) }}</p>
      <p class="app-muted small" *ngIf="a.source">{{ tx(a.source) }}</p>
    </ng-container>
  </section>
  <p class="app-muted note" *ngIf="scholar">{{ 'art.note' | translate }}</p>
  <div class="end"></div>
</ion-content>`,
})
export class ArticlesPage {
  category: typeof ARTICLES[string];
  open = 0;
  scholar: boolean;

  constructor(route: ActivatedRoute, private lang: LangService) {
    const key = route.snapshot.paramMap.get('category');
    this.category = ARTICLES[key] || ARTICLES.selected;
    this.scholar = key === 'masail' || key === 'mistakes';
  }

  tx(t: Text) { return tx(this.lang, t); }
}

// ---------- Ruqyah ----------
const RUQYAH_PARTS = [
  { title: { en: 'Surah al-Fatihah', bn: 'সূরা ফাতিহা' }, from: '1:' },
  { title: { en: 'Ayatul Kursi', bn: 'আয়াতুল কুরসি' }, from: '2:255' },
  { title: { en: 'Last two verses of al-Baqarah', bn: 'সূরা বাকারার শেষ দুই আয়াত' }, from: '2:28' },
  { title: { en: 'Surah al-Ikhlas', bn: 'সূরা ইখলাস' }, from: '112:' },
  { title: { en: 'Surah al-Falaq', bn: 'সূরা ফালাক' }, from: '113:' },
  { title: { en: 'Surah an-Nas', bn: 'সূরা নাস' }, from: '114:' },
];

@Component({
  selector: 'app-ruqyah',
  styleUrls: ['./extras.scss'],
  template: `
<app-bar heading="Ruqyah"></app-bar>
<ion-content class="app-page">
  <p class="app-muted note">{{ 'ruqyah.note' | translate }}</p>
  <section class="app-card article" *ngFor="let p of parts; let i = index">
    <div class="head"><b>{{ partTitle(i) }}</b></div>
    <p class="arabic" dir="rtl">{{ p.arabic }}</p>
    <p class="pron" *ngIf="partPron(i)">{{ partPron(i) }}</p>
    <p class="reading" *ngIf="partMeaning(i, p.meaning)">{{ partMeaning(i, p.meaning) }}</p>
  </section>
  <section class="app-card article" *ngFor="let d of duas; let i = index">
    <p class="arabic" dir="rtl">{{ d.arabic }}</p>
    <p class="pron" *ngIf="pron(i)">{{ pron(i) }}</p>
    <p class="reading">{{ meaning(i) || tx(d.meaning) }}</p>
    <p class="app-muted small">{{ tx(d.source) }}</p>
  </section>
  <div class="end"></div>
</ion-content>`,
})
export class RuqyahPage {
  readonly duas = RUQYAH_DUAS;

  partTitle(i: number): string {
    return RUQYAH_TEXTS[i].title[this.lang.code] || RUQYAH_TEXTS[i].title.en;
  }

  partPron(i: number): string {
    return duaPronunciation(RUQYAH_TEXTS[i], this.lang.code);
  }

  /** English and Bangla come from ruqyah.json (`fromFile`); the other languages from RUQYAH_TEXTS. */
  partMeaning(i: number, fromFile: string): string {
    const code = this.lang.code;
    if (code === 'ar') {
      return '';
    }
    return code === 'en' || code === 'bn' ? fromFile : RUQYAH_TEXTS[i].meaning?.[code] || fromFile;
  }

  pron(i: number): string {
    return duaPronunciation(RUQYAH_DUA_TEXTS[i], this.lang.code);
  }

  meaning(i: number): string {
    return duaMeaning(RUQYAH_DUA_TEXTS[i], this.lang.code);
  }
  parts: { title: Text; arabic: string; meaning: string }[] = [];

  constructor(private lang: LangService) {
    fetch('assets/data/ruqyah.json').then(r => r.json()).then((verses: Record<string, any>) => {
      const bn = this.lang.bn;
      this.parts = RUQYAH_PARTS.map(p => {
        const keys = Object.keys(verses).filter(k => k.startsWith(p.from));
        return {
          title: p.title,
          arabic: keys.map(k => verses[k].ar).join(' ۝ '),
          meaning: keys.map(k => verses[k][bn ? 'bn' : 'en']).join(' '),
        };
      });
    });
  }

  tx(t: Text) { return tx(this.lang, t); }
}

// ---------- Lectures ----------
@Component({
  selector: 'app-lectures',
  styleUrls: ['./extras.scss'],
  template: `
<app-bar heading="Islamic lectures"></app-bar>
<ion-content class="app-page">
  <section class="app-card">
    <p class="app-muted">{{ 'lectures.note' | translate }}</p>
    <button class="check" *ngFor="let t of topics" (click)="watch(t)">
      <ion-icon name="play-circle"></ion-icon><span>{{ t | translate }}</span><ion-icon name="open-outline"></ion-icon>
    </button>
  </section>
</ion-content>`,
})
export class LecturesPage {
  readonly topics = ['Quran', 'Hadiths', 'Salat', 'Ramadan', 'Family & health', 'Zakat', 'Umrah guide'];

  constructor(private lang: LangService) {}

  watch(topic: string) {
    const query = `${this.lang.t('Islamic lectures')} ${this.lang.t(topic)}`;
    Browser.open({ url: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}` });
  }
}

// ---------- Reminders ----------
@Component({
  selector: 'app-reminders',
  styleUrls: ['./extras.scss'],
  template: `
<app-bar heading="Reminders"></app-bar>
<ion-content class="app-page">
  <section class="app-card">
    <ng-container *ngFor="let r of repeating">
      <div class="switch"><ion-icon [name]="r.icon"></ion-icon>
        <div><b>{{ r.label | translate }}</b><p>{{ 'rem.hours' | translate: { n: lang.num(s[r.key].every), from: lang.num(9), to: lang.num(21) } }}</p></div>
        <ion-toggle [checked]="s[r.key].enabled" (ionChange)="s[r.key].enabled = $any($event).detail.checked; save()"></ion-toggle>
      </div>
      <div class="rounds" *ngIf="s[r.key].enabled">
        <button *ngFor="let n of [1, 2, 3, 4, 6]" [class.on]="s[r.key].every === n" (click)="s[r.key].every = n; save()">{{ lang.num(n) }}</button>
      </div>
    </ng-container>
    <div class="switch"><ion-icon name="notifications"></ion-icon>
      <div><b>{{ 'Daily notification' | translate }}</b><p>{{ 'notif.daily_body' | translate }}</p></div>
      <ion-toggle [checked]="s.daily.enabled" (ionChange)="s.daily.enabled = $any($event).detail.checked; save()"></ion-toggle>
    </div>
    <label class="field" *ngIf="s.daily.enabled"><span>{{ 'Time' | translate }}</span><input type="time" [value]="s.daily.time" (change)="setTime($any($event.target).value)"></label>
    <div class="switch"><ion-icon name="book"></ion-icon>
      <div><b>{{ 'Daily reminder' | translate }}</b><p>{{ 'rem.post_note' | translate }}</p></div>
      <ion-toggle [checked]="s.post.enabled" (ionChange)="s.post.enabled = $any($event).detail.checked; save()"></ion-toggle>
    </div>
    <label class="field" *ngIf="s.post.enabled"><span>{{ 'Time' | translate }}</span><input type="time" [value]="s.post.time" (change)="setPostTime($any($event.target).value)"></label>
    <div class="switch"><ion-icon name="moon"></ion-icon>
      <div><b>{{ 'Nafl fasting reminders' | translate }}</b><p>{{ 'rem.fasting_note' | translate }}</p></div>
      <ion-toggle [checked]="s.fasting.enabled" (ionChange)="s.fasting.enabled = $any($event).detail.checked; save()"></ion-toggle>
    </div>
    <div class="switch"><ion-icon name="shield-checkmark"></ion-icon>
      <div><b>{{ 'Protection on moon nights' | translate }}</b><p>{{ 'rem.protect_note' | translate }}</p></div>
      <ion-toggle [checked]="s.protection.enabled" (ionChange)="s.protection.enabled = $any($event).detail.checked; save()"></ion-toggle>
    </div>
    <div class="switch"><ion-icon name="phone-portrait"></ion-icon>
      <div><b>{{ 'Vibrating notification' | translate }}</b><p>{{ 'rem.vibrate_note' | translate }}</p></div>
      <ion-toggle [checked]="s.vibrate" (ionChange)="s.vibrate = $any($event).detail.checked; save()"></ion-toggle>
    </div>
  </section>
  <section class="app-card" *ngIf="!allowed"><p>{{ 'Notifications are off' | translate }}</p><button class="wide" (click)="allow()">{{ 'perm.allow' | translate }}</button></section>
</ion-content>`,
})
export class RemindersPage {
  readonly repeating: { key: 'durood' | 'istighfar'; label: string; icon: string }[] = [
    { key: 'durood', label: 'Durood reminder', icon: 'heart' },
    { key: 'istighfar', label: 'Istighfar reminder', icon: 'refresh-circle' },
  ];
  s = this.notifications.settings;
  allowed = true;

  constructor(private notifications: NotificationService, public lang: LangService) {}

  async ionViewWillEnter() {
    this.s = this.notifications.settings;
    this.allowed = await this.notifications.hasPermission();
  }

  async allow() {
    this.allowed = await this.notifications.requestPermission();
    this.notifications.reschedule();
  }

  setTime(time: string) {
    if (time) {
      this.s.daily.time = time;
      this.save();
    }
  }

  setPostTime(time: string) {
    if (time) {
      this.s.post.time = time;
      this.save();
    }
  }

  save() {
    // Only this page's part: Settings keeps a copy of the rest.
    const { durood, istighfar, daily, vibrate, post, fasting } = this.s;
    this.notifications.saveSettings({ ...this.notifications.settings, durood, istighfar, daily, vibrate, post, fasting });
  }
}

// ---------- Order of Home cards ----------
@Component({
  selector: 'app-home-order',
  styleUrls: ['./extras.scss'],
  template: `
<app-bar heading="Order of home cards" back="/tabs/settings"></app-bar>
<ion-content class="app-page">
  <ion-list lines="full">
    <ion-reorder-group [disabled]="false" (ionItemReorder)="move($any($event))">
      <ion-item *ngFor="let c of cards; trackBy: key"><ion-label>{{ c.label | translate }}</ion-label><ion-reorder slot="end"></ion-reorder></ion-item>
    </ion-reorder-group>
  </ion-list>
  <button class="plain" (click)="automatic()">{{ 'Automatic' | translate }}</button>
</ion-content>`,
})
export class HomeOrderPage {
  cards = this.sorted();

  constructor(private display: DisplayService) {}

  key(_: number, c: { key: HomeCard }) {
    return c.key;
  }

  move(ev: any) {
    this.cards = ev.detail.complete([...this.cards]);
    this.display.update({ homeOrder: this.cards.map(c => c.key) });
  }

  automatic() {
    this.display.update({ homeOrder: HOME_CARDS.map(c => c.key) });
    this.cards = this.sorted();
  }

  private sorted() {
    const order = this.display.settings.homeOrder;
    return [...HOME_CARDS].sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
  }
}
