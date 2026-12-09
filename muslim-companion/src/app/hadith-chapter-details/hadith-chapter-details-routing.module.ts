import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { HadithChapterDetailsPage } from './hadith-chapter-details.page';

const routes: Routes = [
  {
    path: '',
    component: HadithChapterDetailsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class HadithChapterDetailsPageRoutingModule {}
