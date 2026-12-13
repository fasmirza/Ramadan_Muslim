import { Injectable } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Platform } from '@ionic/angular';
import { filter } from 'rxjs/operators';
import { LangService } from './lang.service';

const SEEN_KEY = 'tourSeen';

/** What a tooltip points at (a CSS selector) and its text (an i18n key). */
interface Step {
  target: string;
  text: string;
}

/** What each tooltip points at, in order, and its text (assets/i18n). */
const STEPS: Step[] = [
  { target: 'app-home .gauge', text: 'tour.prayer' },
  { target: 'app-home .prow .tick:not(.disabled), app-home .prow .tick', text: 'tour.tick' },
  { target: 'app-home .chips .chip', text: 'tour.location' },
  { target: 'app-home .sheet-actions button', text: 'tour.azan' },
  { target: 'ion-tab-button[tab="features"]', text: 'tour.features' },
  { target: 'ion-tab-button[tab="settings"]', text: 'tour.others' },
];

/**
 * The other pages' tours, shown the first time each page is opened. `page` is the page's tag;
 * targets are looked up inside the visible copy of it, and steps whose target isn't on screen
 * are left out.
 */
const PAGE_TOURS: { id: string; route: RegExp; page: string; steps: Step[] }[] = [
  { id: 'quran', route: /^\/tabs\/quran(\?|$)/, page: 'app-quran', steps: [
    { target: '.actions button:nth-child(1)', text: 'tour.quran.audio' },
    { target: '.actions button:nth-child(2)', text: 'tour.quran.translation' },
    { target: '.actions button:nth-child(3)', text: 'tour.quran.search' },
    { target: '.pills', text: 'tour.quran.pills' },
    { target: '.seg', text: 'tour.quran.seg' },
  ] },
  { id: 'features', route: /^\/tabs\/features/, page: 'app-features', steps: [
    { target: '.track', text: 'tour.features.track' },
    { target: 'section.app-card:nth-of-type(2) .grid', text: 'tour.features.knowledge' },
    { target: 'section.app-card:nth-of-type(3) .grid', text: 'tour.features.tools' },
  ] },
  { id: 'duas', route: /^\/tabs\/duas/, page: 'app-duas', steps: [
    { target: '.search-bar', text: 'tour.duas.search' },
    { target: '.grid', text: 'tour.duas.categories' },
  ] },
  { id: 'quran-audio', route: /quran-audio/, page: 'app-quran-audio', steps: [
    { target: '.reciter', text: 'tour.audio.reciter' },
    { target: '.search', text: 'tour.audio.search' },
    { target: '.srow', text: 'tour.audio.play' },
  ] },
  { id: 'prayer', route: /^\/tabs\/prayer/, page: 'app-prayer', steps: [
    { target: '.title-row ion-icon[name="options-outline"]', text: 'tour.prayer.settings' },
    { target: '.day-nav', text: 'tour.prayer.days' },
  ] },
  { id: 'ramadan', route: /^\/tabs\/ramadan/, page: 'app-ramadan', steps: [
    { target: '.ring', text: 'tour.ramadan.countdown' },
    { target: '.table', text: 'tour.ramadan.table' },
  ] },
  { id: 'settings', route: /^\/tabs\/settings/, page: 'app-settings', steps: [
    { target: 'ion-accordion', text: 'tour.settings.groups' },
  ] },
  { id: 'tasbih', route: /^\/tasbah/, page: 'app-tasbah', steps: [
    { target: '.dial', text: 'tour.tasbih.tap' },
    { target: '.chips', text: 'tour.tasbih.chips' },
    { target: '.chip.add', text: 'tour.tasbih.new' },
    { target: '.actions button', text: 'tour.tasbih.past' },
  ] },
  { id: 'after-prayer', route: /^\/after-prayer/, page: 'app-after-prayer', steps: [
    { target: '.prayer-tabs', text: 'tour.after.tabs' },
    { target: '.deed .check', text: 'tour.after.tick' },
  ] },
  { id: 'hadiths', route: /^\/hadiths/, page: 'app-hadiths', steps: [
    { target: '.langs', text: 'tour.hadiths.lang' },
    { target: '.book', text: 'tour.hadiths.book' },
  ] },
];

