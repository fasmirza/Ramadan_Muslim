import { SharedModule } from '../shared/shared.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { MosquePageRoutingModule } from './mosque-routing.module';

import { MosquePage } from './mosque.page';
import { MosqueModalPage } from '../mosque-modal/mosque-modal.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    SharedModule,
    CommonModule,
    TranslateModule,
    FormsModule,
    IonicModule,
    MosquePageRoutingModule
  ],
  declarations: [MosquePage, MosqueModalPage],
  entryComponents: [MosqueModalPage]
})
export class MosquePageModule {}
