import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

/** A notification the user can read again in the app (the bell on Home). */
export interface InboxItem {
  key: string;
  /** hadith, post, protect, sahaba */
  kind: string;
  title: string;
  body: string;
  /** When it was (or will be) shown, ms. */
  at: number;
  route?: string;
}

const KEY = 'inbox';
const SEEN_KEY = 'inboxSeen';
/** Older items are dropped. */
const KEEP_DAYS = 30;
const KEEP_MAX = 120;

/**
 * Notifications are scheduled days ahead on the phone, so the inbox keeps the scheduled list and
 * shows each item once its time has come: what the user was sent, whether or not they tapped it.
 */
@Injectable({ providedIn: 'root' })
export class InboxService {
  /** How many items arrived since the inbox was last opened. */
  readonly unread$ = new BehaviorSubject<number>(0);

  constructor() {
    this.updateUnread();
  }

  /** Replaces what is still to come with a new schedule; what was already shown stays. */
  record(upcoming: InboxItem[]) {
    const now = Date.now();
    const past = this.all().filter(i => i.at <= now);
    const keys = new Set(past.map(i => i.key));
    const next = [...past, ...upcoming.filter(i => !keys.has(i.key))]
      .filter(i => i.at > now - KEEP_DAYS * 86400000)
      .sort((a, b) => b.at - a.at)
      .slice(0, KEEP_MAX);
    localStorage.setItem(KEY, JSON.stringify(next));
    this.updateUnread();
  }

  /** Items whose time has come, newest first. */
  items(): InboxItem[] {
    const now = Date.now();
    return this.all().filter(i => i.at <= now);
  }

  markSeen() {
    localStorage.setItem(SEEN_KEY, String(Date.now()));
    this.updateUnread();
  }

  updateUnread() {
    const seen = Number(localStorage.getItem(SEEN_KEY) || 0);
    this.unread$.next(this.items().filter(i => i.at > seen).length);
  }

  private all(): InboxItem[] {
    try {
      return JSON.parse(localStorage.getItem(KEY) || '[]');
    } catch (e) {
      return [];
    }
  }
}
