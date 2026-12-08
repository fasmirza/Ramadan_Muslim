import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = { 
  appId: 'com.sizzlingfunworld.quranhadith',
  appName: 'Muslim Pro Quran Hadith Compass',
  webDir: 'www',
  // The native Android project was moved out of ./android to ~/Desktop/android_self/Ramadan_Muslim app.
  android: {
    path: '../../Ramadan_Muslim app',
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

