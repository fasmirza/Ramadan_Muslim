import { SharedModule } from '../shared/shared.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { LanguageAppPageRoutingModule } from './language-app-routing.module';

import { LanguageAppPage } from './language-app.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    SharedModule,
    CommonModule,
    FormsModule,
    TranslateModule,
    IonicModule,
    LanguageAppPageRoutingModule
  ],
  declarations: [LanguageAppPage]
})
export class LanguageAppPageModule {}
