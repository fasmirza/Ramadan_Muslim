import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { JuzPageRoutingModule } from './juz-routing.module';

import { JuzPage } from './juz.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    IonicModule,
    JuzPageRoutingModule
  ],
  declarations: [JuzPage]
})
export class JuzPageModule {}
