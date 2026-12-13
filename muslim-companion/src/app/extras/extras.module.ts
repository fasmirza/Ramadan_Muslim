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
import { AmalPage, ArticlesPage, HomeOrderPage, LecturesPage, QazaPage, RemindersPage, RuqyahPage, UmrahPage, ZakatPage } from './pages';

const PAGES = [AfterPrayerPage, LocationPage, AmalPage, ArticlesPage, HomeOrderPage, LecturesPage, QazaPage, RemindersPage, RuqyahPage, UmrahPage, ZakatPage];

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
      { path: 'home-order', component: HomeOrderPage },
    ]),
  ],
  declarations: [AppBarComponent, ...PAGES],
})
export class ExtrasModule {}
