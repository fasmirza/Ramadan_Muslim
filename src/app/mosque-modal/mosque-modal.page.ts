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
import { NavParams } from '@ionic/angular';

@Component({
  selector: 'app-mosque-modal',
  templateUrl: './mosque-modal.page.html',
  styleUrls: ['./mosque-modal.page.scss'],
})
export class MosqueModalPage  {

  public photo: any;
  public name: any;
  public address: any;
  public distance: any;
  public lng: any;
  public lat: any;

  constructor(public navParam: NavParams) { 
    this.photo = this.navParam.get('photo')
    this.name = this.navParam.get('name')
    this.address = this.navParam.get('address')
    this.distance = this.navParam.get('distance')
    this.lat = this.navParam.get('lat')
    this.lng = this.navParam.get('lng')
  }

  // navigate to mosque direction on google map
  navigate(){
    var url = "google.navigation:q="+this.lat+","+this.lng;
    window.open(url,"_blank");
  }

}
