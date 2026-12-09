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
import { ModalController } from '@ionic/angular';
import { RestApiProvider } from '../services/rest_api.provider';
import { QuranInfo } from '../models/quran-info';
import { QuranSurahDetailsPage } from '../quran-surah-details/quran-surah-details.page';
import { quranAudioLists } from '../services/datas/quran_audio';

@Component({
  selector: 'app-quran-translation',
  templateUrl: './quran-translation.page.html',
  styleUrls: ['./quran-translation.page.scss'],
})
export class QuranTranslationPage implements OnInit {

  public dummyData = Array(1);
  public chapterList: any; 
  public editionName: any = "eng-abdullahyusufal";
  public quranAudioList: Array<any> = quranAudioLists;
  public languageName: any;
  public quranInfoList: QuranInfo;
  public buttonClicked: boolean = false;
  public term = '';
  
  constructor(
    public modalCtrl: ModalController,
    public router: Router, 
    public restApiProvider: RestApiProvider){}

    ngOnInit(){
      this.getChapterList();
     }
   
     // get quran surah list
     getChapterList(){
       setInterval(() => {
         if (localStorage.getItem("languageName")) {
           this.languageName = localStorage.getItem("languageName");
         } else {
           this.languageName = 'English';
         }
       }, 100);
     }
   
     async viewInfo(id){
       const modal = await this.modalCtrl.create({
         component: QuranSurahDetailsPage,
         componentProps: {id: id},
         //breakpoints: [0, 0.3, 0.5, 0.8],
         //initialBreakpoint: 0.9
       });
       await modal.present();
     }
   
     // navigate to surah details
     goSurah(name, chapterId, revelation, Ayah){
       this.router.navigate(['/quran-translation-details', {
         name: name,
         chapterId: chapterId,
         revelation: revelation,
         Ayah: Ayah
       }])
     }
   
     // select language
     goLang(){
       this.router.navigate(['/language'])
     }
}