/**
 * Tooltips that point out the main parts of a page, shown once per page: Home at first launch,
 * every other page the first time it is opened.
 */
@Injectable({ providedIn: 'root' })
export class TourService {
  private running: Promise<void> | null = null;
  /** Page tours wait until the start-up tour and permission screen are over. */
  private pageToursOn = false;

  constructor(private lang: LangService, private platform: Platform, private router: Router) {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe((e: NavigationEnd) => {
      if (this.pageToursOn) {
        this.pageTour(e.urlAfterRedirects);
      }
    });
  }

  /** Called once start-up is done; also shows the tour of the page already open. */
  enablePageTours() {
    this.pageToursOn = true;
    this.pageTour(this.router.url);
  }

  private async pageTour(url: string) {
    const tour = PAGE_TOURS.find(t => t.route.test(url));
    if (!tour || localStorage.getItem(`${SEEN_KEY}:${tour.id}`) || this.running) {
      return;
    }
    this.running = (async () => {
      const page = await this.visiblePage(tour.page);
      // Left before it appeared, or something else is on top: try again on the next visit.
      if (!page || this.router.url !== url) {
        return;
      }
      const steps = tour.steps.map(s => ({ ...s, target: `${tour.page}:not(.ion-page-hidden) ${s.target}` }));
      if (!steps.some(s => document.querySelector(s.target))) {
        return;
      }
      localStorage.setItem(`${SEEN_KEY}:${tour.id}`, '1');
      await this.show(steps);
    })().catch(() => {}).then(() => { this.running = null; });
  }

  /**
   * A tour for something shown inside a page rather than a page of its own (e.g. a dua list
   * opened from a category): shown once, as soon as its first target is on screen.
   */
  showOnce(id: string, page: string, steps: Step[]) {
    if (localStorage.getItem(`${SEEN_KEY}:${id}`) || this.running) {
      return;
    }
    const scoped = steps.map(s => ({ ...s, target: `${page}:not(.ion-page-hidden) ${s.target}` }));
    this.running = (async () => {
      for (let i = 0; i < 25 && !document.querySelector(scoped[0].target); i++) {
        await wait(200);
      }
      await wait(400);
      const overlay = document.querySelector('ion-alert, ion-modal, ion-action-sheet, ion-popover, ion-loading, .tour');
      if (!document.querySelector(scoped[0].target) || overlay) {
        return;
      }
      localStorage.setItem(`${SEEN_KEY}:${id}`, '1');
      await this.show(scoped);
    })().catch(() => {}).then(() => { this.running = null; });
  }

  private async visiblePage(tag: string): Promise<Element | null> {
    for (let i = 0; i < 40; i++) {
      await wait(200);
      const page = document.querySelector(`${tag}:not(.ion-page-hidden):not(.ion-page-invisible)`);
      const overlay = document.querySelector('ion-alert, ion-modal, ion-action-sheet, ion-popover, ion-loading');
      if (page && !overlay && page.getBoundingClientRect().width > 0 && page.textContent.trim()) {
        // Let the page transition settle before measuring.
        await wait(600);
        return page;
      }
    }
    return null;
  }

  /** Resolves when the tour is finished, skipped or not needed. */
  startOnce(): Promise<void> {
    if (localStorage.getItem(SEEN_KEY)) {
      return Promise.resolve();
    }
    this.running = this.running || this.run().catch(() => {}).then(() => { this.running = null; });
    return this.running;
  }

  private async run() {
    await (window as any).appSplash?.done;
    await this.lang.ready();
    // The app can open on another page (e.g. from a notification): then try again next launch.
    if (!await this.homeVisible()) {
      return;
    }
    await this.show();
    localStorage.setItem(SEEN_KEY, '1');
  }

