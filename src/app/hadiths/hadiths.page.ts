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
import { RestApiProvider } from '../services/rest_api.provider';
import { RootBookObject } from '../models/hadith';
import { isPlatform } from '@ionic/angular';
import { environment } from 'src/environments/environment';
import {
   AdMob, 
   AdOptions, 
   BannerAdOptions, 
   BannerAdPosition, 
   BannerAdSize } from '@capacitor-community/admob';

@Component({
  selector: 'app-hadiths',
  templateUrl: './hadiths.page.html',
  styleUrls: ['./hadiths.page.scss'],
})
export class HadithsPage implements OnInit {

  //public languageList: HadithModel;
  public lang = 'en';
  public bookList: RootBookObject;
  public dummyData = Array(1);
  public collectionList: any = [];

  constructor(public restApiProvider: RestApiProvider, public router: Router) { }

  ngOnInit() {
    // get hadiths books
    this.restApiProvider.hadithCollections().subscribe((response:Array<any>) => {
      console.log('COLLECTIONS', response);
      this.collectionList = response;
      this.dummyData = [];
    })
  }

  // get hadiths details
  viewHadith(name, title){
    this.router.navigate(['/hadith-details', {
      title: title,
      name: name
    }])
  }

  ionViewDidEnter(){
      setTimeout(()=> {
        this.bannerAds();
        this.showInterstitial();
      }, 4000)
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

}