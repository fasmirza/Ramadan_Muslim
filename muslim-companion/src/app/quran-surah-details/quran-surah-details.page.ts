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
import { ModalController, NavParams } from '@ionic/angular';
import { RestApiProvider } from '../services/rest_api.provider';
import { RootObjectQuranChapterInfo } from '../models/quran_chapter_info';

@Component({
  selector: 'app-quran-surah-details',
  templateUrl: './quran-surah-details.page.html',
  styleUrls: ['./quran-surah-details.page.scss'],
})
export class QuranSurahDetailsPage implements OnInit {

  public id: any;
  public language: any;
  public data: RootObjectQuranChapterInfo;

  constructor(public navParam: NavParams, 
    public modalCtrl: ModalController,
    public restApiProvider: RestApiProvider) { 
    this.id = this.navParam.get('id')
  }

    ngOnInit() {
      this.id = this.navParam.get('id');
      let chapter_id = parseInt(this.id)
      this.language = localStorage.getItem('languageSelect')
      //get item details using id
      this.restApiProvider.getChapterInfo(this.language, chapter_id).subscribe(response => {
        console.log(response);
        this.data = response;
      })
    }

    closeApp(){
      this.modalCtrl.dismiss();
    }

}