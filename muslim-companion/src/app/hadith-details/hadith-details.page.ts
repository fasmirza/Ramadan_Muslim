import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HadithBook, HadithSection, HadithService } from '../services/hadith.service';

/** Chapters (sections) of one hadith book. */
@Component({
  selector: 'app-hadith-details',
  templateUrl: './hadith-details.page.html',
  styleUrls: ['./hadith-details.page.scss'],
})
export class HadithDetailsPage implements OnInit {
  bookKey: string;
  book: HadithBook | undefined;
  sections: HadithSection[] = [];
  filtered: HadithSection[] = [];
  loading = true;
  error = false;

  constructor(public route: ActivatedRoute, public router: Router, public hadith: HadithService) {}

  ngOnInit() {
    this.bookKey = this.route.snapshot.paramMap.get('name');
    this.book = this.hadith.book(this.bookKey);
    this.load();
  }

  async load() {
    this.loading = true;
    this.error = false;
    try {
      this.sections = await this.hadith.sections(this.bookKey);
      this.filtered = this.sections;
    } catch (e) {
      console.warn(e);
      this.error = true;
    }
    this.loading = false;
  }

  search(ev: any) {
    const q = (ev.detail.value || '').toLowerCase().trim();
    this.filtered = q ? this.sections.filter(s => s.name.toLowerCase().includes(q) || String(s.number) === q) : this.sections;
  }

  open(s: HadithSection) {
    this.router.navigate(['/hadith-chapter-details', { name: this.bookKey, id: s.number, title: s.name }]);
  }
}
