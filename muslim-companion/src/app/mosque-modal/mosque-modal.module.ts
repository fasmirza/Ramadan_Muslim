import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { MosqueModalPageRoutingModule } from './mosque-modal-routing.module';

//import { MosqueModalPage } from './mosque-modal.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MosqueModalPageRoutingModule
  ],
  //declarations: [MosqueModalPage]
})
export class MosqueModalPageModule {}
