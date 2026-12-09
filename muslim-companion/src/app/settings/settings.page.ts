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
import { ToastController } from '@ionic/angular';
import { LocalNotifications } from '@capacitor/local-notifications';
import { DatesService } from '../services/dates.service';
import { LangService } from '../services/lang.service';
import { TranslateService } from '@ngx-translate/core';
import { HADITH_LANGS, HadithLang, HadithService } from '../services/hadith.service';
import { AZAN_SOUNDS, NotificationService, NotificationSettings } from '../services/notification.service';
import { CALCULATION_METHODS, PRAYER_KEYS, PRAYER_NAMES, PrayerTimesService } from '../services/prayer-times.service';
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
  public color = "#3A7CA5";
  public name = "Ocean";
  public languageName = "English"

  methods = CALCULATION_METHODS;
  prayerKeys = PRAYER_KEYS;
  prayerNames = PRAYER_NAMES;
  /** Any non-Friday, so the Dhuhr row says Dhuhr rather than Jumu'ah. */
  monday = new Date(2024, 0, 1);
  showContent = true;
  sounds = AZAN_SOUNDS;
  hadithLangs = HADITH_LANGS;
  notif: NotificationSettings;
  notifPermission = true;
  exactAllowed = true;
  locating = false;
  hijriAdjust = 0;
  hijriPreview = '';
  hadithLang: HadithLang;

  constructor(
    public platform: Platform,
    public router: Router,
    public storage: Storage,
    public modalCtrl: ModalController,
    public restApiProvider: RestApiProvider,
    public prayer: PrayerTimesService,
    public notifications: NotificationService,
    public dates: DatesService,
    public hadith: HadithService,
    private toast: ToastController,
    public lang: LangService,
    translate: TranslateService) {
      translate.onLangChange.subscribe(() => {
        this.hijriPreview = this.dates.hijriLocal();
        this.showContent = false;
        setTimeout(() => (this.showContent = true));
      });
      this.notif = this.notifications.settings;
      this.hijriAdjust = this.dates.hijriAdjust;
      this.hijriPreview = this.dates.hijriLocal();
      this.hadithLang = this.hadith.language;
    }

  async checkNotificationState() {
    try {
      this.notifPermission = (await LocalNotifications.checkPermissions()).display === 'granted';
      this.exactAllowed = await this.notifications.exactAlarmsAllowed();
    } catch (e) {
      // web preview
    }
  }

  async askPermission() {
    this.notifPermission = await this.notifications.requestPermission();
    await this.notifications.reschedule();
    this.checkNotificationState();
  }

  async openExact() {
    await this.notifications.openExactAlarmSetting();
  }

  async refreshLocation() {
    this.locating = true;
    await this.prayer.refreshLocation();
    this.locating = false;
    this.reschedule();
  }

  reschedule() {
    this.notifications.reschedule();
  }

  saveNotif() {
    this.notifications.saveSettings(this.notif);
  }

  setHadithTime(ev: any) {
    if (ev.target.value) {
      this.notif.hadith.time = ev.target.value;
      this.saveNotif();
    }
  }

  setHadithLang(lang: HadithLang) {
    this.hadithLang = lang;
    this.hadith.language = lang;
    this.reschedule();
  }

  setHijriAdjust(days: number) {
    this.hijriAdjust = days;
    this.dates.hijriAdjust = days;
    this.hijriPreview = this.dates.hijriLocal();
    this.reschedule();
  }

  async testNotification() {
    const ok = await this.notifications.testAzan(this.notif.azan.fajr.sound);
    const t = await this.toast.create({
      message: this.lang.t(ok ? 'Azan notification in 5 seconds…' : 'Notifications are not allowed'),
      duration: 2000,
    });
    t.present();
  }

    ionViewDidEnter(){
      this.checkNotificationState();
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
      text: this.lang.t('An Islamic App, Quran, Prayer and Community'),
      url: 'https://play.google.com/store/apps/details?id=com.sizzlingfunworld.quranhadith',
      dialogTitle: this.lang.t('Share with Friends and Family'),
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