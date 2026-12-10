/*
  Authors : Craft Software System
  Website : https://craftsofts.com/
  App Name : Muslim Companion - ionic 6 Quran, Hadith and Prayer Application
  Created : 20-April-2022
  This App Template Source code is licensed as per the
  terms found in the Website https://craftsofts/license
  Copyright © 2021-present Craft Software System.
*/

import { Component, Inject } from '@angular/core';
import { NavController } from '@ionic/angular';
import { APP_CONFIG, AppConfig } from '../app.config';
import { Constants } from '../models/language-constant';
import { appLang } from '../services/lang.service';
import { LanguageService } from '../services/language.service';

@Component({
  selector: 'app-language-app',
  templateUrl: './language-app.page.html',
  styleUrls: ['./language-app.page.scss'],
})
export class LanguageAppPage {

  public defaultLanguageCode;
  public languages: Array<{ code: string, name: string }>;

  constructor(
    public navCtrl: NavController,
    @Inject(APP_CONFIG) private config: AppConfig, 
    private languageService: LanguageService) {
    // get default language
    this.languages = this.config.availableLanguages;
    this.defaultLanguageCode = appLang();
  }
    back(){
      this.navCtrl.back()
    }

    //Select Language
    onLanguageClick(language) {
      this.defaultLanguageCode = language.code;
    }

    //Confirm and save the language locally
    languageConfirm() {
      // Stored first: the listeners read it.
      window.localStorage.setItem(Constants.KEY_DEFAULT_LANGUAGE, this.defaultLanguageCode);
      this.languageService.setLanguageData(this.defaultLanguageCode);
      this.navCtrl.back();
    }
}