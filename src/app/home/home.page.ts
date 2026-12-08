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
import { ActionSheetController, AlertController, ModalController, Platform } from '@ionic/angular';
import * as moment from 'moment';
import { Geolocation } from '@capacitor/geolocation';
import { QuranOptionsPage } from '../quran-options/quran-options.page';
import { TranslateService } from '@ngx-translate/core';
import { Storage } from '@ionic/storage-angular';
import { isPlatform } from '@ionic/angular';
import { environment } from 'src/environments/environment';
import {
   AdMob, 
   AdOptions, 
   BannerAdOptions, 
   BannerAdPosition, 
   BannerAdSize } from '@capacitor-community/admob';


declare var google: any;


@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePage implements OnInit {

  public color: any;
  public gregorian;
  public islamicDate;
  public monthNames = ["January", "Febuary", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
  ];
  public newIslamicDate = "calculando data...";
  public adj;
  public h;
  public m;
  public todayTime;
  public lat;
  public long;
  public anyAdress: any;
  
 
  constructor(
    private platform: Platform,
    public actionSheetCtrl: ActionSheetController,
    public alertCtrl: AlertController,
    public translate: TranslateService,
    public storage: Storage,
    public modalCtrl: ModalController,
    public alertController: AlertController,
    public router: Router) { 
      this.actualTimeMethods();
      this.currentLocation();
      this.initialize()
    }

    

    async initialize(){
      const {status} = await AdMob.trackingAuthorizationStatus();
      console.log(status)
      if(status === 'notDetermined'){
        console.log('Display information before ads load first time')
        // AdMob plugin v5+ moved this out of initialize() options (iOS only; no-op on Android)
        await AdMob.requestTrackingAuthorization();
      }
      AdMob.initialize({
        //testingDevices: [],
        initializeForTesting: true,
      })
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
        position: BannerAdPosition.TOP_CENTER,
        margin: 0,
        //isTesting: true,
      }
       await AdMob.showBanner(options);
    }

    async hideBanner(){
     await AdMob.hideBanner();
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

    ngOnInit() {}

    /*async showBanner(){
      const options: BannerAdOptions = {
        adId: environment.api.bannerAdId, // demo ad unit id,
        adSize: BannerAdSize.BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        isTesting: true,
      };
      await AdMob.showBanner(options);
    };

    async showInterstitial(){
      const options: AdOptions = {
        adId: environment.api.interstitialAdId, // demo ad unit id
        isTesting: true,
      };
      await AdMob.prepareInterstitial(options);
      await AdMob.showInterstitial();
    };*/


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

    ionViewWillEnter() {
      setTimeout(() => {
        this.color = localStorage.getItem('color')
      }, 3000);
      setInterval(() => {
        this.todayTime = moment().format('LTS')
      }, 1000);
    }

    
    //navigate to prayer tabs
    goSalat(){
      this.router.navigate(['/tabs/prayer'])
    }

    //navigate to hijra Calendar
    goCalendar(){
      this.router.navigate(['/hijra'])
    }

    async open() {
      const modal = await this.modalCtrl.create({
        component: QuranOptionsPage,
        cssClass: 'myModal',
        //breakpoints: [0, 0.3, 0.5, 0.8],
        breakpoints: [0, 0.3, 0.4, 0.6],
        initialBreakpoint: 0.3
      });
      await modal.present();
    }


    //navigate to Hadiths
    ViewHadith(){
      this.router.navigate(['/hadiths'])
    }

    //navigate to tasbah
    goTashbah(){
      this.router.navigate(['/tasbah'])
    }

    //navigate to qibla direction
    goQibla(){
      this.router.navigate(['/qibla'])
    }

    //navigate to weather page
    goWeather(){
      this.router.navigate(['/weather'])
    }

    // navigate to support page
    goSupport(){
      this.router.navigate(['/contact'])
    }

    // navigate to community
    goCommunity(){
      this.router.navigate(['/community'])
    }

    //navigate to nearby mosque
    goMosque(){
      this.router.navigate(['/mosque'])
    }

    //navigate to prayer (Dua)
    goDua(){
      this.router.navigate(['/duas'])
    }
  
    //navigate to prayer Allah page
    ViewAllah(){
      this.router.navigate(['/allah'])
    }

    //pull to refresh
    doRefresh(ev) {
      setTimeout(() => {
        ev.target.complete();
      }, 2000);
    }

    async currentLocation(){
      //Location sharing function 
      //geolocation detect the latitude and Longitude
      //Then google geocoder convert the latitude and longitude to address
      const coordinates = await Geolocation.getCurrentPosition();
      console.log('Current position:', coordinates);
      let latLng = new google.maps.LatLng(coordinates.coords.latitude, coordinates.coords.longitude);
      let geocoder = new google.maps.Geocoder;
      this.lat = coordinates.coords.latitude;
      this.long = coordinates.coords.longitude;
      var request = {latLng: latLng};
        geocoder.geocode(request, (results, status)=>{
          //console.log(JSON.parse(results));
           if (status == google.maps.GeocoderStatus.OK) {
             if (results[1]) {
               console.log(results[1]);
              //the formatted address is gotten
                this.anyAdress = results[0].formatted_address;
                console.log(this.anyAdress)
              }
            if (results[0]) {
                console.log(results[0]);
            } else {
                 console.log("Results not available");
             }
           }
            else {
                 console.log("Geocoder failed due to: ", status);
            }
        })
      }
  

}
