import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { DuasPage } from './duas.page';

const routes: Routes = [
  {
    path: '',
    component: DuasPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DuasPageRoutingModule {}
