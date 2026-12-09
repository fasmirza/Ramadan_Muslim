import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { AllahPage } from './allah.page';

const routes: Routes = [
  {
    path: '',
    component: AllahPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AllahPageRoutingModule {}
