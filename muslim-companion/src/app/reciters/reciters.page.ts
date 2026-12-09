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
import { NavController, ToastController } from '@ionic/angular';
import { quranRecitersLists } from '../services/datas/reciters';

@Component({
  selector: 'app-reciters',
  templateUrl: './reciters.page.html',
  styleUrls: ['./reciters.page.scss'],
})
export class RecitersPage implements OnInit {

  public reciter: any;
  public quranRecitersLists: Array<any> = quranRecitersLists;

  constructor(public navCtrl: NavController,
    public toastCtrl: ToastController) { }

  ngOnInit() {
    if (localStorage.getItem("reciterId")) {
      this.reciter = localStorage.getItem("reciterId");
    } else {
      this.reciter = 1;
    }
  }
  
  // select reciter and store locally
  saveReciter(){
    console.log('next', this.reciter);
    const data = this.quranRecitersLists.filter(x => x.id === this.reciter);
    const item = data[0];
    //console.log(data);
    console.log(item.id, item.image, item.name, item.relative_path)
    localStorage.setItem('reciterName', item.name);
    localStorage.setItem('reciterImage', item.image);
    localStorage.setItem('relativepath', item.relative_path);
    let id = item.id.toString();
    localStorage.setItem('reciterId', id)
    this.createToaster("Setting save", "2000");
    this.navCtrl.pop();
  }

  // toast controller
  async createToaster(message, duration) {
    let toast = await this.toastCtrl.create({
      message: message,
      duration: duration
    });
    toast.present();
  }  

}
