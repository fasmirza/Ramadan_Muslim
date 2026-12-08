import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { AllahPageRoutingModule } from './allah-routing.module';
import { TranslateModule } from '@ngx-translate/core';
import { AllahPage } from './allah.page';


@NgModule({
  imports: [
    CommonModule,
    TranslateModule,
    FormsModule,
    IonicModule,
    AllahPageRoutingModule
  ],
  declarations: [AllahPage]
})
export class AllahPageModule {}
