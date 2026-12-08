import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { HADITH_BOOKS, HADITH_LANGS, HadithLang, HadithService } from '../services/hadith.service';

/** Hadith collections (books). */
@Component({
  selector: 'app-hadiths',
  templateUrl: './hadiths.page.html',
  styleUrls: ['./hadiths.page.scss'],
})
export class HadithsPage {
  books = HADITH_BOOKS;
  langs = HADITH_LANGS;
  lang: HadithLang;

  constructor(public hadith: HadithService, public router: Router) {
    this.lang = hadith.language;
  }

  setLang(lang: HadithLang) {
    this.lang = lang;
    this.hadith.language = lang;
  }

  open(bookKey: string) {
    this.router.navigate(['/hadith-details', { name: bookKey }]);
  }
}