  private async homeVisible(): Promise<boolean> {
    for (let i = 0; i < 40; i++) {
      await wait(200);
      const page = document.querySelector('app-home');
      if (page?.querySelector('.prow') && !page.matches('.ion-page-hidden, .ion-page-invisible')
        && page.getBoundingClientRect().width > 0) {
        // Let the page transition settle before measuring.
        await wait(500);
        return true;
      }
    }
    return false;
  }

  private show(all: Step[] = STEPS): Promise<void> {
    const steps = all.filter(s => document.querySelector(s.target));
    const root = document.createElement('div');
    root.className = 'tour';
    root.innerHTML = `<div class="tour-spot"></div>
      <div class="tour-tip" role="dialog" aria-live="polite"><i class="tour-arrow"></i><p></p>
        <div class="tour-foot"><button class="tour-skip"></button>
          <span class="tour-dots">${steps.map(() => '<i></i>').join('')}</span>
          <button class="tour-next"></button></div></div>`;
    const get = (sel: string) => root.querySelector(sel) as HTMLElement;
    const spot = get('.tour-spot');
    const tip = get('.tour-tip');
    get('.tour-skip').textContent = this.lang.t('SKIP');
    document.body.appendChild(root);

    return new Promise(resolve => {
      let i = -1;
      const place = () => {
        const el = document.querySelector(steps[i].target);
        if (!el) {
          return;
        }
        const r = el.getBoundingClientRect();
        const pad = 8;
        // The box stays a few pixels inside the screen, so its border is never cut off.
        const x1 = Math.max(r.left - pad, 4);
        const y1 = Math.max(r.top - pad, 4);
        const x2 = Math.min(r.right + pad, window.innerWidth - 4);
        const y2 = Math.min(r.bottom + pad, window.innerHeight - 4);
        Object.assign(spot.style, { left: `${x1}px`, top: `${y1}px`, width: `${x2 - x1}px`, height: `${y2 - y1}px` });
        const centre = r.left + r.width / 2;
        const left = clamp(centre - tip.offsetWidth / 2, 16, window.innerWidth - tip.offsetWidth - 16);
        const below = r.bottom + pad + 16 + tip.offsetHeight < window.innerHeight - 16;
        tip.style.left = `${left}px`;
        tip.style.top = `${below ? r.bottom + pad + 16 : r.top - pad - 16 - tip.offsetHeight}px`;
        tip.classList.toggle('above', !below);
        get('.tour-arrow').style.left = `${clamp(centre - left, 24, tip.offsetWidth - 24)}px`;
      };
      const finish = () => {
        back.unsubscribe();
        window.removeEventListener('resize', place);
        root.remove();
        resolve();
      };
      const next = () => {
        if (++i >= steps.length) {
          finish();
          return;
        }
        const last = i === steps.length - 1;
        get('.tour-tip p').textContent = this.lang.t(steps[i].text);
        get('.tour-next').textContent = this.lang.t(last ? 'Done' : 'Next');
        get('.tour-skip').style.visibility = last ? 'hidden' : '';
        root.querySelectorAll('.tour-dots i').forEach((d, n) => d.classList.toggle('on', n === i));
        const el = document.querySelector(steps[i].target);
        const r = el?.getBoundingClientRect();
        if (el && !el.matches('ion-tab-button') && r && (r.top < 60 || r.bottom > window.innerHeight - 90)) {
          el.scrollIntoView({ block: 'center' });
        }
        place();
        // Restart the pop-in animation.
        tip.classList.remove('pop');
        void tip.offsetWidth;
        tip.classList.add('pop');
      };
      const back = this.platform.backButton.subscribeWithPriority(10000, finish);
      get('.tour-next').addEventListener('click', next);
      get('.tour-skip').addEventListener('click', finish);
      window.addEventListener('resize', place);
      next();
    });
  }
}

const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
