/*
  Authors : Craft Software System
  Website : https://craftsofts.com/
  App Name : Muslim Companion - ionic 6 Quran, Hadith and Prayer Application
  Created : 20-April-2022
  This App Template Source code is licensed as per the
  terms found in the Website https://craftsofts/license
  Copyright © 2021-present Craft Software System.
*/

import { Component } from '@angular/core';
import { NavController, ToastController } from '@ionic/angular';
import { languageList } from '../services/datas/language';

@Component({
  selector: 'app-language',
  templateUrl: './language.page.html',
  styleUrls: ['./language.page.scss'],
})
export class LanguagePage {

  public language: any;
  public languageList: Array<any> = languageList;
  public languageInt: any;
  public term = "";

  constructor(public navCtrl: NavController,
    public toastCtrl: ToastController) { 
      if (localStorage.getItem("languageId")) {
        this.language = localStorage.getItem("languageId");
        this.languageInt = parseInt(this.language);
        console.log(this.language)
      } else {
        this.languageInt = 30;
      }
  }

  // select language
  setLangauge(id, name, language, link, direction) {
    localStorage.setItem('editionName', name);
    localStorage.setItem('languageName', language);
    localStorage.setItem('link', link);
    localStorage.setItem('direction', direction);
    localStorage.setItem('languageId', id);
    console.log(id,name)
    this.createToaster("Setting save", "2000");
    this.navCtrl.pop();
  }
 
  // toast controller
  async createToaster(message, duration) {
    let toast = await this.toastCtrl.create({
      message: message,
      duration: duration
    });
    toast.present();
  }  

}