import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { TasbahPage } from './tasbah.page';

const routes: Routes = [
  {
    path: '',
    component: TasbahPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TasbahPageRoutingModule {}
