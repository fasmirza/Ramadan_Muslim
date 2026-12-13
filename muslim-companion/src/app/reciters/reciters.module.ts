import { SharedModule } from '../shared/shared.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { RecitersPageRoutingModule } from './reciters-routing.module';

import { RecitersPage } from './reciters.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    SharedModule,
    CommonModule,
    FormsModule,
    IonicModule,
    TranslateModule,
    RecitersPageRoutingModule
  ],
  declarations: [RecitersPage]
})
export class RecitersPageModule {}
