import { SharedModule } from '../shared/shared.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { SupportsPageRoutingModule } from './supports-routing.module';

import { SupportsPage } from './supports.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    SharedModule,
    CommonModule,
    FormsModule,
    TranslateModule,
    IonicModule,
    SupportsPageRoutingModule
  ],
  declarations: [SupportsPage]
})
export class SupportsPageModule {}
