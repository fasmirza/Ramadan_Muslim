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
import { duaList } from '../services/datas/duas';
import { isPlatform } from '@ionic/angular';
import { environment } from 'src/environments/environment';
import {
   AdMob, 
   AdOptions, 
   BannerAdOptions, 
   BannerAdPosition, 
   BannerAdSize } from '@capacitor-community/admob';

@Component({
  selector: 'app-duas',
  templateUrl: './duas.page.html',
  styleUrls: ['./duas.page.scss'],
})
export class DuasPage implements OnInit {

public duasList: Array<any> = duaList;

  constructor() { }

  ionViewDidEnter(){
    setTimeout(()=> {
      this.bannerAds();
      this.showInterstitial();
    }, 4000)
  }

  async hideBanner(){
    await AdMob.hideBanner();
   }

   ionViewWillLeave(){
     this.hideBanner()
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
  

  ngOnInit() {}
}