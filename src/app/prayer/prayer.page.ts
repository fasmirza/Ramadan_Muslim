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
import { RestApiProvider } from '../services/rest_api.provider';
import * as moment from 'moment';
import { AlertController, Platform } from '@ionic/angular';
import { RootObjectPrayerSalatTime } from '../models/prayer-salat.model';
import { RootObjectCalendar } from '../models/calendar.model';
import { Geolocation } from '@capacitor/geolocation';
import { isPlatform } from '@ionic/angular';
import { environment } from 'src/environments/environment';
import {
   AdMob, 
   AdOptions, 
   BannerAdOptions, 
   BannerAdPosition, 
   BannerAdSize } from '@capacitor-community/admob';

@Component({
  selector: 'app-prayer',
  templateUrl: './prayer.page.html',
  styleUrls: ['./prayer.page.scss'],
})
export class PrayerPage {

  // Salat Time Models
  public prayerSalat: RootObjectPrayerSalatTime
  public timeZone: any;
  public countryCode: any;
  // Hijra and Gregorian Models
  timeAndDate: any;
  public gregorian;
  
  public fajrAdhan: any;
  public dhuhrAdhan: any;
  public asrAdhan: any;
  public mogribAdhan: any;
  public ishaAdhan: any;

  public currentTime: any;
  public showDhur = false;
  public showFajr = false;
  public showAsr = false;
  public showMogrib = false;
  public showIsha = false;
  public timeformatInt: any;
  public juristic: any;

  public calendarData: RootObjectCalendar;
  salatList: any = [];
  prayerTime = []
  timesList = {}

  public islamicDate;
  public monthNames = ["January", "Febuary", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
  ];
  public newIslamicDate = "calculando data...";
  public adj;
  public h;
  public m;
  public todayTime;

  prayerTimeList

  constructor(
    public restApiProvider: RestApiProvider, 
    public alertCtrl: AlertController,
    public platform: Platform
    ) { 
      this.getPrayer();
      this.actualTimeMethods()
    }

    ionViewDidEnter(){
      setTimeout(()=> {
        this.showInterstitial()
      }, 4000)
    }

