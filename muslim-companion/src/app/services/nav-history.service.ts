import { Injectable } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { NavController, Platform, ToastController } from '@ionic/angular';
import { App } from '@capacitor/app';
import { TranslateService } from '@ngx-translate/core';
import { filter } from 'rxjs/operators';

const HOME = '/tabs/home';

/**
 * The pages the user has been through, across the bottom tabs too (Ionic keeps a separate stack
 * per tab, so on its own it can't go back from one tab to another). Drives the header back arrow
 * (BackButtonComponent) and the phone's Back button: the previous page, else Home; on Home, a
 * second press within two seconds closes the app.
 */
@Injectable({ providedIn: 'root' })
export class NavHistoryService {
  private stack: string[] = [];
  private goingBack = false;
  private lastPress = 0;

  constructor(
    private router: Router,
    private nav: NavController,
    private platform: Platform,
    private toasts: ToastController,
    private translate: TranslateService,
  ) {}

  /** Called once from AppComponent. */
  start() {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe((e: NavigationEnd) => {
      const url = e.urlAfterRedirects;
      if (this.goingBack) {
        this.goingBack = false;
      } else if (url === this.stack[this.stack.length - 2]) {
        // Someone else went back (e.g. an ion-back-button): follow it.
        this.stack.pop();
      } else if (url === HOME || url.startsWith(HOME + '?')) {
        // Home is the start: whatever came before it is not "back" from here.
        this.stack = [url];
      } else if (this.stack[this.stack.length - 1] !== url) {
        this.stack.push(url);
        this.stack = this.stack.slice(-50);
      }
    });
    // Above Ionic's own handlers for pages (0), below its overlays (alerts, sheets, menus: 100+).
    this.platform.backButton.subscribeWithPriority(10, () => this.back(true));
  }

  get current(): string {
    return this.stack[this.stack.length - 1] || this.router.url;
  }

  /** Whether the header arrow has somewhere to go. */
  get canGoBack(): boolean {
    return this.stack.length > 1 || !this.isHome(this.current);
  }

  private isHome(url: string) {
    return url === HOME || url.startsWith(HOME + '?') || url === '/';
  }

  back(fromPhoneButton = false) {
    if (this.stack.length > 1) {
      this.stack.pop();
      this.goingBack = true;
      this.nav.navigateBack(this.stack[this.stack.length - 1]);
    } else if (!this.isHome(this.current)) {
      this.nav.navigateBack(HOME);
    } else if (fromPhoneButton) {
      this.exitOnSecondPress();
    }
  }

  private async exitOnSecondPress() {
    const now = Date.now();
    if (now - this.lastPress < 2000) {
      App.exitApp();
      return;
    }
    this.lastPress = now;
    const toast = await this.toasts.create({ message: this.translate.instant('Press back again to exit'), duration: 2000, position: 'bottom' });
    toast.present();
  }
}
