import { Component } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { NotificationService } from '../services/notification.service';
import { PrayerTimesService } from '../services/prayer-times.service';

/** First-launch screen that explains and asks for every permission prayer times need. */
@Component({
  selector: 'app-permissions',
  templateUrl: './permissions.component.html',
  styleUrls: ['./permissions.component.scss'],
})
export class PermissionsComponent {
  location = false;
  notifications = false;
  alarms = false;
  /** Set once Android's own pop-ups are done and only its "Alarms & reminders" page is left. */
  alarmStep = false;
  busy = false;

  constructor(
    private modal: ModalController,
    private prayer: PrayerTimesService,
    private notificationService: NotificationService,
  ) {}

  ionViewWillEnter() {
    this.check();
  }

  async allow() {
    this.busy = true;
    if (this.alarmStep) {
      await this.notificationService.openExactAlarmSetting().catch(() => {});
      this.close();
      return;
    }
    if (await this.prayer.requestPermission()) {
      this.prayer.refreshLocation(false); // in the background: a first GPS fix takes a while
    }
    await this.notificationService.requestPermission().catch(() => false);
    await this.check();
    this.busy = false;
    if (this.alarms) {
      this.close();
    } else {
      this.alarmStep = true;
    }
  }

  close() {
    this.modal.dismiss();
  }

  private async check() {
    this.location = await this.prayer.hasPermission();
    this.notifications = await this.notificationService.hasPermission();
    this.alarms = await this.notificationService.exactAlarmsAllowed().catch(() => true);
  }
}
