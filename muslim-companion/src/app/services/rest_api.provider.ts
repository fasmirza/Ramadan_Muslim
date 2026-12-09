import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse, HttpRequest, HttpEvent  } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { retry, catchError } from 'rxjs/operators';
import { tap, map, switchMap } from 'rxjs/operators';
// Models
import { RootObjectCalendar } from 'src/app/models/calendar.model';
import { RootObjectQuranArabic } from 'src/app/models/quran_arabic_surah';
import { RootObjectJuz, RootObjectQuranChapters, RootTranslations, VerseTranslate } from 'src/app/models/quran_translation_chapter';
import { RootObjectQuranChapterInfo } from 'src/app/models/quran_chapter_info';
import { RootObjectVerse } from 'src/app/models/verse.model';
import { RootObjectLanguages } from 'src/app/models/language.model';
import { QuranInfo } from 'src/app/models/quran-info';
import { HadithModel, RootBookObject, RootBookObjectChapter, RootBookObjectChapterDetails, RootAllahNames } from 'src/app/models/hadith';
import { RootObjectCalendarDate } from 'src/app/models/calendar-date';
import { RootObjectPrayerSalatTime } from 'src/app/models/prayer-salat.model';
import { RootObjectAllah } from 'src/app/models/allah';
import { environment } from 'src/environments/environment';


@Injectable({
  providedIn: 'root'
})
export class RestApiProvider {

    // Api path
    public NumberArray = 99;
    public noList = []
    base = 'https://api.m3o.com/v1/sunnah'
    book = 'bukhari'
    limit = 1
    page = 2 
    prayurl = 'http://api.aladhan.com/v1/calendar?'

  
  constructor(private http: HttpClient) {
    this.noList = Array.from({length: this.NumberArray}, (_, index) => index + 1);
   }

