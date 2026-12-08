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
import { ModalController } from '@ionic/angular';
import { colorThemes } from '../services/datas/colors';

@Component({
  selector: 'app-color-theme',
  templateUrl: './color-theme.page.html',
  styleUrls: ['./color-theme.page.scss'],
})
export class ColorThemePage {

  public name = "Pear";
  public colorThemes: Array<any> = colorThemes;
   
  constructor(public modalCtrl: ModalController) { 
    // get selected color from localstorage
    setInterval(() => {
      if (localStorage.getItem("name")) {
        this.name = localStorage.getItem("name");
      }
    }, 100);
  }

  // Select color theme
  setTheme(color, name) {
    document.documentElement.style.setProperty("--ion-color-primary", color);
    localStorage.setItem('color', color);
    localStorage.setItem('name', name);
    this.modalCtrl.dismiss()
  }

}
