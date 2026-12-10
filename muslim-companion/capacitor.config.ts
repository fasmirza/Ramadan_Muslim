import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = { 
  appId: 'com.sizzlingfunworld.quranhadith',
  appName: 'Muslim Pro Quran Hadith Compass',
  webDir: 'www',
  // This web project sits inside the native Android project (Ramadan_Muslim app/muslim-companion).
  android: {
    path: '..',
    // Splash colour, so the blank WebView doesn't flash white before the first frame.
    backgroundColor: '#102B3A',
  },

  plugins: { 
    LocalNotifications: {
      sound: "azan2.mp3",
      smallIcon: "ic_notification",
      iconColor: "#102B3A",
    },
    SplashScreen: {
      launchAutoHide: false,
      showSpinner: false,
      androidScaleType: "CENTER_CROP",
    },
  },
};

export default config;

