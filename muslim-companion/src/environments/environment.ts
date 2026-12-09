// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  api: {
    CALENDAR_URL: 'http://api.aladhan.com/v1/',
    PRAYERTIME_URL: 'https://api.pray.zone/v2/times/today.json?',
    PRAYER_URL: 'http://api.aladhan.com/v1/hijriCalendar?',
    QURAN_ARABIC_URL: 'http://api.alquran.cloud/surah',
    QURAN_TRANSLATION: 'https://api.quran.com/api/v4/',
    QURAN_TRANSLATIONS_CHAPTERS: 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1',
    HADITH_URL: 'https://ahadith-api.herokuapp.com/api',
    NAME_ALLAH_URL:'http://api.aladhan.com/asmaAlHusna',
    CALENDAR_API: 'http://api.aladhan.com/v1/gToHCalendar',
    CALENDAR_EVENT_API: 'http://api.aladhan.com/v1/hToG?date', //=14-02-1436
    POSTS_URL: 'https://deenislam.herokuapp.com', //'http://localhost:3000',
    key: 'MTI2ODFjZjEtZDBlZC00ODNjLWI4MWMtOTNjNTEyZjQ1OGY2',
    bannerAdId: 'ca-app-pub-9209836151331344/4778171424',
    interstitialAdId: 'ca-app-pub-9209836151331344/8525844746',
    rewardedAdId: '',
  },
  
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
