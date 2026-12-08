import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';
import { HadithChapterDetailsPageRoutingModule } from './hadith-chapter-details-routing.module';
import { HadithChapterDetailsPage } from './hadith-chapter-details.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    IonicModule,
    HadithChapterDetailsPageRoutingModule
  ],
  declarations: [HadithChapterDetailsPage]
})
export class HadithChapterDetailsPageModule {}
