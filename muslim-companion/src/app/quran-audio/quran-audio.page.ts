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
import { Router } from '@angular/router';
import { IonRange } from '@ionic/angular';
import { quranAudioLists } from '../services/datas/quran_audio';
import { isPlatform } from '@ionic/angular';
import { environment } from 'src/environments/environment';
import {
   AdMob, 
   AdOptions, 
   BannerAdOptions, 
   BannerAdPosition, 
   BannerAdSize } from '@capacitor-community/admob';


@Component({
  selector: 'app-quran-audio',
  templateUrl: './quran-audio.page.html',
  styleUrls: ['./quran-audio.page.scss'],
})
export class QuranAudioPage implements OnInit {

  @ViewChild("range", { static: false }) range: IonRange;
  //Current surah details
  public currSurah:string;
  public currRecital:string;
  public currImage:string;
  //toggle for play/pause button
  public isPlaying:boolean = false;
  //track of ion-range touch
  public isTouched:boolean = false;
  //progress bar value
  public progress:number = 0;
  //ion range texts
  public currSecsText:string;
  public durationText:string;
  //ion range value
  public currRangeTime:number;
  public maxRangeValue:number;

  //Current surah htmlaudio
  public currSurahAyah: HTMLAudioElement;
  //Upnext surah details
  public upNextImg:string;
  public upNextSurah:string;
  public upNextRecital:string;
  public toggleMini = false;
  public showSearch = false;
  img = "assets/quran.jpg"
  public quranAudioList: Array<any> = quranAudioLists;
  public reciterId: any;
  public relative_path = "abdurrahmaan_as-sudays";
  public ReciterName = "Abdul Rahman Ibn Abdul Aziz Al Sudais";
  public recitalImage = "assets/qari_sudais.jpg";
  // show searchbar
  public buttonClicked: boolean = false;
  term = '';

 
  constructor(public router: Router) {
    setInterval(() => {
      if (localStorage.getItem("reciterName")) {
        this.ReciterName = localStorage.getItem("reciterName");
      }
    }, 100);
    setInterval(() => {
      if (localStorage.getItem("reciterImage")) {
        this.recitalImage = localStorage.getItem("reciterImage");
      }
    }, 100);
    setInterval(() => {
      if (localStorage.getItem("relativepath")) {
        this.relative_path = localStorage.getItem("relativepath");
      }
    }, 100);
  }

  ionViewWillEnter() {
    setInterval(() => {
      if (localStorage.getItem("reciterName")) {
        this.ReciterName = localStorage.getItem("reciterName");
      }
    }, 100);
    setInterval(() => {
      if (localStorage.getItem("reciterImage")) {
        this.recitalImage = localStorage.getItem("reciterImage");
      }
    }, 100);
    setInterval(() => {
      if (localStorage.getItem("relativepath")) {
        this.relative_path = localStorage.getItem("relativepath");
      }
    }, 100);
  }

  ionViewDidEnter(){
    setTimeout(()=> {
      this.showInterstitial();
    }, 4000)
  }

  async showInterstitial(){
    const adId = isPlatform('ios') ? 'ios-ad-id' : `${environment.api.bannerAdId}`;
    const options: AdOptions = {
      adId, 
      //isTesting: true,
    }
     await AdMob.prepareInterstitial(options);
     await AdMob.showInterstitial();
  }
  

  ngOnInit(){
  
 }

  
  sToTime(t: any) {
    return this.padZero(parseInt(String((t / (60)) % 60))) + ":" +
      this.padZero(parseInt(String((t) % 60)));
  }

  padZero(v: any) {
    return (v < 10) ? "0" + v : v;
  }

