import { Injectable } from '@angular/core';
import { Platform } from '@ionic/angular';
import { LangService } from './lang.service';

const SEEN_KEY = 'tourSeen';

/** What each tooltip points at, in order, and its text (assets/i18n). */
const STEPS = [
  { target: 'app-home .gauge', text: 'tour.prayer' },
  { target: 'app-home .prow .tick:not(.disabled), app-home .prow .tick', text: 'tour.tick' },
  { target: 'app-home .chips .chip', text: 'tour.location' },
  { target: 'app-home .sheet-actions button', text: 'tour.azan' },
  { target: 'ion-tab-button[tab="features"]', text: 'tour.features' },
  { target: 'ion-tab-button[tab="settings"]', text: 'tour.others' },
];

/** First-launch tour: tooltips that point out the main parts of the Home page, shown once. */
@Injectable({ providedIn: 'root' })
export class TourService {
  private running: Promise<void> | null = null;

  constructor(private lang: LangService, private platform: Platform) {}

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

  private show(): Promise<void> {
    const steps = STEPS.filter(s => document.querySelector(s.target));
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
