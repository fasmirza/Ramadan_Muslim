import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = { 
  appId: 'com.muslimscompanion.app',
  appName: 'Ummah Salat Ramadan',
  webDir: 'www',
  // This web project sits inside the native Android project (Ramadan_Muslim app/muslim-companion).
  android: {
    path: '..',
    // Splash colour, so the blank WebView doesn't flash white before the first frame.
    backgroundColor: '#102B3A',
  },

  plugins: { 
    // Content is drawn behind the status and navigation bars (edge to edge); Capacitor passes the
    // bars' sizes to the page as --safe-area-inset-* so the page pads itself (src/global.scss).
    SystemBars: {
      insetsHandling: 'css',
    },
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

