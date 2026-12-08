import { Component, Inject, ViewChild } from '@angular/core';
import { AlertController, IonRouterOutlet, NavController, Platform } from '@ionic/angular';
import { Router } from '@angular/router';
import { SplashScreen } from '@capacitor/splash-screen';
import { TranslateService } from '@ngx-translate/core';
import { AppConfig, APP_CONFIG } from './app.config';
import { LanguageService } from './services/language.service';
import { Constants } from './models/language-constant';
import { Storage } from '@ionic/storage-angular';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html'
})
export class AppComponent {

  themenote: any;
  defaultColor = "#009900";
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
  ) {
    this.initializeApp();
    this.isSeenOnboarding();
    this.languageService.getLanguageObservable().subscribe(value => {
      this.navCtrl.navigateRoot(['./']);
      this.globalize(value);
    });
  }

  initializeApp() {
    this.platform.ready().then(() => {
     setTimeout(() =>  {
       SplashScreen.hide();
      }, 200);
    });
    this.setStorage();
    this.isThemeDark();
    this.isColorTheme();
    let defaultLang = window.localStorage.getItem(Constants.KEY_DEFAULT_LANGUAGE);
    this.globalize(defaultLang);
    this.storage.set('juristic', '1');
  }

  // set app language
  globalize(languagePriority) {
    this.translate.setDefaultLang("en");
    let defaultLangCode = this.config.availableLanguages[0].code;
    this.translate.use(languagePriority && languagePriority.length ? languagePriority : defaultLangCode);
    this.setDirectionAccordingly(languagePriority && languagePriority.length ? languagePriority : defaultLangCode);
  }

  setDirectionAccordingly(lang: string) {
    switch (lang) {
      case 'ar': {
        this.rtlSide = "rtl";
        break;
      }
      default: {
        this.rtlSide = "ltr";
        break;
      }
    }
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
