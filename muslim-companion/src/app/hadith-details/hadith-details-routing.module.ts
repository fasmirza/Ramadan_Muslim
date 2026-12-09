import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { HadithDetailsPage } from './hadith-details.page';

const routes: Routes = [
  {
    path: '',
    component: HadithDetailsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class HadithDetailsPageRoutingModule {}
