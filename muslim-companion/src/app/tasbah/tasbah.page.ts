import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ActionSheetController, AlertController } from '@ionic/angular';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { LangService } from '../services/lang.service';
import { Dhikr, TasbihService } from '../services/tasbih.service';
import { duaMeaning, duaPronunciation } from '../services/datas/dua-texts';

/** One expanding circle where the finger touched. */
interface Ripple {
  id: number;
  x: number;
  y: number;
}

/**
 * Tasbih counter. A tap anywhere on the page counts (buttons and chips excepted); each count
 * pulses the number, sends a ripple from the finger and moves the bead ring on. A full round
 * flashes the card and vibrates. Users add their own dhikrs and earlier counts (TasbihService).
 */
@Component({
  selector: 'app-tasbah',
  templateUrl: './tasbah.page.html',
  styleUrls: ['./tasbah.page.scss'],
})
export class TasbahPage {
  ripples: Ripple[] = [];
  /** Toggled on each count to restart the number's pop animation. */
  pop = false;
  roundDone = false;
  private rippleId = 0;
  readonly ringLength = 2 * Math.PI * 92;

  constructor(
    public tasbih: TasbihService,
    public lang: LangService,
    private alerts: AlertController,
    private sheets: ActionSheetController,
    route: ActivatedRoute,
  ) {
    // Opened from another page to count a given dhikr (e.g. After prayer → Count on Tasbih).
    route.queryParamMap.subscribe(q => {
      const d = this.tasbih.list.find(x => x.id === q.get('d'));
      if (d) {
        this.tasbih.select(d);
      }
    });
  }

  get d(): Dhikr {
    return this.tasbih.current;
  }

  title(d: Dhikr): string {
    return d.preset ? duaPronunciation(d.preset, this.lang.code) || d.preset.arabic : d.name || '';
  }

  arabic(d: Dhikr): string {
    return d.preset ? d.preset.arabic : d.arabic || '';
  }

  /** Pronunciation and meaning lines for built-ins; the user's own dhikr has its own words only. */
  pron(d: Dhikr): string {
    return d.preset ? duaPronunciation(d.preset, this.lang.code) : '';
  }

  meaning(d: Dhikr): string {
    return d.preset ? duaMeaning(d.preset, this.lang.code) : '';
  }

  /** Stroke offset for the progress ring. */
  get ringOffset(): number {
    return this.ringLength * (1 - this.d.count / this.d.target);
  }

  /** The 33 beads around the ring: lit up to the current share of the round. */
  get beads(): { x: number; y: number; on: boolean }[] {
    const n = 33;
    const lit = Math.round((this.d.count / this.d.target) * n);
    return Array.from({ length: n }, (_, i) => {
      const a = (i / n) * 2 * Math.PI - Math.PI / 2;
      return { x: 110 + 104 * Math.cos(a), y: 110 + 104 * Math.sin(a), on: i < lit };
    });
  }

  count(event: MouseEvent) {
    // Taps on the chips, buttons and links have their own job.
    if ((event.target as HTMLElement).closest('button, ion-button, .chips, a, input')) {
      return;
    }
    const done = this.tasbih.tap();
    this.pop = !this.pop;
    const id = ++this.rippleId;
    this.ripples.push({ id, x: event.clientX, y: event.clientY });
    setTimeout(() => (this.ripples = this.ripples.filter(r => r.id !== id)), 650);
    if (done) {
      this.roundDone = true;
      setTimeout(() => (this.roundDone = false), 1200);
      Haptics.notification({ type: NotificationType.Success }).catch(() => navigator.vibrate?.([60, 60, 120]));
    } else {
      Haptics.impact({ style: ImpactStyle.Light }).catch(() => navigator.vibrate?.(15));
    }
  }

  trackId(_: number, d: Dhikr) {
    return d.id;
  }

