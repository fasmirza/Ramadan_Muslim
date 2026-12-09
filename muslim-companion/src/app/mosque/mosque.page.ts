/*
  Authors : Craft Software System
  Website : https://craftsofts.com/
  App Name : Muslim Companion - ionic 6 Quran, Hadith and Prayer Application
  Created : 20-April-2022
  This App Template Source code is licensed as per the
  terms found in the Website https://craftsofts/license
  Copyright © 2021-present Craft Software System.
*/

import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Geolocation } from '@capacitor/geolocation';
import { ModalController } from '@ionic/angular';
import { MosqueModalPage } from '../mosque-modal/mosque-modal.page';
import { isPlatform } from '@ionic/angular';
import { environment } from 'src/environments/environment';
import {
   AdMob, 
   AdOptions, 
   BannerAdOptions, 
   BannerAdPosition, 
   BannerAdSize } from '@capacitor-community/admob';

// --- google local variable ---
//declare var google;
declare var google: any;
let position;

@Component({
  selector: 'app-mosque',
  templateUrl: './mosque.page.html',
  styleUrls: ['./mosque.page.scss'],
})
export class MosquePage implements OnInit {

  public name = 'Mosque';
  public nickname = 'mosque';
  public currentPos;
  // --- array to hold places ---
  public places: Array<any>;
  // --- map variable ---
  public map: any;
  public placesList: any;
  public end : any;
  public start :any;
  public img = 'assets/mosque.png';
  @ViewChild('map', {static: true}) mapElement: ElementRef;
  @ViewChild('directionsPanel', {static: true}) directionsPanel: ElementRef;
  public anyAdress: any;
  public location: any;
  public lat: number;
  public long: number;
  public dummyData = Array(1);

  constructor(
    public router: Router,
    public modalCtrl: ModalController
    ) {}

