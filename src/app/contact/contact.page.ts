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
import { Browser } from '@capacitor/browser';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.page.html',
  styleUrls: ['./contact.page.scss'],
})
export class ContactPage implements OnInit {

  constructor() { }

  ngOnInit() {
  }

  // email
  openEmail(){
    window.open("mailto: craftsoftsware@gmail.com",'_system');
  }

  // facebook
  async openFacebook(){
    await Browser.open({ url: 'http://facebook.com/craftsoftsware' });
  }

  // medium
  async openMedium(){
    await Browser.open({ url: 'http://medium.com/craftsoftsware' });
  }

  // website
  async openWebsite(){
    await Browser.open({ url: 'https://craftsofts.com/' });
  }

  // instagram
  async openInstagram(){
    await Browser.open({ url: 'http://instagram.com/craftsoftsware' });
  }

}
