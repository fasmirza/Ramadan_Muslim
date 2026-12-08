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
import { ActivatedRoute } from '@angular/router';
import { RootBookObjectChapterDetails } from '../models/hadith';
import { RestApiProvider } from '../services/rest_api.provider';

@Component({
  selector: 'app-hadith-chapter-details',
  templateUrl: './hadith-chapter-details.page.html',
  styleUrls: ['./hadith-chapter-details.page.scss'],
})
export class HadithChapterDetailsPage implements OnInit {

  public lang = 'en';
  public name: any;
  public id: any;
  public title: any;
  public hadithDetails: RootBookObjectChapterDetails;
  public dummyData = Array(1);
  chapterDetails: any = []

  constructor(public restApiProvider: RestApiProvider, public route: ActivatedRoute) { 
    this.name = this.route.snapshot.paramMap.get('name');
    this.id = this.route.snapshot.paramMap.get('id');
    this.title = this.route.snapshot.paramMap.get('title');
  }

  ngOnInit() {
    // get hadiths details
    this.name = this.route.snapshot.paramMap.get('name');
    this.id = this.route.snapshot.paramMap.get('id');
    this.restApiProvider.hadithDetails(this.name, parseInt(this.id)).subscribe((response:Array<any>) => {
      console.log('GIFY', response);
      this.chapterDetails = response;
      this.dummyData = [];
    })
  }

}