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

/**
 * Country by the phone's time zone, for when the location is not known (permission refused
 * or location turned off). Main zones of the countries above only.
 */
const ZONES: Record<string, string> = {
  BD: 'Asia/Dhaka', SA: 'Asia/Riyadh', AE: 'Asia/Dubai', QA: 'Asia/Qatar', KW: 'Asia/Kuwait',
  BH: 'Asia/Bahrain', OM: 'Asia/Muscat', YE: 'Asia/Aden', JO: 'Asia/Amman', LB: 'Asia/Beirut',
  SY: 'Asia/Damascus', IQ: 'Asia/Baghdad', PS: 'Asia/Gaza Asia/Hebron', EG: 'Africa/Cairo',
  LY: 'Africa/Tripoli', TN: 'Africa/Tunis', DZ: 'Africa/Algiers', MA: 'Africa/Casablanca',
  SD: 'Africa/Khartoum', MR: 'Africa/Nouakchott', PK: 'Asia/Karachi', IR: 'Asia/Tehran',
  AF: 'Asia/Kabul', IN: 'Asia/Kolkata Asia/Calcutta',
  ID: 'Asia/Jakarta Asia/Pontianak Asia/Makassar Asia/Jayapura', MY: 'Asia/Kuala_Lumpur Asia/Kuching',
  BN: 'Asia/Brunei', TR: 'Europe/Istanbul Asia/Istanbul', FR: 'Europe/Paris', MC: 'Europe/Monaco',
  SN: 'Africa/Dakar', ML: 'Africa/Bamako', NE: 'Africa/Niamey', BF: 'Africa/Ouagadougou',
  CI: 'Africa/Abidjan', GN: 'Africa/Conakry', TG: 'Africa/Lome', BJ: 'Africa/Porto-Novo',
  CD: 'Africa/Kinshasa Africa/Lubumbashi', CG: 'Africa/Brazzaville', CM: 'Africa/Douala',
  GA: 'Africa/Libreville', CF: 'Africa/Bangui', TD: 'Africa/Ndjamena', DJ: 'Africa/Djibouti',
  MG: 'Indian/Antananarivo', KM: 'Indian/Comoro', RE: 'Indian/Reunion', YT: 'Indian/Mayotte',
  ES: 'Europe/Madrid Atlantic/Canary',
  MX: 'America/Mexico_City America/Monterrey America/Merida America/Cancun America/Chihuahua America/Hermosillo America/Mazatlan America/Tijuana',
  AR: 'America/Argentina/Buenos_Aires America/Buenos_Aires America/Argentina/Cordoba America/Cordoba',
  CO: 'America/Bogota', PE: 'America/Lima', VE: 'America/Caracas', CL: 'America/Santiago',
  EC: 'America/Guayaquil', GT: 'America/Guatemala', CU: 'America/Havana', BO: 'America/La_Paz',
  DO: 'America/Santo_Domingo', HN: 'America/Tegucigalpa', PY: 'America/Asuncion',
  SV: 'America/El_Salvador', NI: 'America/Managua', CR: 'America/Costa_Rica', PA: 'America/Panama',
  UY: 'America/Montevideo', GQ: 'Africa/Malabo', PR: 'America/Puerto_Rico', PT: 'Europe/Lisbon',
  BR: 'America/Sao_Paulo America/Fortaleza America/Recife America/Bahia America/Belem America/Manaus America/Cuiaba',
  AO: 'Africa/Luanda', MZ: 'Africa/Maputo', CV: 'Atlantic/Cape_Verde', GW: 'Africa/Bissau',
  ST: 'Africa/Sao_Tome', TL: 'Asia/Dili', DE: 'Europe/Berlin', AT: 'Europe/Vienna',
  CH: 'Europe/Zurich', LI: 'Europe/Vaduz',
  RU: 'Europe/Moscow Europe/Samara Asia/Yekaterinburg Asia/Omsk Asia/Novosibirsk Asia/Krasnoyarsk Asia/Irkutsk Asia/Vladivostok',
  BY: 'Europe/Minsk', KZ: 'Asia/Almaty Asia/Qostanay Asia/Aqtobe', KG: 'Asia/Bishkek',
  CN: 'Asia/Shanghai Asia/Urumqi', TZ: 'Africa/Dar_es_Salaam', KE: 'Africa/Nairobi',
};

function countryByTimeZone(): string | undefined {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return Object.keys(ZONES).find(country => ZONES[country].split(' ').includes(zone));
  } catch (e) {
    return undefined;
  }
}

function languageOf(country?: string): string | undefined {
  return country && Object.keys(COUNTRIES).find(code => COUNTRIES[code].split(' ').includes(country));
}

/**
 * Once the user's country is known (from the location, or else the time zone), asks whether to use the app in English or in that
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
      // The location's country, else the time zone's: someone who refuses location still gets asked.
      const country = !loc.isDefault && loc.country ? loc.country : countryByTimeZone();
      const local = languageOf(country);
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
