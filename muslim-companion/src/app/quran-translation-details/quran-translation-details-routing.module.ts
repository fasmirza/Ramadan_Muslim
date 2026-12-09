import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { QuranTranslationDetailsPage } from './quran-translation-details.page';

const routes: Routes = [
  {
    path: '',
    component: QuranTranslationDetailsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class QuranTranslationDetailsPageRoutingModule {}
