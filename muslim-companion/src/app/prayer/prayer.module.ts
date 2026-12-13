import { SharedModule } from '../shared/shared.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PrayerPageRoutingModule } from './prayer-routing.module';

import { PrayerPage } from './prayer.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    SharedModule,
    CommonModule,
    TranslateModule,
    FormsModule,
    IonicModule,
    PrayerPageRoutingModule
  ],
  declarations: [PrayerPage]
})
export class PrayerPageModule {}
