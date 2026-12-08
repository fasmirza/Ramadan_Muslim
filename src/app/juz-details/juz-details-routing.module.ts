import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { JuzDetailsPage } from './juz-details.page';

const routes: Routes = [
  {
    path: '',
    component: JuzDetailsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class JuzDetailsPageRoutingModule {}
