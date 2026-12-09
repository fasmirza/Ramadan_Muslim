import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { QuranOptionsPage } from './quran-options.page';

const routes: Routes = [
  {
    path: '',
    component: QuranOptionsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class QuranOptionsPageRoutingModule {}
