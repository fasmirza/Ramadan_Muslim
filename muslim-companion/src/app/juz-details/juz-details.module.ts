import { SharedModule } from '../shared/shared.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { JuzDetailsPageRoutingModule } from './juz-details-routing.module';

import { JuzDetailsPage } from './juz-details.page';
import { SharedDirectivesModule } from '../directives/shared-directive.module';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    SharedModule,
    CommonModule,
    TranslateModule,
    FormsModule,
    SharedDirectivesModule,
    IonicModule,
    JuzDetailsPageRoutingModule
  ],
  declarations: [JuzDetailsPage]
})
export class JuzDetailsPageModule {}
