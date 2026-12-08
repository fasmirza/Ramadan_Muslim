import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { HadithsPageRoutingModule } from './hadiths-routing.module';

import { HadithsPage } from './hadiths.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    IonicModule,
    HadithsPageRoutingModule
  ],
  declarations: [HadithsPage]
})
export class HadithsPageModule {}
