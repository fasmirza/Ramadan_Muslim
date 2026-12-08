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
import * as moment from 'moment';
import { RestApiProvider } from '../services/rest_api.provider';
import { RootObjectCalendar } from '../models/calendar.model';

@Component({
  selector: 'app-hijra',
  templateUrl: './hijra.page.html',
  styleUrls: ['./hijra.page.scss'],
})
export class HijraPage implements OnInit {

  public date: any;
  public calendarData: RootObjectCalendar;

  constructor(public restApiProvider: RestApiProvider) { }


  ngOnInit() {
    console.log(this.date);
    let gregorian = moment().format('DD-MM-YYYY');
    // Converting gregorian to Hijri Calendar
    this.restApiProvider.getCalendar(gregorian).subscribe(response => {
      // response for hijri & gregorian api
      console.log(response);
      this.calendarData = response;
   })
  }

  pickDate(){
    console.log(this.date);
    let gregorian = moment(this.date).format('DD-MM-YYYY');
    // Converting gregorian to Hijri Calendar
    this.restApiProvider.getCalendar(gregorian).subscribe(response => {
      // response for hijri & gregorian api
      console.log(response);
      this.calendarData = response;
   })
  }

}
