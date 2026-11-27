import { Injectable, computed, signal } from '@angular/core';

const USER_KEY = 'task-manager-user';

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly _user = signal<string | null>(localStorage.getItem(USER_KEY));

  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => this._user() !== null);

  login(name: string) {
    this._user.set(name);
    localStorage.setItem(USER_KEY, name);
  }

  logout() {
    this._user.set(null);
    localStorage.removeItem(USER_KEY);
  }
}