import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { TasbahPageRoutingModule } from './tasbah-routing.module';

import { TasbahPage } from './tasbah.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    IonicModule,
    TasbahPageRoutingModule
  ],
  declarations: [TasbahPage]
})
export class TasbahPageModule {}