  playSurah(name: string, url: string) {

    let link = `https://download.quranicaudio.com/quran/${this.relative_path}/${url}`;
    this.showSearch = false;
    if (this.currSurahAyah != null) {
      //If a surah plays,stop that
      this.currSurahAyah.pause();  
    }
    //open full player view
    document.getElementById("fullPlayer").style.bottom = "0px";
    //set current surah details
    this.currSurah = name;
    this.currRecital = this.ReciterName;
    this.currImage = this.recitalImage;
    //Current surah audio
    this.currSurahAyah = new Audio(link);
    this.currSurahAyah.play().then(() => {
      //Total surah duration
      this.durationText = this.sToTime(this.currSurahAyah.duration);
      //set max range value (important to show proress in ion-range)
      this.maxRangeValue = Number(this.currSurahAyah.duration.toFixed(2).toString().substring(0, 5));
      //set upnext surah
      //get current surah index
      var index = this.quranAudioList.findIndex(x => x.name == this.currSurah);
      //if current surah is the last one then set first song info for upnext song
      if ((index + 1) == this.quranAudioList.length) {
        this.upNextImg = this.recitalImage;
        this.upNextSurah = this.quranAudioList[0].name;
        this.upNextRecital = this.ReciterName; //this.quranAudioList[0].Recital;
      }
      //else set next surah info for upnext surah
      else {
        this.upNextImg = this.recitalImage;
        this.upNextSurah = this.quranAudioList[index + 1].name;
        this.upNextRecital = this.ReciterName; //this.quranAudioList[index + 1].Recital;
      }
      this.isPlaying = true;
    })
    this.currSurahAyah.addEventListener("timeupdate", () => {
      //update some infos as surah plays on
      //if ion-range not touched the do update 
      if (!this.isTouched) {
        //update ion-range value
        this.currRangeTime = Number(this.currSurahAyah.currentTime.toFixed(2).toString().substring(0, 5));
        //update current seconds text
        this.currSecsText = this.sToTime(this.currSurahAyah.currentTime);
        //update progress bar (in miniize view)
        this.progress = (Math.floor(this.currSurahAyah.currentTime) / Math.floor(this.currSurahAyah.duration));
        //if surah ends,play next surah
        if (this.currSurahAyah.currentTime == this.currSurahAyah.duration) {
          this.playNext();
        }
      }
    });
  }

  playNext() {
    // Play next Surah
    var index = this.quranAudioList.findIndex(x => x.name == this.currSurah);
    if ((index + 1) == this.quranAudioList.length) {
      this.playSurah(this.quranAudioList[0].name, this.quranAudioList[0].url);
    }
    else {
      var nextIndex = index + 1;
      this.playSurah(this.quranAudioList[nextIndex].name, this.quranAudioList[nextIndex].url);
    }
  }


  public showsearchbar() {
    this.buttonClicked = !this.buttonClicked;
  }

  showReciters(){
    this.router.navigate(['/reciters'])
  }

  playPrev() {
    // Play Previous Surah
    var index = this.quranAudioList.findIndex(x => x.name == this.currSurah);
    if (index == 0) {
      var lastIndex = this.quranAudioList.length - 1;
      this.playSurah(this.quranAudioList[lastIndex].name, this.quranAudioList[lastIndex].url);
    }
    else {
      var prevIndex = index - 1;
      this.playSurah(this.quranAudioList[prevIndex].name, this.quranAudioList[prevIndex].url);
    }
  }

  touchStart() {
    this.isTouched = true;
    this.currRangeTime = Number(this.range.value);
  }

  touchMove() {
    this.currSecsText = this.sToTime(this.range.value);
  }

  touchEnd() {
    this.isTouched = false;
    this.currSurahAyah.currentTime = Number(this.range.value);
    this.currSecsText = this.sToTime(this.currSurahAyah.currentTime)
    this.currRangeTime = Number(this.currSurahAyah.currentTime.toFixed(2).toString().substring(0, 5));
    if (this.isPlaying) {
      this.currSurahAyah.play();
    }
  }

  maximize() {
    document.getElementById("fullPlayer").style.bottom = "0px";
    //document.getElementById("miniPlayer").style.bottom = "-100px";
    this.toggleMini = false
  }

  minimize() {
    document.getElementById("fullPlayer").style.bottom = "-1000px";
    //document.getElementById("miniPlayer").style.bottom = "0px";
    this.toggleMini = true;
    this.showSearch = true;
  }

  pause() {
    this.currSurahAyah.pause();
    this.isPlaying = false;
  }

  play() {
    this.currSurahAyah.play();
    this.isPlaying = true;
  }

  cancel() {
    document.getElementById("fullPlayer").style.bottom = "-1000px";
    //document.getElementById("miniPlayer").style.bottom = "-100px";
    this.currImage = "";
    this.currSurah = "";
    this.currRecital = "";
    this.progress = 0;
    this.currSurahAyah.pause();
    this.isPlaying = false;
    this.toggleMini = false
    this.showSearch = true;
  }
}
