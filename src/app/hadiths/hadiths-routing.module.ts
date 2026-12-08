import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { HadithsPage } from './hadiths.page';

const routes: Routes = [
  {
    path: '',
    component: HadithsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class HadithsPageRoutingModule {}
