import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'home',
        loadChildren: () => import('../home/home.module').then(m => m.HomePageModule)
      },
      {
        path: 'features',
        loadChildren: () => import('../features/features.module').then(m => m.FeaturesPageModule)
      },
      {
        path: 'quran',
        loadChildren: () => import('../quran/quran.module').then(m => m.QuranPageModule)
      },
      {
        path: 'duas',
        loadChildren: () => import('../duas/duas.module').then(m => m.DuasPageModule)
      },
      {
        path: 'quran-audio',
        loadChildren: () => import('../quran-audio/quran-audio.module').then(m => m.QuranAudioPageModule)
      },
      {
        path: 'prayer',
        loadChildren: () => import('../prayer/prayer.module').then(m => m.PrayerPageModule)
      },
      {
        path: 'ramadan',
        loadChildren: () => import('../ramadan/ramadan.module').then(m => m.RamadanPageModule)
      },
      {
        path: 'settings',
        loadChildren: () => import('../settings/settings.module').then(m => m.SettingsPageModule)
      },
      {
        path: '',
        redirectTo: '/tabs/home',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: '',
    redirectTo: '/tabs/home',
    pathMatch: 'full'
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
})
export class TabsPageRoutingModule {}
