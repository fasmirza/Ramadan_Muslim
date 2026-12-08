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
import { LoadingController, ModalController } from '@ionic/angular';

@Component({
  selector: 'app-quran-options',
  templateUrl: './quran-options.page.html',
  styleUrls: ['./quran-options.page.scss'],
})
export class QuranOptionsPage implements OnInit {

  public loading

  constructor(public router: Router,
     public loadingCtrl: LoadingController,
     public modalCtrl: ModalController) { }

  ngOnInit() {}

  close(){
    this.modalCtrl.dismiss()
  }

  // select audio Quran
  async audioQuran(){
    this.loading = await this.loadingCtrl.create({
      cssClass: 'my-custom-class',
      message: 'Please wait...',
      duration: 2000
    });
    this.router.navigate(['/tabs/quran-audio'])
    await this.loading.present();
    this.modalCtrl.dismiss()
  }

  // select translation Quran
  async translaationQuran(){
    this.loading = await this.loadingCtrl.create({
      cssClass: 'my-custom-class',
      message: 'Please wait...',
      duration: 2000
    });
    this.router.navigate(['/quran-translation'])
    await this.loading.present();
    this.modalCtrl.dismiss()
  }

  // select Quran by Juz
  async juzQuran(){
    this.loading = await this.loadingCtrl.create({
      cssClass: 'my-custom-class',
      message: 'Please wait...',
      duration: 2000
    });
    this.router.navigate(['/juz'])
    await this.loading.present();
    this.modalCtrl.dismiss()
  }

 
 

}
