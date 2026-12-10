import { Injectable } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { Constants } from '../models/language-constant';
import { appLang, APP_LANGUAGES } from './lang.service';
import { LanguageService } from './language.service';
import { PrayerTimesService } from './prayer-times.service';

/** Countries (ISO codes) by the app language most people there use. */
const COUNTRIES: Record<string, string> = {
  bn: 'BD',
  ar: 'SA AE QA KW BH OM YE JO LB SY IQ PS EG LY TN DZ MA SD MR',
  ur: 'PK',
  fa: 'IR AF',
  hi: 'IN',
  id: 'ID',
  ms: 'MY BN',
  tr: 'TR',
  fr: 'FR MC SN ML NE BF CI GN TG BJ CD CG CM GA CF TD DJ MG KM RE YT',
  es: 'ES MX AR CO PE VE CL EC GT CU BO DO HN PY SV NI CR PA UY GQ PR',
  pt: 'PT BR AO MZ CV GW ST TL',
  de: 'DE AT CH LI',
  ru: 'RU BY KZ KG',
  zh: 'CN',
  sw: 'TZ KE',
};

function languageOf(country?: string): string | undefined {
  return country && Object.keys(COUNTRIES).find(code => COUNTRIES[code].split(' ').includes(country));
}

/**
 * Once the user's country is known, asks whether to use the app in English or in that
 * country's language. Asked once; a language chosen here or in Others is never questioned.
 */
@Injectable({ providedIn: 'root' })
export class LanguageChoiceService {
  private started = false;
  private asking = false;

  constructor(
    private alerts: AlertController,
    private translate: TranslateService,
    private languageService: LanguageService,
    private prayer: PrayerTimesService,
  ) {}

  /** Call when the tour and the permission screen are out of the way. */
  start() {
    if (this.started) {
      return;
    }
    this.started = true;
    this.prayer.location$.subscribe(loc => {
      const local = loc.isDefault ? undefined : languageOf(loc.country);
      if (local && !this.asking && !localStorage.getItem(Constants.KEY_DEFAULT_LANGUAGE)) {
        this.ask(local);
      }
    });
  }

  private async ask(local: string) {
    this.asking = true;
    try {
      // In English and in the local language: the user may read only one of them.
      const texts = await Promise.all(['en', local].map(code => this.translate.getTranslation(code).toPromise()));
      const both = (key: string) => texts.map(text => text[key] || key);
      // The phone's own language stays on offer when it is neither of the two.
      const codes = Array.from(new Set(['en', local, appLang()]));
      const alert = await this.alerts.create({
        cssClass: 'language-choice',
        header: both('Language').join(' · '),
        message: both('Which language would you like to use?').join('<br>'),
        backdropDismiss: false,
        buttons: codes.map(code => ({
          text: APP_LANGUAGES.find(l => l.code === code).name.replace(/ \(.*/, ''),
          handler: () => this.use(code),
        })),
      });
      await alert.present();
      await alert.onDidDismiss();
    } finally {
      this.asking = false;
    }
  }

  private use(code: string) {
    const before = appLang();
    localStorage.setItem(Constants.KEY_DEFAULT_LANGUAGE, code);
    if (code !== before) {
      this.languageService.setLanguageData(code);
    }
  }
}
