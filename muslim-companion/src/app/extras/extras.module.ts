import { CommonModule } from '@angular/common';
import { SharedModule } from '../shared/shared.module';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { AppBarComponent } from './app-bar.component';
import { AfterPrayerPage } from './after-prayer.page';
import { LocationPage } from './location.page';
import { CustomizeHomePage, InboxPage, MORE_PAGES, SahabaListPage, SahabiPage } from './more-pages';
import { AmalPage, ArticlesPage, LecturesPage, QazaPage, RemindersPage, RuqyahPage, UmrahPage, ZakatPage } from './pages';

const PAGES = [...MORE_PAGES, AfterPrayerPage, LocationPage, AmalPage, ArticlesPage, LecturesPage, QazaPage, RemindersPage, RuqyahPage, UmrahPage, ZakatPage];

/** Small pages opened from Features, Home and Settings. */
@NgModule({
  imports: [
    SharedModule,
    CommonModule, FormsModule, IonicModule, TranslateModule,
    RouterModule.forChild([
      { path: 'location', component: LocationPage },
      { path: 'amal', component: AmalPage },
      { path: 'after-prayer', component: AfterPrayerPage },
      { path: 'qaza', component: QazaPage },
      { path: 'zakat', component: ZakatPage },
      { path: 'umrah', component: UmrahPage },
      { path: 'articles/:category', component: ArticlesPage },
      { path: 'ruqyah', component: RuqyahPage },
      { path: 'lectures', component: LecturesPage },
      { path: 'reminders', component: RemindersPage },
      { path: 'home-order', component: CustomizeHomePage },
      { path: 'customize-home', component: CustomizeHomePage },
      { path: 'sahaba', component: SahabaListPage },
      { path: 'sahaba/:id', component: SahabiPage },
      { path: 'inbox', component: InboxPage },
    ]),
  ],
  declarations: [AppBarComponent, ...PAGES],
})
export class ExtrasModule {}