  async newDhikr() {
    const alert = await this.alerts.create({
      header: this.lang.t('New dhikr'),
      inputs: [
        { name: 'name', type: 'text', placeholder: this.lang.t('Name or words of the dhikr') },
        { name: 'arabic', type: 'text', placeholder: this.lang.t('Arabic (optional)'), attributes: { dir: 'rtl' } },
        { name: 'target', type: 'number', placeholder: this.lang.t('Target per round'), value: 100, min: 1 },
      ],
      buttons: [
        { text: this.lang.t('Cancel'), role: 'cancel' },
        {
          text: this.lang.t('Save'),
          handler: v => {
            const name = (v.name || '').trim() || (v.arabic || '').trim();
            if (!name) {
              return false;
            }
            this.tasbih.create(name, (v.arabic || '').trim(), Math.max(1, parseInt(v.target, 10) || 100));
            setTimeout(() => document.querySelector('app-tasbah .chip.on')?.scrollIntoView({ inline: 'center', behavior: 'smooth' }), 100);
            return true;
          },
        },
      ],
    });
    await alert.present();
  }

  async options() {
    const d = this.d;
    const buttons: any[] = [
      { text: this.lang.t('Add past count'), icon: 'add-circle', handler: () => this.addPast() },
      { text: this.lang.t('Set target'), icon: 'flag', handler: () => this.setTarget() },
      { text: this.lang.t('Reset round'), icon: 'refresh', handler: () => this.tasbih.resetRound(d) },
    ];
    if (!d.preset) {
      buttons.push(
        { text: this.lang.t('Edit'), icon: 'create', handler: () => this.edit() },
        { text: this.lang.t('Delete'), icon: 'trash', role: 'destructive', handler: () => this.remove() },
      );
    }
    buttons.push({ text: this.lang.t('Cancel'), role: 'cancel' });
    const sheet = await this.sheets.create({ header: this.title(d), buttons });
    await sheet.present();
  }

  /** For counts done before using the app (or on a physical tasbih). */
  async addPast() {
    const d = this.d;
    const alert = await this.alerts.create({
      header: this.lang.t('Add past count'),
      message: this.lang.t('How many times have you already said it?'),
      inputs: [{ name: 'n', type: 'number', min: 1, placeholder: this.lang.num(5000) }],
      buttons: [
        { text: this.lang.t('Cancel'), role: 'cancel' },
        {
          text: this.lang.t('Add'),
          handler: v => {
            const n = parseInt(String(v.n).replace(/[^\d]/g, ''), 10);
            if (!n || n < 1) {
              return false;
            }
            this.tasbih.addPast(d, n);
            return true;
          },
        },
      ],
    });
    await alert.present();
  }

  async setTarget() {
    const d = this.d;
    const alert = await this.alerts.create({
      header: this.lang.t('Set target'),
      message: this.lang.t('Counts per round, e.g. 33 or 100'),
      inputs: [{ name: 't', type: 'number', min: 1, value: d.target }],
      buttons: [
        { text: this.lang.t('Cancel'), role: 'cancel' },
        { text: this.lang.t('Save'), handler: v => this.tasbih.setTarget(d, Math.max(1, parseInt(v.t, 10) || d.target)) },
      ],
    });
    await alert.present();
  }

  async edit() {
    const d = this.d;
    const alert = await this.alerts.create({
      header: this.lang.t('Edit'),
      inputs: [
        { name: 'name', type: 'text', value: d.name, placeholder: this.lang.t('Name or words of the dhikr') },
        { name: 'arabic', type: 'text', value: d.arabic, placeholder: this.lang.t('Arabic (optional)'), attributes: { dir: 'rtl' } },
      ],
      buttons: [
        { text: this.lang.t('Cancel'), role: 'cancel' },
        { text: this.lang.t('Save'), handler: v => this.tasbih.edit(d, (v.name || '').trim() || d.name, (v.arabic || '').trim()) },
      ],
    });
    await alert.present();
  }

  async remove() {
    const d = this.d;
    const alert = await this.alerts.create({
      header: this.lang.t('Delete this dhikr?'),
      message: this.title(d),
      buttons: [
        { text: this.lang.t('Cancel'), role: 'cancel' },
        { text: this.lang.t('Delete'), role: 'destructive', handler: () => this.tasbih.remove(d) },
      ],
    });
    await alert.present();
  }
}
