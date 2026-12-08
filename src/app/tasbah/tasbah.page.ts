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

@Component({
  selector: 'app-tasbah',
  templateUrl: './tasbah.page.html',
  styleUrls: ['./tasbah.page.scss'],
})
export class TasbahPage implements OnInit {

  count = 0;
  display = 0;
  duaList = ["Astagafurlahi", "Subhanalahi", "Alhamdulilahi", "Lahilahahilalahu", "Allahu Akbar", "Others"];
  duaSelect 

  constructor() { }

  ngOnInit() {
  }

  countButton(){
    this.count++;
    this.display = this.count;
  }

  clear(){
    this.count = 0;
    this.display = 0
  }

  selectDua(i){
    this.duaSelect = i;
    this.count = 0;
    this.display = 0
  }

}
