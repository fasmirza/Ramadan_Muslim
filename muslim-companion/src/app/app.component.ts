import { Component, Inject, ViewChild } from '@angular/core';
import { AlertController, IonRouterOutlet, NavController, Platform } from '@ionic/angular';
import { Router } from '@angular/router';
import { SplashScreen } from '@capacitor/splash-screen';
import { TranslateService } from '@ngx-translate/core';
import { AppConfig, APP_CONFIG } from './app.config';
import { LanguageService } from './services/language.service';
import { Constants } from './models/language-constant';
import { APP_LANGUAGES } from './services/lang.service';
import { Storage } from '@ionic/storage-angular';
import { App } from '@capacitor/app';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';
import { PrayerTimesService } from './services/prayer-times.service';
import { NotificationService } from './services/notification.service';
import { TourService } from './services/tour.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html'
})
export class AppComponent {

  themenote: any;
  defaultColor = "#3A7CA5";
  @ViewChild(IonRouterOutlet, {static:true}) routerOutlet: IonRouterOutlet;
  firstOpening: any;
  public rtlSide = "left";

  //defaultname = ""
  constructor(
    private platform: Platform,
    public storage: Storage,
    public router: Router,
    public navCtrl: NavController,
    private translate: TranslateService,
    public alertCtrl: AlertController,
    @Inject(APP_CONFIG) public config: AppConfig,
    private languageService: LanguageService,
    private prayer: PrayerTimesService,
    private notifications: NotificationService,
    private tour: TourService,
  ) {
    this.initializeApp();
    this.isSeenOnboarding();
    this.languageService.getLanguageObservable().subscribe(value => {
      this.navCtrl.navigateRoot(['./']);
      this.globalize(value);
      // Notification texts are written at scheduling time, so redo them in the new language.
      this.notifications.reschedule();
    });
  }

  initializeApp() {
    this.hideSplashWhenDrawn();
    this.platform.ready().then(() => {
     setTimeout(() =>  {
       SplashScreen.hide();
      }, 200);
      this.startPrayerServices();
    });
    this.setStorage();
    this.isThemeDark();
    this.isColorTheme();
    let defaultLang = window.localStorage.getItem(Constants.KEY_DEFAULT_LANGUAGE);
    this.globalize(defaultLang);
    this.storage.set('juristic', '1');
  }

  /** Lets the animated splash (assets/splash.js) leave once the first page has content on screen. */
  private hideSplashWhenDrawn() {
    const started = Date.now();
    const check = setInterval(() => {
      const drawn = Array.from(document.querySelectorAll('ion-router-outlet .ion-page:not(app-tabs)'))
        .some(page => !page.classList.contains('ion-page-invisible') && page.textContent.trim() !== '');
      if (drawn || Date.now() - started > 15000) {
        clearInterval(check);
        setTimeout(() => (window as any).appSplash?.ready(), 300);
      }
    }, 100);
  }

  /**
   * Location, notification permission and the azan / hadith schedule. Runs at start-up and
   * whenever the app comes back to the foreground, so the schedule never runs dry.
   */
  private async startPrayerServices() {
    if (Capacitor.isNativePlatform()) {
      LocalNotifications.addListener('localNotificationActionPerformed', action => {
        const route = action.notification.extra?.route;
        if (route) {
          this.router.navigateByUrl(route);
        }
      });
      App.addListener('appStateChange', state => {
        if (state.isActive) {
          this.notifications.reschedule();
        }
      });
    }
    // No permission dialogs over the splash animation.
    await (window as any).appSplash?.done;
    // Ask once, after onboarding, so the first screen isn't a permission dialog.
    if (localStorage.getItem('firstOpening') !== null) {
      await this.tour.startOnce();
      await this.prayer.refreshLocation();
      await this.notifications.requestPermission();
    }
    await this.notifications.reschedule();
    // Re-schedule when the location changes (times move with it).
    let first = true;
    this.prayer.location$.subscribe(() => {
      if (!first) {
        this.notifications.reschedule();
      }
      first = false;
    });
  }

  // set app language
  globalize(languagePriority) {
    this.translate.setDefaultLang("en");
    let defaultLangCode = this.config.availableLanguages[0].code;
    this.translate.use(languagePriority && languagePriority.length ? languagePriority : defaultLangCode);
    this.setDirectionAccordingly(languagePriority && languagePriority.length ? languagePriority : defaultLangCode);
  }

  setDirectionAccordingly(lang: string) {
    this.rtlSide = APP_LANGUAGES.find(l => l.code === lang)?.rtl ? "rtl" : "ltr";
    document.documentElement.dir = this.rtlSide;
    document.documentElement.lang = lang || "en";
  }

  async setStorage(){
    await this.storage.create();
  }

  // check if user has passed through onbording
  isSeenOnboarding(){
    var firstOpening = localStorage.getItem('firstOpening');
    if (firstOpening === null) {
        //console.log('was null setting to false');
        this.firstOpening = false;
        this.router.navigate(['/onboarding'])
      } else {
        //this.fajrnote = JSON.parse(fajrnote)
        this.router.navigate(['/tabs/home'])
      }
  }

  // toggle check for theme
  isThemeDark(){
    var themenote = localStorage.getItem('themenote');
    if (themenote === null) {
        //console.log('was null setting to false');
        this.themenote = false;
        document.body.setAttribute('color-theme', 'light');
      } else {
        this.themenote = JSON.parse(themenote);
        document.body.setAttribute('color-theme', 'dark');
      }
  }

  // set primary Color
  isColorTheme(){
    var themeColor = localStorage.getItem('color');
    if (themeColor === null) {
      document.documentElement.style.setProperty("--ion-color-primary", this.defaultColor);
    } else {
      document.documentElement.style.setProperty("--ion-color-primary", themeColor);
    }
  }

}
