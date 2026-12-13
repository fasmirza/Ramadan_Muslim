import { SharedModule } from '../shared/shared.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { HadithDetailsPageRoutingModule } from './hadith-details-routing.module';

import { HadithDetailsPage } from './hadith-details.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    SharedModule,
    CommonModule,
    TranslateModule,
    FormsModule,
    IonicModule,
    HadithDetailsPageRoutingModule
  ],
  declarations: [HadithDetailsPage]
})
export class HadithDetailsPageModule {}
