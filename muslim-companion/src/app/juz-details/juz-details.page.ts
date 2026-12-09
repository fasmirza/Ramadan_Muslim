/*
  Authors : Craft Software System
  Website : https://craftsofts.com/
  App Name : Muslim Companion - ionic 6 Quran, Hadith and Prayer Application
  Created : 20-April-2022
  This App Template Source code is licensed as per the
  terms found in the Website https://craftsofts/license
  Copyright © 2021-present Craft Software System.
*/

import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IonContent, Platform } from '@ionic/angular';
import { RestApiProvider } from '../services/rest_api.provider';
import { RootObjectJuz } from '../models/quran_translation_chapter';

@Component({
  selector: 'app-juz-details',
  templateUrl: './juz-details.page.html',
  styleUrls: ['./juz-details.page.scss'],
})
export class JuzDetailsPage implements OnInit {

  public juxIndex: any;
  public editionName: any;
  public dataList: RootObjectJuz;
  public dummyData = Array(1);
  public direction = 'ltr';
  @ViewChild(IonContent) content: IonContent;
  public backToTop: boolean = false;

  constructor(public route: ActivatedRoute, 
    public platform: Platform,
    public restApiProvider: RestApiProvider) { 
    this.juxIndex = this.route.snapshot.paramMap.get('id');
    if (localStorage.getItem("editionName")) {
      this.editionName = localStorage.getItem("editionName");
      console.log(this.editionName)
    } else {
      this.editionName = 'eng-abdulmajiddarya';
    }
  }

  ngOnInit() {
    // get chapter by juz
    this.direction = localStorage.getItem('direction')
    this.restApiProvider.getJuzz(this.editionName, this.juxIndex).subscribe(response => {
      console.log(response);
      this.dataList = response;
      this.dummyData = [];
    })
  }

  // scroll to top
  getScrollPos(event: any) {
    if (event.detail.scrollTop > this.platform.height()) {
         this.backToTop = true;
    } else {
         this.backToTop = false;
    }
  }

  gotToTop() {
    this.content.scrollToTop(1000);
  }
  
}