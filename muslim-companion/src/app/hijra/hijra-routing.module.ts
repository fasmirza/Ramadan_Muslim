import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { HijraPage } from './hijra.page';

const routes: Routes = [
  {
    path: '',
    component: HijraPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class HijraPageRoutingModule {}
