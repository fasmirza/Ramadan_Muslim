import { TranslateService } from '@ngx-translate/core';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Share } from '@capacitor/share';
import { Hadith, HADITH_LANGS, HadithLang, HadithService } from '../services/hadith.service';

/** The hadiths of one chapter, translation with the Arabic beneath. */
@Component({
  selector: 'app-hadith-chapter-details',
  templateUrl: './hadith-chapter-details.page.html',
  styleUrls: ['./hadith-chapter-details.page.scss'],
})
export class HadithChapterDetailsPage implements OnInit {
  bookKey: string;
  section: number;
  title: string;
  langs = HADITH_LANGS;
  lang: HadithLang;
  hadiths: Hadith[] = [];
  shown = 20;
  loading = true;
  error = false;
  showArabic = true;

  constructor(public route: ActivatedRoute, public hadith: HadithService, private translate: TranslateService) {
    this.lang = hadith.language;
  }

  ngOnInit() {
    this.bookKey = this.route.snapshot.paramMap.get('name');
    this.section = parseInt(this.route.snapshot.paramMap.get('id'), 10);
    this.title = this.route.snapshot.paramMap.get('title');
    this.load();
  }

  async load() {
    this.loading = true;
    this.error = false;
    try {
      this.hadiths = await this.hadith.sectionHadiths(this.bookKey, this.section, this.lang);
      this.shown = 20;
    } catch (e) {
      console.warn(e);
      this.error = true;
    }
    this.loading = false;
  }

  setLang(lang: HadithLang) {
    this.lang = lang;
    this.hadith.language = lang;
    this.load();
  }

  get usingEnglishFallback(): boolean {
    return this.lang === 'ben' && this.hadith.editionLang(this.bookKey, 'ben') !== 'ben';
  }

  more(ev: any) {
    this.shown += 20;
    ev.target.complete();
  }

  gradeText(h: Hadith): string {
    return (h.grades || []).map(g => `${g.grade} (${g.name})`).join(' · ');
  }

  async share(h: Hadith) {
    await Share.share({
      text: `${h.text}\n\n— ${this.hadith.book(h.book)?.name} ${h.number}`,
      dialogTitle: this.translate.instant('Share hadith'),
    });
  }
}
