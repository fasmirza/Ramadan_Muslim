import { SharedModule } from '../shared/shared.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { DuasPageRoutingModule } from './duas-routing.module';

import { DuasPage } from './duas.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    SharedModule,
    CommonModule,
    FormsModule,
    TranslateModule,
    IonicModule,
    DuasPageRoutingModule
  ],
  declarations: [DuasPage]
})
export class DuasPageModule {}
