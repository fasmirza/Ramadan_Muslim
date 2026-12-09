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

@Component({
  selector: 'app-allah',
  templateUrl: './allah.page.html',
  styleUrls: ['./allah.page.scss'],
})
export class AllahPage implements OnInit {

  public nameList: RootObjectAllah;
  public dummyArray = Array(1);

  public allahList: Array<any> = allah;

  constructor(public api: RestApiProvider) { }

  // get Allah name from API
  ngOnInit() {
    console.log(this.allahList)
    this.dummyArray = [];
    /*this.api.getAllahName().subscribe((data)=> {
      console.log(data)
      this.nameList = data;
      this.dummyArray = [];
    })*/
  }
}
