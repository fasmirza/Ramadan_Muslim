import { SharedModule } from '../shared/shared.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { QuranTranslationDetailsPageRoutingModule } from './quran-translation-details-routing.module';
import { SharedDirectivesModule } from '../directives/shared-directive.module';
import { QuranTranslationDetailsPage } from './quran-translation-details.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    SharedModule,
    CommonModule,
    FormsModule,
    TranslateModule,
    IonicModule,
    SharedDirectivesModule,
    QuranTranslationDetailsPageRoutingModule
  ],
  declarations: [QuranTranslationDetailsPage]
})
export class QuranTranslationDetailsPageModule {}
