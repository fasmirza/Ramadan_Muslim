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
import { Router } from '@angular/router';

@Component({
  selector: 'app-juz',
  templateUrl: './juz.page.html',
  styleUrls: ['./juz.page.scss'],
})
export class JuzPage {


  constructor(public router: Router) { }

  // navigate to juzz details
  viewJuzz(index){
    console.log(index);
    this.router.navigate(['/juz-details', {
      id: index
    }])
  }

  juzzList(i: number) {
    return new Array(i);
  }

 
}
