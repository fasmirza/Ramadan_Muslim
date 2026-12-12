/*
  Authors : Craft Software System
  Website : https://craftsofts.com/
  App Name : Muslim Companion - ionic 6 Quran, Hadith and Prayer Application
  Created : 20-April-2022
  This App Template Source code is licensed as per the
  terms found in the Website https://craftsofts/license
  Copyright © 2021-present Craft Software System.
*/

import { Component, OnInit } from '@angular/core';
import { RootObjectAllah } from '../models/allah';
import { allah } from '../services/allah';
import { RestApiProvider } from '../services/rest_api.provider';
import { LangService } from '../services/lang.service';
import { ALLAH_NAMES_PRON } from '../services/datas/allah-names-pron';
import { ALLAH_NAMES_MEANING_A } from '../services/datas/allah-names-meaning-a';
import { ALLAH_NAMES_MEANING_B } from '../services/datas/allah-names-meaning-b';

const MEANINGS: Record<string, string[]> = { ...ALLAH_NAMES_MEANING_A, ...ALLAH_NAMES_MEANING_B };
/** Script of the name's pronunciation per app language; Arabic readers keep the Latin spelling. */
const SCRIPT: Record<string, keyof typeof ALLAH_NAMES_PRON | null> = {
  bn: 'bn', hi: 'hi', ru: 'ru', tr: 'tr', id: 'id', ms: 'id', ar: 'latin', ur: null, fa: null,
};

@Component({
  selector: 'app-allah',
  templateUrl: './allah.page.html',
  styleUrls: ['./allah.page.scss'],
})
export class AllahPage implements OnInit {

  public nameList: RootObjectAllah;
  public dummyArray = Array(1);

  public allahList: Array<any> = allah;

  constructor(public api: RestApiProvider, private lang: LangService) { }

  /** The name's pronunciation in the reader's script (none for Urdu and Persian: they read the Arabic). */
  pron(i: number): string {
    const code = this.lang.code;
    const script = code in SCRIPT ? SCRIPT[code] : 'latin';
    return script ? ALLAH_NAMES_PRON[script][i] : '';
  }

  /** Meaning in the app language; none for Arabic readers. */
  meaning(i: number): string {
    const code = this.lang.code;
    if (code === 'ar') {
      return '';
    }
    return MEANINGS[code]?.[i] || this.allahList[i][code]?.meaning || this.allahList[i].en.meaning;
  }

  // get Allah name from API
  ngOnInit() {
    this.dummyArray = [];
    /*this.api.getAllahName().subscribe((data)=> {
      console.log(data)
      this.nameList = data;
      this.dummyArray = [];
    })*/
  }
}
