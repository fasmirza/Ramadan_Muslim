import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Share } from '@capacitor/share';
import { AlertController } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { DisplayService, HOME_CARDS, HomeCard } from '../services/display.service';
import { InboxItem, InboxService } from '../services/inbox.service';
import { LangService } from '../services/lang.service';
import { ReaderService, ReadPart } from '../services/reader.service';
import { Companion, SahabaService } from '../services/sahaba.service';
import { DEFAULT_SHORTCUTS, Shortcut, shortcut, SHORTCUTS } from '../services/shortcuts';

// ---------- Lives of the Sahaba ----------
@Component({
  selector: 'app-sahaba',
  styleUrls: ['./extras.scss', './more-pages.scss'],
  template: `
<app-bar heading="Lives of the Sahaba"></app-bar>
<ion-content class="app-page">
  <section class="app-card sahaba-intro">
    <p>{{ 'sahaba.intro' | translate }}</p>
    <div class="progress"><span>{{ 'sahaba.read_count' | translate: { n: lang.num(readCount), total: lang.num(companions.length) } }}</span>
      <div class="bar"><div [style.width.%]="companions.length ? readCount / companions.length * 100 : 0"></div></div></div>
  </section>

  <section class="app-card today" *ngIf="today" (click)="open(today.companion)" [style.--c]="meta(today.companion.id)?.color">
    <div class="tag"><ion-icon name="sparkles"></ion-icon> {{ 'Companion of the day' | translate }}</div>
    <h2>{{ today.companion.name }}</h2>
    <p class="hook">“{{ today.hook }}”</p>
    <button class="read">{{ 'sahaba.read_story' | translate }} <ion-icon name="arrow-forward"></ion-icon></button>
  </section>

  <section class="app-card">
    <button class="person" *ngFor="let c of companions" (click)="open(c)">
      <span class="avatar" [style.background]="meta(c.id)?.color">{{ initial(c) }}</span>
      <div><b>{{ c.name }}</b><p>{{ c.title }}</p></div>
      <ion-icon [name]="read(c) ? 'checkmark-circle' : 'chevron-forward'" [class.done]="read(c)"></ion-icon>
    </button>
  </section>
  <div class="end"></div>
</ion-content>`,
})
export class SahabaListPage {
  companions: Companion[] = [];
  today: { companion: Companion; hook: string } | null = null;
  readCount = 0;

  constructor(private sahaba: SahabaService, public lang: LangService, private router: Router) {}

  async ionViewWillEnter() {
    this.companions = await this.sahaba.list(this.lang.code);
    this.today = await this.sahaba.ofDay(this.lang.code);
    this.readCount = this.sahaba.countRead();
  }

  meta(id: string) {
    return this.sahaba.meta(id);
  }

  read(c: Companion) {
    return this.sahaba.isRead(c.id);
  }

  initial(c: Companion) {
    // The given name, not "Abu" / "Ibn": "Bilal" → B, "Abu Bakr" → A is fine too.
    return [...c.name.trim()][0];
  }

  open(c: Companion) {
    this.router.navigate(['/sahaba', c.id]);
  }
}