    async bannerAds(){
      const adId = isPlatform('ios') ? 'ios-ad-id' : `${environment.api.bannerAdId}`;
      const options: BannerAdOptions = {
        adId, 
        adSize: BannerAdSize.ADAPTIVE_BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        margin: 0,
        //isTesting: true,
      }
       await AdMob.showBanner(options);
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


    async getPrayer(){
      await Geolocation.getCurrentPosition().then((resp) => {
        if (resp) {
          console.log('resp,', resp, resp.coords.latitude, resp.coords.longitude);
          this.restApiProvider.prayerTimesDaily(resp.coords.latitude, resp.coords.longitude).subscribe((response) => {
            console.log(response)
            this.prayerTimeList = response
          })
        }
      });
      var d = new Date(); 
      this.currentTime = d.getHours(); // 8
      console.log('TIME', this.currentTime)
      this.fajrAdhan = 5
      this.dhuhrAdhan = 13
      this.asrAdhan = 15
      this.mogribAdhan = 18
      this.ishaAdhan = 19 

      if(this.fajrAdhan < this.currentTime &&  this.currentTime <= this.dhuhrAdhan){ // 1 < 14 ||  14 = 14
        this.showDhur = true
 
     } else if (this.currentTime <= this.asrAdhan && this.currentTime > this.dhuhrAdhan){ // 15 < 16 || 16 = 16
       this.showAsr = true
 
     } else if (this.currentTime <= this.mogribAdhan && this.currentTime > this.asrAdhan){ // 17 < 19 || 19 = 19
       this.showMogrib = true
 
     } else if (this.currentTime < this.ishaAdhan && this.currentTime > this.mogribAdhan){ // 19 < 20 || 20 = 20
       this.showIsha = true
                   
     } else if (this.currentTime >= this.ishaAdhan || this.fajrAdhan >= this.currentTime){     // 24 > 6
       this.showFajr = true;   
     } 
    }

   
    ionViewWillEnter() {
      setInterval(() => {
        this.timeAndDate = moment().format('LTS')
      }, 1000);
    }

    //Get hijra and gregorian calendar
    actualTimeMethods(){
      var data = new Date();
      this.h = data.getHours();
      this.m = data.getMinutes();
      if (this.h < 10) {
        this.h = "0" + this.h;
      }
      if (this.m < 10) {
         this.m = "0" + this.m;
      }
      console.log
      var temp = new Date(data.getFullYear(), data.getMonth(), data.getDate(), data.getSeconds(), data.getMilliseconds());
         if (data.getTime() >= temp.getTime()) {
           this.newIslamicDate = this.writeIslamicDate(Number(this.adj) + 1);
         } else {
           this.newIslamicDate = this.writeIslamicDate(this.adj);
         }
      var horaActual = this.h + ":"  + this.m;
      //this.timeForIslamicDateController();
      this.gregorian = data.getDate() + ' ' + this.monthNames[data.getMonth()] + ' ' + data.getFullYear(); 
    }

    writeIslamicDate(adjustment) {
      var iMonthNames = new Array("Muharram","Safar","Rabi'ul Awwal","Rabi'ul Akhir",
      "Jumadal Ula","Jumadal Akhira","Rajab","Sha'ban",
      "Ramadan","Shawwal","Dhul Qa'ada","Dhul Hijja");
      var iDate = this.userCalendar(adjustment);
      var outputIslamicDate = 
      // wdNames[iDate[4]] + ", " + 
      iDate[5] + " " + iMonthNames[iDate[6]] + " " + iDate[7];
      return outputIslamicDate;
    }

    gmod(n,m){
      return ((n%m)+m)%m;
    }

    userCalendar(adjust){
      var today = new Date();
      if(adjust) {
       var adjustmili = 1000*60*60*24*adjust; 
        var todaymili = today.getTime()+adjustmili;
        today = new Date(todaymili);
      }
     var day = today.getDate();
     var month = today.getMonth();
     var year = today.getFullYear();
      var m = month+1;
      var y = year;
      if(m<3) {
        y -= 1;
        m += 12;
      }
      var a = Math.floor(y/100.);
      var b = 2-a+Math.floor(a/4.);
      if(y<1583) b = 0;
      if(y==1582) {
        if(m>10)  b = -10;
        if(m==10) {
          b = 0;
          if(day>4) b = -10;
        }
      }
    
      var jd = Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+day+b-1524;
      b = 0;
      if(jd>2299160){
        a = Math.floor((jd-1867216.25)/36524.25);
        b = 1+a-Math.floor(a/4.);
      }

      var bb = jd+b+1524;
      var cc = Math.floor((bb-122.1)/365.25);
      var dd = Math.floor(365.25*cc);
      var ee = Math.floor((bb-dd)/30.6001);
      day =(bb-dd)-Math.floor(30.6001*ee);
      month = ee-1;
      if(ee>13) {
        cc += 1;
        month = ee-13;
      }
      year = cc-4716;
    
      if(adjust) {
        var wd = this.gmod(jd+1-adjust,7)+1;
      } else {
        wd = this.gmod(jd+1,7)+1;
      }
    
      var iyear = 10631./30.;
      var epochastro = 1948084;
      // var epochcivil = 1948085;
    
      var shift1 = 8.01/60.;
      
      var z = jd-epochastro;
      var cyc = Math.floor(z/10631.);
      z = z-10631*cyc;
      var j = Math.floor((z-shift1)/iyear);
      var iy = 30*cyc+j;
      z = z-Math.floor(j*iyear+shift1);
      var im = Math.floor((z+28.5001)/29.5);
      if(im==13) im = 12;
      var id = z-Math.floor(29.5001*im-29);
    
      var myRes = new Array(8);
    
      myRes[0] = day; //calculated day (CE)
      myRes[1] = month-1; //calculated month (CE)
      myRes[2] = year; //calculated year (CE)
      myRes[3] = jd-1; //julian day number
      myRes[4] = wd-1; //weekday number
      myRes[5] = id; //islamic date
      myRes[6] = im-1; //islamic month
      myRes[7] = iy; //islamic year
    
      return myRes;
    }
}