  // Http Options
  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  hadithCollections(){  
    let body = {
      //"collections": [],
     }
    const header = {
      headers: new HttpHeaders()
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${environment.api.key}`)
    };

    return this.http.post('https://api.m3o.com/v1/sunnah/Collections', body, header);
    }

    prayerTimesDaily(latitude, longitude){  
      let body = {
        "latitude": `${latitude}`,
        "longitude": `${longitude}`,
       }
      const header = {
        headers: new HttpHeaders()
          .set('Content-Type', 'application/json')
          .set('Authorization', `Bearer ${environment.api.key}`)
      };
  
      return this.http.post('https://api.m3o.com/v1/prayer/Times', body, header);
    }


  hadithCollection(collection){  
    let body = {
      "collection": `${collection}`,
     }
    const header = {
      headers: new HttpHeaders()
        .set('Content-Type', 'application/json')
        .set('Authorization', `Bearer ${environment.api.key}`)
    };

    return this.http.post('https://api.m3o.com/v1/sunnah/Books', body, header);
    }

    hadithDetails(collection, book){  
      let body = {
        "collection": `${collection}`,
        "book": `${book}`,
       }
      const header = {
        headers: new HttpHeaders()
          .set('Content-Type', 'application/json')
          .set('Authorization', `Bearer ${environment.api.key}`)
      };
  
      return this.http.post('https://api.m3o.com/v1/sunnah/Hadiths', body, header);
      }


  // Handle API errors
  handleError(error: HttpErrorResponse) {
    if (error.error instanceof ErrorEvent) {
      // A client-side or network error occurred. Handle it accordingly.
      console.error('An error occurred:', error.error.message);
    } else {
      // The backend returned an unsuccessful response code.
      // The response body may contain clues as to what went wrong,
      console.error(
        `Backend returned code ${error.status}, ` +
        `body was: ${error.error}`);
    }
    // return an observable with a user-facing error message
    return throwError(
      'Something bad happened; please try again later.');
  };

  // get response from prayer time API
  prayerTimes(lat: number, long: number, timeformat: number, juristic: number): Observable<RootObjectPrayerSalatTime>{
    let url = `${environment.api.PRAYERTIME_URL}longitude=${long}&latitude=${lat}&elevation=333&timeformat=${timeformat}&juristic=${juristic}`;
    return this.http
    .get<RootObjectPrayerSalatTime>(url)
    .pipe(
      retry(2),
      catchError(this.handleError)
    )
  }


  // get response from gregorian to hijri calendar
  getCalendar(gregorian): Observable<RootObjectCalendar> {
    return this.http
      .get<RootObjectCalendar>(`${environment.api.CALENDAR_URL}gToH?date=${gregorian}`)
      .pipe(
        retry(2),
        catchError(this.handleError)
      )
  }

  getSalatul(lng, lat){
    let url = `https://api.pray.zone/v2/times/today.json?longitude=${lng}&latitude=${lat}&elevation=333`
    return this.http
      .get<RootObjectPrayerSalatTime>(url)
      .pipe(
        retry(2),
        catchError(this.handleError)
      )
  }

  // get quran arabic surah
  getArabicChapter(): Observable<RootObjectQuranArabic> {
    return this.http
      .get<RootObjectQuranArabic>(`${environment.api.QURAN_ARABIC_URL}`)
      .pipe(
        retry(2),
        catchError(this.handleError)
      )
  }

  // get quran translation Chapter
  getChapter(language): Observable<RootObjectQuranChapters> {
    return this.http
      .get<RootObjectQuranChapters>(`${environment.api.QURAN_TRANSLATION}chapters?language=${language}`)
      .pipe(
        retry(2),
        catchError(this.handleError)
      )
  }

  // Get surah information
  getChapterInfo(language, id): Observable<RootObjectQuranChapterInfo>{
    return this.http
    .get<RootObjectQuranChapterInfo>(`${environment.api.QURAN_TRANSLATION}chapters/${id}/info?language=${language}`)
    .pipe(
      retry(2),
      catchError(this.handleError)
    )
 } 

 // get translation details
 getVerseByChapter(id, language): Observable<RootObjectVerse>{
  return this.http
  .get<RootObjectVerse>(`${environment.api.QURAN_TRANSLATION}verses/by_chapter/${id}?language=${language}&words=true&page=1&per_page=10`)
  .pipe(
    retry(2),
    catchError(this.handleError)
   )
 } 

 // get language
 getLanguage(): Observable<RootObjectLanguages>{
  return this.http
  .get<RootObjectLanguages>(`${environment.api.QURAN_TRANSLATION}resources/languages`)
  .pipe(
    retry(2),
    catchError(this.handleError)
  )
 }

 getAllahName(): Observable<RootObjectAllah>{
  return this.http
  .get<RootObjectAllah>(`${environment.api.NAME_ALLAH_URL}/${this.noList}`)
  .pipe(
    retry(2),
    catchError(this.handleError)
   )
 }

 private handleErrors<T>(operation = 'operation', result?: T) {
  return (error: any): Observable<T> => {
    console.error(error);
    console.log(`${operation} failed: ${error.message}`);
    return of(result as T);
  };
 } 

 quranTranslaterationChapter(chapterNo, editionName): Observable<RootTranslations>{
   let url = `${environment.api.QURAN_TRANSLATIONS_CHAPTERS}/editions/${editionName}/${chapterNo}.json`
   return this.http
   .get<RootTranslations>(url)
   .pipe(
     retry(2),
     catchError(this.handleError)
   )
  }

  quranVerseTranslate(chapterNo, editionName, verseNo): Observable<VerseTranslate>{
    let url = `${environment.api.QURAN_TRANSLATIONS_CHAPTERS}/editions/${editionName}/${chapterNo}/${verseNo}.json`
    return this.http
    .get<VerseTranslate>(url)
    .pipe(
      retry(2),
      catchError(this.handleError)
    )
  }
  
  quranInfo(): Observable<QuranInfo>{
    let url = `${environment.api.QURAN_TRANSLATIONS_CHAPTERS}/info.json`
    return this.http
    .get<QuranInfo>(url)
    .pipe(
      retry(2),
      catchError(this.handleError)
    )
  }

  /*getHadithLanguage(): Observable<HadithModel>{
    let url = `${environment.api.HADITH_URL}/language`
    return this.http
    .get<HadithModel>(url)
    .pipe(
      retry(2),
      catchError(this.handleError)
    )
  }*/
  
  
  namesOfAllah(): Observable<RootAllahNames>{
     let url = `${environment.api.NAME_ALLAH_URL}`
     return this.http
     .get<RootAllahNames>(url)
     .pipe(
       retry(2),
       catchError(this.handleError)
     )
  }
  
  getCalendarYear(month, year): Observable<RootObjectCalendarDate> {
    let url = `${environment.api.CALENDAR_API}/${month}/${year}`
     return this.http
     .get<RootObjectCalendarDate>(url)
     .pipe(
       retry(2),
       catchError(this.handleError)
     )
  }

  getCalendarEvent(event): Observable<RootObjectCalendarDate> {
    let url = `${environment.api.CALENDAR_EVENT_API}=${event}`
     return this.http
     .get<RootObjectCalendarDate>(url)
     .pipe(
       retry(2),
       catchError(this.handleError)
     )
  }

  getJuzz(editionName, juzIndex): Observable<RootObjectJuz> {
    let url = `${environment.api.QURAN_TRANSLATIONS_CHAPTERS}/editions/${editionName}/juzs/${juzIndex}.json`
     return this.http
     .get<RootObjectJuz>(url)
     .pipe(
       retry(2),
       catchError(this.handleError)
     )
  }

}