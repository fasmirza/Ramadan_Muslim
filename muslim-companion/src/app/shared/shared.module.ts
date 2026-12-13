import { CommonModule } from '@angular/common';
import { Component, NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { NavHistoryService } from '../services/nav-history.service';

/**
 * Header back arrow that follows the app's own history (NavHistoryService), so it also works on
 * pages opened from the bottom tabs, where Ionic's ion-back-button has nothing to go back to.
 * Use inside <ion-buttons slot="start">.
 */
@Component({
  selector: 'app-back',
  template: `<ion-button *ngIf="history.canGoBack" (click)="history.back()" aria-label="Back">
    <ion-icon slot="icon-only" name="arrow-back"></ion-icon>
  </ion-button>`,
  styles: [':host { display: contents; } :host-context([dir=rtl]) ion-icon { transform: scaleX(-1); }'],
})
export class BackButtonComponent {
  constructor(public history: NavHistoryService) {}
}

@NgModule({
  imports: [CommonModule, IonicModule],
  declarations: [BackButtonComponent],
  exports: [BackButtonComponent],
})
export class SharedModule {}
