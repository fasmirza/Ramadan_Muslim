/*
  Authors : Craft Software System
  Website : https://craftsofts.com/
  App Name : Muslim Companion - ionic 6 Quran, Hadith and Prayer Application
  Created : 20-April-2022
  This App Template Source code is licensed as per the
  terms found in the Website https://craftsofts/license
  Copyright © 2021-present Craft Software System.
*/

import { HttpClient } from '@angular/common/http';
import { Component,OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IonContent, Platform } from '@ionic/angular';
import { RestApiProvider } from '../services/rest_api.provider';

@Component({
  selector: 'app-quran-translation-details',
  templateUrl: './quran-translation-details.page.html',
  styleUrls: ['./quran-translation-details.page.scss'],
})
export class QuranTranslationDetailsPage implements OnInit {

  @ViewChild(IonContent) content: IonContent;
  backToTop: boolean = false;
  public chapter_id: any;
  public dataList: any;
  public language: any;
  public name: any;
  public translateName: any;
  editionName: any;
  direction: any;
  filterVerse: any;
  searchPage: any;
  dummyData = Array(1);
  revelation: any;
  Ayah: any;

  constructor(
   public http: HttpClient,
   public route: ActivatedRoute,
   public platform: Platform,
   public restApiProvider: RestApiProvider,
   ) {
    this.chapter_id = this.route.snapshot.paramMap.get("chapterId")
    this.name = this.route.snapshot.paramMap.get("name");
    this.revelation = this.route.snapshot.paramMap.get("revelation");
    this.Ayah = this.route.snapshot.paramMap.get("Ayah")
    if (localStorage.getItem("editionName")) {
      this.editionName = localStorage.getItem("editionName");
      console.log(this.editionName)
    } else {
      this.editionName = 'eng-abdulmajiddarya';
    }
  }

   ngOnInit(){
     // get surah details
    this.chapter_id = this.route.snapshot.paramMap.get("chapterId")
    let id = parseInt(this.chapter_id)
    this.direction = localStorage.getItem('direction')
    this.restApiProvider.quranTranslaterationChapter(id, this.editionName).subscribe(response => {
      console.log(response);
      this.dataList = response;
      this.dummyData = [];
    })
  }

  closeSearch(){
    this.chapter_id = this.route.snapshot.paramMap.get("chapterId")
    let id = parseInt(this.chapter_id)
    this.direction = localStorage.getItem('direction')
    this.restApiProvider.quranTranslaterationChapter(id, this.editionName).subscribe(response => {
      console.log(response);
      this.dataList = response;
      this.searchPage = "";
      this.filterVerse = "";
      //this.dummyData = [];
    })
   
  }

  getScrollPos(pos: any) {
    if (pos.detail.scrollTop > this.platform.height()) {
         this.backToTop = true;
    } else {
         this.backToTop = false;
    }
  }

  gotToTop() {
    this.content.scrollToTop(1000);
  }
  

  searchVerse(event){
    //quranVerseTranslate(chapterNo, editionName, verseNo)
    console.log(event)
    this.chapter_id = this.route.snapshot.paramMap.get("chapterId")
    let id = parseInt(this.chapter_id)
    let verseId = parseInt(this.filterVerse)
    console.log(id, verseId, this.filterVerse)
    this.restApiProvider.quranVerseTranslate(id, this.editionName, verseId).subscribe(response => {
      console.log(response);
      this.dataList = "";
      this.searchPage = response;
      //this.dummyData = [];
    })
  }

}