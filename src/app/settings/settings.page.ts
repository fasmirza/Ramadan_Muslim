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
import { ModalController, Platform } from '@ionic/angular';
import { NavigationExtras, Router } from '@angular/router';
import { ColorThemePage } from '../color-theme/color-theme.page';
import { Share } from '@capacitor/share';
import { RestApiProvider } from '../services/rest_api.provider';
import { Storage } from '@ionic/storage-angular';
import { isPlatform } from '@ionic/angular';
import { environment } from 'src/environments/environment';
import {
   AdMob, 
   AdOptions, 
   BannerAdOptions, 
   BannerAdPosition, 
   BannerAdSize } from '@capacitor-community/admob';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
})
export class SettingsPage implements OnInit {

  timeformat = '1';
  juristic = '0';
  school = '3';
  public relative_path = "abdurrahmaan_as-sudays";
  public ReciterName = "Abdul Rahman Ibn Abdul Aziz Al Sudais";
  public reciterId: any;
  public recitalImage: any;
  public themenote: any;
  public color = "#009900";
  public name = "Pear";
  public languageName = "English"

  constructor(
    public platform: Platform,
    public router: Router,
    public storage: Storage,
    public modalCtrl: ModalController,
    public restApiProvider: RestApiProvider) {}

    ionViewDidEnter(){
      setTimeout(()=> {
        //this.bannerAds();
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

  async ngOnInit(){
    await this.storage.create();
    this.isThemeDark();

    setInterval(() => {
      if (localStorage.getItem("reciterName")) {
        this.ReciterName = localStorage.getItem("reciterName");
      }
    }, 100);

    setInterval(() => {
      if (localStorage.getItem("languageName")) {
        this.languageName = localStorage.getItem("languageName");
      }
    }, 100);
   
    setInterval(() => {
     if (localStorage.getItem("color")) {
       this.color = localStorage.getItem("color");
      }
    }, 100);

    setInterval(() => {
     if (localStorage.getItem("name")) {
       this.name = localStorage.getItem("name");
      }
    }, 100);

    this.storage.get('juristic').then((val) => {
      this.juristic = val;
     });
  }

  goLanguage(){
    this.router.navigate(['/language'])
  }

  goReport() {
    const navData: NavigationExtras = {
      queryParams: {
        from: 'report'
      }
    };
    this.router.navigate(['report'], navData);
  }

  async share(){
    await Share.share({
      title: 'DeenIslam',
      text: 'An Islamic App, Quran, Prayer and Community',
      url: 'https://play.google.com/store/apps/details?id=com.sizzlingfunworld.quranhadith',
      dialogTitle: 'Share with Friends and Family',
    });
  }

  rateUs(){}

  goSupport(){
    this.router.navigate(['/privacy'])
  }

  goContact(){
    this.router.navigate(['/contact'])
  }

  appLanguage(){
    this.router.navigate(['/language-app'])
  }

  ionViewWillEnter(){
    setInterval(() => {
      if (localStorage.getItem("reciterName")) {
        this.ReciterName = localStorage.getItem("reciterName");
      }
    }, 100);
    setTimeout(() => {
      this.isThemeDark();
     }, 3000); 
  }

  updateDarkMode(event: any){
    if(event.detail.checked){
      localStorage.setItem("themenote", this.themenote);
      document.body.setAttribute('color-theme', 'dark');
      event.stopImmediatePropagation();
      event.stopPropagation();
      event.preventDefault();
    } else {
      localStorage.removeItem("themenote");
      document.body.setAttribute('color-theme', 'light');
      event.stopImmediatePropagation();
      event.stopPropagation();
      event.preventDefault();
    }
  }

  async pickColor() {
    const modal = await this.modalCtrl.create({
      component: ColorThemePage,
      breakpoints: [0, 0.3, 0.5, 0.8],
      initialBreakpoint: 0.5
    });
    await modal.present();
  }

  // toggle check for theme
  isThemeDark(){
    var themenote = localStorage.getItem('themenote');
    if (themenote === null) {
        //console.log('was null setting to false');
        this.themenote = false;
      } else {
        this.themenote = JSON.parse(themenote)
      }
  }

  goReciter(){
    this.router.navigate(['/reciters'])
  }

  changeTime(event: any){
    console.log(event)
    localStorage.setItem('timeformat', this.timeformat)
  }

  changeJuristic(event: any){
    console.log(event)
    this.storage.set('juristic', this.juristic);
  }

  conventionTime(event: any){
    console.log(event)
    localStorage.setItem('school', this.school)
  }

}