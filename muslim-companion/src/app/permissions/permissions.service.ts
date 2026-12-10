import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { ModalController } from '@ionic/angular';
import { NotificationService } from '../services/notification.service';
import { PrayerTimesService } from '../services/prayer-times.service';
import { PermissionsComponent } from './permissions.component';

const ASKED_KEY = 'permissionsAsked';

@Injectable({ providedIn: 'root' })
export class PermissionsService {
  constructor(
    private modal: ModalController,
    private prayer: PrayerTimesService,
    private notifications: NotificationService,
  ) {}

  /** Asks once for whatever is missing; resolves when the user is done. Settings can ask again later. */
  async askOnce(): Promise<void> {
    if (!Capacitor.isNativePlatform() || localStorage.getItem(ASKED_KEY)) {
      return;
    }
    const all = await Promise.all([
      this.prayer.hasPermission(),
      this.notifications.hasPermission(),
      this.notifications.exactAlarmsAllowed(),
    ]);
    if (all.every(Boolean)) {
      return;
    }
    const modal = await this.modal.create({
      component: PermissionsComponent,
      cssClass: 'permissions-modal',
      backdropDismiss: false,
    });
    await modal.present();
    await modal.onDidDismiss();
    localStorage.setItem(ASKED_KEY, '1');
  }
}
