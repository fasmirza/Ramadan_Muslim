import { SharedModule } from '../shared/shared.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { QuranSurahDetailsPageRoutingModule } from './quran-surah-details-routing.module';

//import { QuranSurahDetailsPage } from './quran-surah-details.page';

@NgModule({
  imports: [
    SharedModule,
    CommonModule,
    FormsModule,
    IonicModule,
    QuranSurahDetailsPageRoutingModule
  ],
  //declarations: [QuranSurahDetailsPage]
})
export class QuranSurahDetailsPageModule {}
