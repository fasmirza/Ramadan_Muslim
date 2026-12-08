import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = { 
  appId: 'com.sizzlingfunworld.quranhadith',
  appName: 'Muslim Pro Quran Hadith Compass',
  webDir: 'www',
  bundledWebRuntime: false,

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

