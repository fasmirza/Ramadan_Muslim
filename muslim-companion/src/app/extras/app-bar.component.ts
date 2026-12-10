import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-bar',
  template: `<ion-header class="ion-no-border"><ion-toolbar class="app-titlebar">
    <ion-buttons slot="start"><ion-back-button [defaultHref]="back" text=""></ion-back-button></ion-buttons>
    <ion-title>{{ heading | translate }}</ion-title>
  </ion-toolbar></ion-header>`,
})
export class AppBarComponent {
  @Input() heading = '';
  @Input() back = '/tabs/features';
}