// ---------- One companion's life ----------
@Component({
  selector: 'app-sahabi',
  styleUrls: ['./extras.scss', './more-pages.scss'],
  template: `
<ion-content class="app-page">
  <section class="sahabi-hero" *ngIf="c" [style.background]="color">
    <div class="title-row"><span class="hero-back"><app-back></app-back></span><span class="flex"></span>
      <button class="share" (click)="share()"><ion-icon name="share-social"></ion-icon></button></div>
    <div class="ar" dir="rtl">{{ ar }}</div>
    <h1>{{ c.name }}</h1>
    <p>{{ c.title }} <span class="ra">· رضي الله عنه{{ c.id === 'khadijah' ? 'ا' : '' }}</span></p>
    <button class="listen" [class.on]="reading" (click)="toggleListen()">
      <ion-icon [name]="reading ? 'stop' : 'headset'"></ion-icon>
      <span>{{ (reading ? 'Stop' : 'sahaba.listen') | translate }}</span>
      <span class="bars" *ngIf="reading" aria-hidden="true"><i></i><i></i><i></i></span>
    </button>
  </section>
  <ng-container *ngIf="c">
    <section class="app-card facts" id="part-facts" [class.speaking]="now === 'facts'">
      <div class="app-card-title"><ion-icon name="bulb"></ion-icon> {{ 'Did you know?' | translate }}</div>
      <p *ngFor="let h of c.hooks">{{ h }}</p>
    </section>
    <section class="app-card" id="part-life" [class.speaking]="now === 'life'">
      <div class="app-card-title"><ion-icon name="book"></ion-icon> {{ 'Life' | translate }}</div>
      <p class="reading">{{ c.story }}</p>
    </section>
    <section class="app-card" id="part-struggle" [class.speaking]="now === 'struggle'">
      <div class="app-card-title"><ion-icon name="flame"></ion-icon> {{ 'Struggles and sacrifice' | translate }}</div>
      <p class="reading">{{ c.struggle }}</p>
    </section>
    <section class="app-card lesson" id="part-lesson" [class.speaking]="now === 'lesson'">
      <div class="app-card-title"><ion-icon name="heart"></ion-icon> {{ 'Lesson for us' | translate }}</div>
      <p class="reading">{{ c.lesson }}</p>
    </section>
    <div class="next-row">
      <button class="wide" (click)="next()">{{ (wasRead ? 'sahaba.next' : 'sahaba.done_next') | translate }} <ion-icon name="arrow-forward"></ion-icon></button>
    </div>
  </ng-container>
  <div class="end"></div>
</ion-content>`,
})
export class SahabiPage {
  c?: Companion;
  ar = '';
  color = '';
  wasRead = false;
  /** Section being read aloud, for the highlight. */
  now: string | null = null;
  private list: Companion[] = [];
  private sub?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private sahaba: SahabaService,
    private lang: LangService,
    private reader: ReaderService,
    private alerts: AlertController,
  ) {}

  get reading(): boolean {
    return this.now !== null;
  }

  ionViewDidEnter() {
    this.sub = this.reader.current$.subscribe(id => {
      this.now = id;
      if (id && id !== 'intro') {
        document.getElementById('part-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  ionViewWillLeave() {
    this.sub?.unsubscribe();
    this.reader.stop();
  }

  async toggleListen() {
    if (this.reading) {
      await this.reader.stop();
      return;
    }
    const locale = this.lang.locale;
    if (await this.reader.hasVoice(locale)) {
      this.reader.read(this.parts(this.c, this.lang.code), locale);
      return;
    }
    // No voice for this language on the phone: offer to install one, or English.
    const english = this.lang.code === 'en' ? null : (await this.sahaba.list('en')).find(x => x.id === this.c.id);
    const buttons: any[] = [{ text: this.lang.t('Cancel'), role: 'cancel' }];
    buttons.unshift({ text: this.lang.t('Install voice'), handler: () => this.reader.installVoice() });
    if (english) {
      buttons.unshift({ text: this.lang.t('Listen in English'), handler: () => this.reader.read(this.parts(english, 'en'), 'en-GB') });
    }
    const alert = await this.alerts.create({ cssClass: 'app-choice', header: this.lang.t('sahaba.listen'), message: this.lang.t('tts.no_voice'), buttons });
    await alert.present();
  }

  /** The page's text in reading order; ﷺ is spoken as words. */
  private parts(c: Companion, code: string): ReadPart[] {
    const t = (k: string) => (code === this.lang.code ? this.lang.t(k) : k);
    const pbuh = code === this.lang.code ? this.lang.t('tts.pbuh') : 'peace be upon him';
    const say = (x: string) => x.replace(/\s*ﷺ/g, ', ' + pbuh + ',').replace(/["“”«»„]/g, '');
    return [
      { id: 'intro', text: say(`${c.name}. ${c.title}.`) },
      { id: 'facts', text: say(`${t('Did you know?')} ${c.hooks.join(' ')}`) },
      { id: 'life', text: say(`${t('Life')}. ${c.story}`) },
      { id: 'struggle', text: say(`${t('Struggles and sacrifice')}. ${c.struggle}`) },
      { id: 'lesson', text: say(`${t('Lesson for us')}. ${c.lesson}`) },
    ];
  }

  async ionViewWillEnter() {
    const id = this.route.snapshot.paramMap.get('id');
    this.list = await this.sahaba.list(this.lang.code);
    this.c = this.list.find(x => x.id === id) || this.list[0];
    const meta = this.sahaba.meta(this.c.id);
    this.ar = meta?.ar || '';
    this.color = meta?.color || 'var(--ion-color-primary)';
    this.wasRead = this.sahaba.isRead(this.c.id);
  }

  /** Marks this one read and opens the next unread companion. */
  next() {
    this.sahaba.markRead(this.c.id);
    const i = this.list.indexOf(this.c);
    const after = [...this.list.slice(i + 1), ...this.list.slice(0, i)];
    const target = after.find(x => !this.sahaba.isRead(x.id)) || after[0];
    this.reader.stop();
    this.router.navigate(['/sahaba', target.id], { replaceUrl: true }).then(() => this.ionViewWillEnter());
  }

  async share() {
    await Share.share({ text: `${this.c.name} — ${this.c.title}\n\n${this.c.hooks.join('\n\n')}\n\n${this.c.story}` });
  }
}

// ---------- Notifications inbox ----------
const KIND_ICONS: Record<string, string> = { hadith: 'book', post: 'notifications', protect: 'shield-checkmark', sahaba: 'people' };

@Component({
  selector: 'app-inbox',
  styleUrls: ['./extras.scss', './more-pages.scss'],
  template: `
<ion-header class="ion-no-border"><ion-toolbar class="app-titlebar">
  <ion-buttons slot="start"><app-back></app-back></ion-buttons>
  <ion-title>{{ 'Notifications' | translate }}</ion-title>
  <ion-buttons slot="end"><ion-button (click)="go('/reminders')" [attr.aria-label]="'Reminders' | translate"><ion-icon slot="icon-only" name="settings-outline"></ion-icon></ion-button></ion-buttons>
</ion-toolbar></ion-header>
<ion-content class="app-page">
  <p class="note app-muted" *ngIf="!items.length">{{ 'inbox.empty' | translate }}</p>
  <section class="app-card note-card" *ngFor="let n of items" [class.new]="n.at > seen" (click)="open[n.key] = !open[n.key]">
    <div class="head"><span class="kind"><ion-icon [name]="icon(n)"></ion-icon></span>
      <div><b>{{ n.title }}</b><small>{{ when(n) }}</small></div></div>
    <p [class.clamp]="!open[n.key]">{{ n.body }}</p>
    <button class="go" *ngIf="n.route && n.route !== '/inbox'" (click)="$event.stopPropagation(); go(n.route)">{{ 'Open' | translate }} <ion-icon name="arrow-forward"></ion-icon></button>
  </section>
  <div class="end"></div>
</ion-content>`,
})
export class InboxPage {
  items: InboxItem[] = [];
  open: Record<string, boolean> = {};
  /** Items newer than this are marked new while the page is open. */
  seen = 0;

  constructor(private inbox: InboxService, private router: Router, private lang: LangService) {}

  ionViewWillEnter() {
    this.seen = Number(localStorage.getItem('inboxSeen') || 0);
    this.items = this.inbox.items();
    this.inbox.markSeen();
  }

  icon(n: InboxItem) {
    return KIND_ICONS[n.kind] || 'notifications';
  }

  when(n: InboxItem): string {
    return new Intl.DateTimeFormat(this.lang.locale, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(n.at);
  }

  go(route: string) {
    this.router.navigateByUrl(route);
  }
}

// ---------- Customize Home ----------
@Component({
  selector: 'app-customize-home',
  styleUrls: ['./extras.scss', './more-pages.scss'],
  template: `
<app-bar heading="Customize Home" back="/tabs/home"></app-bar>
<ion-content class="app-page customize">
  <h3 class="group">{{ 'Shortcuts on Home' | translate }}</h3>
  <p class="hint">{{ 'custom.shortcuts_hint' | translate }}</p>
  <ion-list lines="none" class="app-card list">
    <ion-reorder-group [disabled]="false" (ionItemReorder)="moveShortcut($any($event))">
      <ion-item *ngFor="let s of active; trackBy: key">
        <button slot="start" class="minus" (click)="remove(s)" [attr.aria-label]="'Remove' | translate"><ion-icon name="remove"></ion-icon></button>
        <span class="tile-icon" [style.background]="s.color"><ion-icon [name]="s.icon" [src]="s.glyph ? 'assets/glyphs/' + s.glyph + '.svg' : undefined"></ion-icon></span>
        <ion-label>{{ s.label | translate }}</ion-label>
        <ion-reorder slot="end"></ion-reorder>
      </ion-item>
    </ion-reorder-group>
    <p class="hint" *ngIf="!active.length">{{ 'custom.none' | translate }}</p>
  </ion-list>

  <h3 class="group">{{ 'More shortcuts' | translate }}</h3>
  <section class="app-card more-grid">
    <button *ngFor="let s of available" (click)="add(s)">
      <span class="tile-icon" [style.background]="s.color"><ion-icon [name]="s.icon" [src]="s.glyph ? 'assets/glyphs/' + s.glyph + '.svg' : undefined"></ion-icon><i><ion-icon name="add"></ion-icon></i></span>
      <span class="label">{{ s.label | translate }}</span>
    </button>
  </section>

  <h3 class="group">{{ 'Cards on Home' | translate }}</h3>
  <p class="hint">{{ 'custom.cards_hint' | translate }}</p>
  <ion-list lines="none" class="app-card list">
    <ion-reorder-group [disabled]="false" (ionItemReorder)="moveCard($any($event))">
      <ion-item *ngFor="let c of cards; trackBy: key">
        <ion-toggle slot="start" [checked]="!hidden(c.key)" (ionChange)="toggleCard(c.key, $any($event).detail.checked)"></ion-toggle>
        <ion-icon [name]="c.icon" class="card-icon"></ion-icon>
        <ion-label [class.off]="hidden(c.key)">{{ c.label | translate }}</ion-label>
        <ion-reorder slot="end"></ion-reorder>
      </ion-item>
    </ion-reorder-group>
  </ion-list>
  <button class="plain" (click)="reset()">{{ 'Reset to default' | translate }}</button>
  <div class="end"></div>
</ion-content>`,
})
export class CustomizeHomePage {
  active: Shortcut[] = [];
  available: Shortcut[] = [];
  cards = [...HOME_CARDS];

  constructor(private display: DisplayService) {
    this.load();
  }

  key(_: number, x: { key: string }) {
    return x.key;
  }

  hidden(card: HomeCard) {
    return this.display.settings.homeHidden.includes(card);
  }

  remove(s: Shortcut) {
    this.saveShortcuts(this.active.filter(x => x !== s).map(x => x.key));
  }

  add(s: Shortcut) {
    this.saveShortcuts([...this.active.map(x => x.key), s.key]);
  }

  moveShortcut(ev: any) {
    this.active = ev.detail.complete([...this.active]);
    this.saveShortcuts(this.active.map(x => x.key));
  }

  moveCard(ev: any) {
    this.cards = ev.detail.complete([...this.cards]);
    this.display.update({ homeOrder: this.cards.map(c => c.key) });
  }

  toggleCard(card: HomeCard, on: boolean) {
    const hidden = this.display.settings.homeHidden.filter(k => k !== card);
    this.display.update({ homeHidden: on ? hidden : [...hidden, card] });
  }

  reset() {
    this.display.update({ homeOrder: HOME_CARDS.map(c => c.key), homeHidden: [], homeShortcuts: DEFAULT_SHORTCUTS });
    this.load();
  }

  private saveShortcuts(keys: string[]) {
    this.display.update({ homeShortcuts: keys });
    this.load();
  }

  private load() {
    const s = this.display.settings;
    this.active = s.homeShortcuts.map(shortcut).filter(Boolean);
    this.available = SHORTCUTS.filter(x => !s.homeShortcuts.includes(x.key));
    this.cards = [...HOME_CARDS].sort((a, b) => s.homeOrder.indexOf(a.key) - s.homeOrder.indexOf(b.key));
  }
}

export const MORE_PAGES = [SahabaListPage, SahabiPage, InboxPage, CustomizeHomePage];
