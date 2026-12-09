import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = { 
  appId: 'com.sizzlingfunworld.quranhadith',
  appName: 'Muslim Pro Quran Hadith Compass',
  webDir: 'www',
  // This web project sits inside the native Android project (Ramadan_Muslim app/muslim-companion).
  android: {
    path: '..',
  },

  plugins: { 
    LocalNotifications: {
      sound: "azan2.mp3",
    },
    SplashScreen: {
      launchAutoHide: false,
      showSpinner: false,
      androidScaleType: "CENTER_CROP",
    },
  },
};

export default config;

