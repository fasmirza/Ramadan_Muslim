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
import { ActivatedRoute, Router } from '@angular/router';
import { RestApiProvider } from '../services/rest_api.provider';

@Component({
  selector: 'app-hadith-details',
  templateUrl: './hadith-details.page.html',
  styleUrls: ['./hadith-details.page.scss'],
})
export class HadithDetailsPage implements OnInit {

  public title: any;
  public lang = 'en';
  public bookList: any = [];
  public name: any;
  public dummyData = Array(1);

  constructor(public route: ActivatedRoute, 
    public router: Router,
    public restApiProvider: RestApiProvider) {
    this.title = this.route.snapshot.paramMap.get('title');
    this.name = this.route.snapshot.paramMap.get('name')
   }

  ngOnInit() {
    // get collection of Hadiths
    this.name = this.route.snapshot.paramMap.get('name')
    this.restApiProvider.hadithCollection(this.name).subscribe((response:Array<any>) => {
      console.log('BOOKS', response);
      this.bookList = response;
      this.dummyData = []; 
    })
  }
  
  // navigate to hadith chapter details
  goBooksDetails(id, title){
    this.router.navigate(['/hadith-chapter-details', {
      id: id,
      name: this.name,
      title: title
    }])
  }
}