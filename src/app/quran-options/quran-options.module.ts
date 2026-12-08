import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { QuranOptionsPageRoutingModule } from './quran-options-routing.module';

//import { QuranOptionsPage } from './quran-options.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    QuranOptionsPageRoutingModule
  ],
  //declarations: [QuranOptionsPage]
})
export class QuranOptionsPageModule {}
