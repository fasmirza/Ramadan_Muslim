import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { QuranTranslationPage } from './quran-translation.page';

const routes: Routes = [
  {
    path: '',
    component: QuranTranslationPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class QuranTranslationPageRoutingModule {}
