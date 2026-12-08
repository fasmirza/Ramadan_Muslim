import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { QuranAudioPage } from './quran-audio.page';

const routes: Routes = [
  {
    path: '',
    component: QuranAudioPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class QuranAudioPageRoutingModule {}
