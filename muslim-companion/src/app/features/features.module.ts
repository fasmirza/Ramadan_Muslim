import { SharedModule } from '../shared/shared.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { FeaturesPage } from './features.page';

@NgModule({
  imports: [
    SharedModule,
    CommonModule,
    IonicModule,
    TranslateModule,
    RouterModule.forChild([{ path: '', component: FeaturesPage }]),
  ],
  declarations: [FeaturesPage],
})
export class FeaturesPageModule {}
