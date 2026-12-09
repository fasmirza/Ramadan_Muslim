import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { QuranSurahDetailsPage } from './quran-surah-details.page';

const routes: Routes = [
  {
    path: '',
    component: QuranSurahDetailsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class QuranSurahDetailsPageRoutingModule {}
