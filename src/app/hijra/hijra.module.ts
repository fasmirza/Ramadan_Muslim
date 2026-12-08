import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { HijraPageRoutingModule } from './hijra-routing.module';

import { HijraPage } from './hijra.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    TranslateModule,
    FormsModule,
    IonicModule,
    HijraPageRoutingModule
  ],
  declarations: [HijraPage]
})
export class HijraPageModule {}
