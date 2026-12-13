import { SharedModule } from '../shared/shared.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { QuranTranslationPageRoutingModule } from './quran-translation-routing.module';
import { Ng2SearchPipeModule } from 'ng2-search-filter';
import { QuranTranslationPage } from './quran-translation.page';
import { QuranSurahDetailsPage } from '../quran-surah-details/quran-surah-details.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    SharedModule,
    CommonModule,
    FormsModule,
    TranslateModule,
    IonicModule,
    Ng2SearchPipeModule,
    QuranTranslationPageRoutingModule
  ],
  declarations: [QuranTranslationPage, QuranSurahDetailsPage],
  entryComponents: [QuranSurahDetailsPage]
})
export class QuranTranslationPageModule {}
