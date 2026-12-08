import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { MosqueModalPage } from './mosque-modal.page';

const routes: Routes = [
  {
    path: '',
    component: MosqueModalPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MosqueModalPageRoutingModule {}