    ionViewDidEnter(){
      this.getUserPosition()
      setTimeout(()=> {
        this.bannerAds();
        this.showInterstitial();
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

    async hideBanner(){
     await AdMob.hideBanner();
    }

    ionViewWillLeave(){
      this.hideBanner()
    }

    async showInterstitial(){
      const adId = isPlatform('ios') ? 'ios-ad-id' : `${environment.api.bannerAdId}`;
      const options: AdOptions = {
        adId, 
       // isTesting: true,
      }
       await AdMob.prepareInterstitial(options);
       await AdMob.showInterstitial();
    }


  // Refresh page
  doRefresh(event: any) {
    this.ionViewDidEnter();
    console.log('Begin async operation');
    setTimeout(() => {
      console.log('Async operation has ended');
      event.target.complete();
    }, 1000);
  }
  
  ngOnInit() {
    this.ionViewDidEnter();
    this.currentLocation();
  }

  // method to get user position
  async getUserPosition() {
    await Geolocation.getCurrentPosition().then((pos) => {
      position = pos;
      this.currentPos = position;
      this.start = new google.maps.LatLng(pos.coords.latitude, pos.coords.longitude);
      this.addMap(pos.coords.latitude, pos.coords.longitude);
    });
    
  }

  // method to create the map
  addMap(latitude: number, longitude: number) {
    let latLng = new google.maps.LatLng(latitude, longitude);
    let mapOptions = {
      center: latLng,
      zoom: 17,
      mapTypeId: google.maps.MapTypeId.ROADMAP,
      //disableDefaultUI: true
    } 

    this.map = new google.maps.Map(this.mapElement.nativeElement, mapOptions);
    this.getMosques(latLng).then((results: Array<any>) => {
      this.places = results;
      let nearby_places = [];
      for (let i = 0; i < results.length; i++) {
        this.createMarker(results[i]);
          let photo = this.img
          if (results[i].photos) {
            let photos_list = results[i].photos;
            photo = photos_list[0].getUrl({ 'maxWidth': 150, 'maxHeight': 150 })
            console.log(photo)
          }

          console.log(results[i].geometry.location.lng(), results[i].geometry.location.lat())
          let lat = results[i].geometry.location.lat()
          let lng = results[i].geometry.location.lng()

          let units = 'm';
          let earthRadius = {
            miles: 3958.8,
            m: 6378137
          };

          let R = earthRadius[units];
          let lat1 = latitude;
          let lon1 = longitude;
          let lat2 = lat;
          let lon2 = lng;

          let dLat = (lat2 - lat1) * (Math.PI / 180);
          let dLon = (lon2 - lon1) * (Math.PI / 180);;
          let a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos((lat1) * (Math.PI / 180)) * Math.cos((lat2) * (Math.PI / 180)) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
          let c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
          let d = Math.round((R * c));
          console.log(d)

          let place_object = {
            name: results[i].name,
            distance: d,
            photo: photo,
            latitude: lat,
            longitude: lng,
            vicinity: results[i].vicinity,
            address: results[i].formatted_address,
            formatted_number: results[i].formatted_number,
          }

          //this.placesList.push(results[i].name, d, photo
          nearby_places.push(place_object)
          this.placesList = nearby_places
          this.dummyData = [];
 
      }
      //this.placesList = nearby_places
    }, (status) => console.log(status));

    this.addMarker();
  }  


  // method to add a marker
  addMarker() {
    let marker = new google.maps.Marker({
      map: this.map,
      animation: google.maps.Animation.DROP,
      position: this.map.getCenter(),
      icon: {
        url: "http://maps.google.com/mapfiles/ms/icons/green-dot.png"
      }
    });

    let content = "<h5> You are here ! </h5>";
    let infoWindow = new google.maps.InfoWindow({
      content: content
    });

    google.maps.event.addListener(marker, 'click', () => {
      infoWindow.open(this.map, marker);
    });

  }

  // get the list of Mosques
  getMosques(latLng: any) {
    var service = new google.maps.places.PlacesService(this.map);
    let request = {
      location: latLng,
      radius: 1000,
      keyword: [this.nickname],
      types: [this.nickname]
    };
    return new Promise((resolve, reject) => {
      service.nearbySearch(request, function (results, status) {
        if (status === google.maps.places.PlacesServiceStatus.OK) {
          resolve(results);

        } else {
          reject(status);
        }

      });

    });
  }

   // method to mark returned places
   createMarker(place: any) {
    let marker = new google.maps.Marker({
      map: this.map,
      animation: google.maps.Animation.DROP,
      position: place.geometry.location,
      icon: { url: 'assets/mark.png', scaledSize: new google.maps.Size(50, 50) }

    });

    // --- method to create marker on the located branches ---
    this.end = place.vicinity;
    let content = place.name +  place.vicinity ;
    let infoWindow = new google.maps.InfoWindow({
      content: content, 
    });

    google.maps.event.addListener(marker, 'click', () => {
      infoWindow.open(this.map, marker);
      //this.launchNav(place.vicinity);
      function initMap() {
        var map = new google.maps.Map(document.getElementById('map'), {
          zoom: 7,
        });

        var marker = new google.maps.Marker({
          map: map,
          title: 'Click to zoom'
        });

        map.addListener('center_changed', function () {
          // 3 seconds after the center of the map has changed, pan back to the marker.
          window.setTimeout(function () {
            map.panTo(marker.getPosition());
          }, 3000);
        });

        marker.addListener('click', function () {
          map.setZoom(8);
          map.setCenter(marker.getPosition());
        });
      }
    });
  }

  async launchNav(item) {
    const modal = await this.modalCtrl.create({
      component: MosqueModalPage,
      componentProps: {photo: item.photo, name: item.name, address: item.vicinity, distance: item.distance, lat: item.latitude, lng: item.longitude},
      breakpoints: [0, 0.3, 0.5, 0.8],
      initialBreakpoint: 1.0
    });
    await modal.present();
  }

async currentLocation(){
  //Location sharing function
  await Geolocation.getCurrentPosition().then((data) => {  
  //geolocation detect the latitude and Longitude
  //Then google geocoder convert the latitude and longitude to address
    let latLng = new google.maps.LatLng(data.coords.latitude, data.coords.longitude);
    let geocoder = new google.maps.Geocoder;
    this.lat = data.coords.latitude;
    this.long = data.coords.longitude;
       var request = {
        latLng: latLng,
       };
    geocoder.geocode(request, (results, status)=>{
      //console.log(JSON.parse(results));
       if (status == google.maps.GeocoderStatus.OK) {
         if (results[1]) {
           console.log(results[1]);
          //the formatted address is gotten
          //this.anyAdress = results[1].formatted_address;
            this.anyAdress = results[1].formatted_address;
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
   })
 }

}