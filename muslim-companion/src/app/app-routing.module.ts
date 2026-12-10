import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./tabs/tabs.module').then(m => m.TabsPageModule)
  },
  {
    path: '',
    loadChildren: () => import('./extras/extras.module').then( m => m.ExtrasModule)
  },
  {
    path: 'home',
    loadChildren: () => import('./home/home.module').then( m => m.HomePageModule)
  },
  {
    path: 'quran-audio',
    loadChildren: () => import('./quran-audio/quran-audio.module').then( m => m.QuranAudioPageModule)
  },
  {
    path: 'prayer',
    loadChildren: () => import('./prayer/prayer.module').then( m => m.PrayerPageModule)
  },
  {
    path: 'settings',
    loadChildren: () => import('./settings/settings.module').then( m => m.SettingsPageModule)
  },
  {
    path: 'color-theme',
    loadChildren: () => import('./color-theme/color-theme.module').then( m => m.ColorThemePageModule)
  },
  {
    path: 'language',
    loadChildren: () => import('./language/language.module').then( m => m.LanguagePageModule)
  },
  {
    path: 'reciters',
    loadChildren: () => import('./reciters/reciters.module').then( m => m.RecitersPageModule)
  },
  {
    path: 'juz',
    loadChildren: () => import('./juz/juz.module').then( m => m.JuzPageModule)
  },
  {
    path: 'quran-translation',
    loadChildren: () => import('./quran-translation/quran-translation.module').then( m => m.QuranTranslationPageModule)
  },
  {
    path: 'quran-surah-details',
    loadChildren: () => import('./quran-surah-details/quran-surah-details.module').then( m => m.QuranSurahDetailsPageModule)
  },
  {
    path: 'quran-translation-details',
    loadChildren: () => import('./quran-translation-details/quran-translation-details.module').then( m => m.QuranTranslationDetailsPageModule)
  },
  {
    path: 'juz-details',
    loadChildren: () => import('./juz-details/juz-details.module').then( m => m.JuzDetailsPageModule)
  },
  {
    path: 'mosque',
    loadChildren: () => import('./mosque/mosque.module').then( m => m.MosquePageModule)
  },
  {
    path: 'qibla',
    loadChildren: () => import('./qibla/qibla.module').then( m => m.QiblaPageModule)
  },
  {
    path: 'duas',
    loadChildren: () => import('./duas/duas.module').then( m => m.DuasPageModule)
  },
  {
    path: 'allah',
    loadChildren: () => import('./allah/allah.module').then( m => m.AllahPageModule)
  },
  {
    path: 'hadiths',
    loadChildren: () => import('./hadiths/hadiths.module').then( m => m.HadithsPageModule)
  },
  {
    path: 'hadith-details',
    loadChildren: () => import('./hadith-details/hadith-details.module').then( m => m.HadithDetailsPageModule)
  },
  {
    path: 'hadith-chapter-details',
    loadChildren: () => import('./hadith-chapter-details/hadith-chapter-details.module').then( m => m.HadithChapterDetailsPageModule)
  },
  {
    path: 'tasbah',
    loadChildren: () => import('./tasbah/tasbah.module').then( m => m.TasbahPageModule)
  },
  {
    path: 'hijra',
    loadChildren: () => import('./hijra/hijra.module').then( m => m.HijraPageModule)
  },
  {
    path: 'mosque-modal',
    loadChildren: () => import('./mosque-modal/mosque-modal.module').then( m => m.MosqueModalPageModule)
  },
  {
    path: 'onboarding',
    loadChildren: () => import('./onboarding/onboarding.module').then( m => m.OnboardingPageModule)
  },
  {
    path: 'contact',
    loadChildren: () => import('./contact/contact.module').then( m => m.ContactPageModule)
  },
  {
    path: 'supports',
    loadChildren: () => import('./supports/supports.module').then( m => m.SupportsPageModule)
  },
  {
    path: 'quran-options',
    loadChildren: () => import('./quran-options/quran-options.module').then( m => m.QuranOptionsPageModule)
  },
  {
    path: 'language-app',
    loadChildren: () => import('./language-app/language-app.module').then( m => m.LanguageAppPageModule)
  },
  {
    path: 'privacy',
    loadChildren: () => import('./privacy/privacy.module').then( m => m.PrivacyPageModule)
  }
];
@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}
