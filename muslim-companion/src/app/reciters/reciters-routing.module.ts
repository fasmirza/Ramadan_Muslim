import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { RecitersPage } from './reciters.page';

const routes: Routes = [
  {
    path: '',
    component: RecitersPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RecitersPageRoutingModule {}
