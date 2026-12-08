import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { RamadanPage } from './ramadan.page';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    RouterModule.forChild([{ path: '', component: RamadanPage }]),
  ],
  declarations: [RamadanPage],
})
export class RamadanPageModule {}
