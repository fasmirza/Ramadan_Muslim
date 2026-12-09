/*
  Authors : Craft Software System
  Website : https://craftsofts.com/
  App Name : Muslim Companion - ionic 6 Quran, Hadith and Prayer Application
  Created : 20-April-2022
  This App Template Source code is licensed as per the
  terms found in the Website https://craftsofts/license
  Copyright © 2021-present Craft Software System.
*/

import { Component, OnInit, OnDestroy } from '@angular/core';
import { DeviceOrientation, DeviceOrientationCompassHeading } from '@awesome-cordova-plugins/device-orientation/ngx';
import { Geolocation } from '@capacitor/geolocation';
import { Platform } from '@ionic/angular';
import { Subscription } from 'rxjs';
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
  selector: 'app-qibla',
  templateUrl: 'qibla.page.html',
  styleUrls: ['qibla.page.scss'],
})
export class QiblaPage implements OnInit, OnDestroy {
  //direction = Direction;
 // type = TransformationType;
  compassDegree: number;
  cardinalPosition: string;
  latCoords: number;
  lngCoords: number;
  currentLocation = null;
  deviceSubscription: Subscription;
  private kaabaLocation: {lat:number,lng:number} = {lat: 21.42276, lng: 39.8256687};
  public qiblaLocation = 0;

  constructor(
    private deviceOrientation: DeviceOrientation,
    private platform: Platform,
  ) {}

  ngOnInit() {
    this.platform.ready().then(() => {
      this.deviceCompassInfo();
      this.deviceLocation();
    });
  }

  ngOnDestroy() {
   this.deviceSubscription.unsubscribe();
  }

  deviceCompassInfo() {
    this.deviceSubscription = this.deviceOrientation.watchHeading().subscribe(
      (data: DeviceOrientationCompassHeading) => {
        this.rotateCompass(data.magneticHeading);
        this.compassDegree = Math.floor(data.magneticHeading);
        this.cardinalPosition = this.getCardinal(this.compassDegree);
        if (!!this.currentLocation) {
          const currentQibla = data.magneticHeading-this.getQiblaPosition();
          this.qiblaLocation = currentQibla > 360 ? currentQibla%360 : currentQibla;
          this.rotateCompass(this.qiblaLocation);
        }
      }
    );
  }

  async deviceLocation() {
    await Geolocation.getCurrentPosition().then((res)=> {
      this.latCoords = res.coords.latitude;
      this.lngCoords = res.coords.longitude;
      this.currentLocation = res;
    })
    
  }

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
  

  rotateCompass(deg) {
    (<HTMLElement>document.querySelector('#image')).style.transform = `rotate(${-deg}deg)`;
  }

  getQiblaPosition() {
    // Convert all geopoint degree to radian before jump to furmula
       const currentLocationLat = this.degreeToRadian(this.currentLocation.coords.latitude);
       const currentLocationLng = this.degreeToRadian(this.currentLocation.coords.longitude);
       const kaabaLocationLat = this.degreeToRadian(this.kaabaLocation.lat);
       const kaabaLocationLng = this.degreeToRadian(this.kaabaLocation.lng);
   
    // Use Basic Spherical Trigonometric Formula
    return this.radianToDegree(
      Math.atan2(
        Math.sin(kaabaLocationLng-currentLocationLng),
        (Math.cos(currentLocationLat) * Math.tan(kaabaLocationLat) - Math.sin(currentLocationLat) * Math.cos(kaabaLocationLng - currentLocationLng))
      )
    );

}

  /**
   * Convert from Radian to Degree
   * @param radian 
   */
  radianToDegree(radian: number) {
    return radian * 180 / Math.PI;
  }

  /**
   * Convert from Degree to Radian
   * @param degree 
   */
  degreeToRadian(degree: number) {
    return degree * Math.PI / 180;
  }

  getCardinal(angle) {
    const directions = 8;
    const degree = 360 / directions;
    angle = angle + degree / 2;

    if (angle >= 0 * degree && angle < 1 * degree) {
      return 'N';
    }
    if (angle >= 1 * degree && angle < 2 * degree) {
      return 'NE';
    }
    if (angle >= 2 * degree && angle < 3 * degree) {
      return 'E';
    }
    if (angle >= 3 * degree && angle < 4 * degree) {
      return 'SE';
    }
    if (angle >= 4 * degree && angle < 5 * degree) {
      return 'S';
    }
    if (angle >= 5 * degree && angle < 6 * degree) {
      return 'SW';
    }
    if (angle >= 6 * degree && angle < 7 * degree) {
      return 'W';
    }
    if (angle >= 7 * degree && angle < 8 * degree) {
      return 'NW';
    }

    return 'N';
  }
}