import { SharedModule } from '../shared/shared.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';
import { Ng2SearchPipeModule } from 'ng2-search-filter';
import { QuranAudioPageRoutingModule } from './quran-audio-routing.module';

import { QuranAudioPage } from './quran-audio.page';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    SharedModule,
    CommonModule,
    FormsModule,
    Ng2SearchPipeModule,
    TranslateModule,
    IonicModule,
    QuranAudioPageRoutingModule
  ],
  declarations: [QuranAudioPage]
})
export class QuranAudioPageModule {}
