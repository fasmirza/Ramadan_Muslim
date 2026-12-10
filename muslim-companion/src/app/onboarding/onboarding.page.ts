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
import { PrayerTimesService } from '../services/prayer-times.service';
import { NotificationService } from '../services/notification.service';
import { PermissionsService } from '../permissions/permissions.service';
import { TourService } from '../services/tour.service';
import { LanguageChoiceService } from '../services/language-choice.service';
import SwiperCore, { SwiperOptions, Keyboard, Pagination, EffectCube } from 'swiper';
// install Swiper modules
SwiperCore.use([Keyboard, Pagination]);

@Component({
  selector: 'app-onboarding',
  templateUrl: './onboarding.page.html',
  styleUrls: ['./onboarding.page.scss'],
})
export class OnboardingPage implements OnInit {

  public slideOpts: SwiperOptions = {};
  public firstOpening: any;

  constructor(
    private router: Router,
    private prayer: PrayerTimesService,
    private notifications: NotificationService,
    private permissions: PermissionsService,
    private tour: TourService,
    private languageChoice: LanguageChoiceService) { }

  ngOnInit() {
    this.animation();
    // check if onbording has been passed once
    var firstOpening = localStorage.getItem('firstOpening');
    if (firstOpening === null) {
        this.firstOpening = false;
      } else {
        this.firstOpening = JSON.parse(firstOpening)
      }
  }

  async goHome() {
    if (this.firstOpening = ! this.firstOpening || this.firstOpening == undefined) {
      localStorage.setItem("firstOpening", this.firstOpening);
      this.router.navigate(['/tabs/home']);
      // Show around first; the permission screen below would cover the tooltips.
      await this.tour.startOnce();
      // First run: ask for location (prayer times) and notifications (azan), then schedule.
      await this.permissions.askOnce();
      this.languageChoice.start();
      await this.notifications.reschedule();
      // Re-schedules again if the location turns out different (app.component.ts).
      await this.prayer.refreshLocation(false);
    }
  }

  animation() {
    this.slideOpts = {
      pagination: { clickable: true },
      keyboard: { enabled: true },
      effect: 'cube'
    };
  }

}
