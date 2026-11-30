import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, map } from 'rxjs';
import { API_URL } from './api-url';

export type Role = 'admin' | 'user';

export interface TokenClaims {
  sub: string; // username
  role: Role;
  iat: number; // issued at, seconds since 1970
  exp: number; // expires at, seconds since 1970
}

export interface Session {
  token: string;
  claims: TokenClaims;
}

interface LoginResponse {
  accessToken: string;
}

const STORAGE_KEY = 'task-manager-token';

/** Reads the payload of a JWT. It does NOT verify the signature – only the server can. */
export function decodeClaims(token: string): TokenClaims | null {
  try {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))) as TokenClaims;
  } catch {
    return null;
  }
}

function isExpired(claims: TokenClaims): boolean {
  return claims.exp * 1000 <= Date.now();
}

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly apiUrl = inject(API_URL);

  private readonly _session = signal<Session | null>(this.restore());

  readonly session = this._session.asReadonly();
  readonly user = computed(() => this._session()?.claims.sub ?? null);
  readonly role = computed(() => this._session()?.claims.role ?? null);
  readonly isLoggedIn = computed(() => this._session() !== null);
  readonly isAdmin = computed(() => this.role() === 'admin');

  constructor() {
    localStorage.removeItem('task-manager-user'); // the old Session 9 key – no longer used

    // Proactive expiry: log out the moment the token expires.
    effect(onCleanup => {
      const session = this._session();
      if (!session) return;
      const msLeft = session.claims.exp * 1000 - Date.now();
      const timer = setTimeout(() => this.logout('expired'), Math.max(msLeft, 0));
      onCleanup(() => clearTimeout(timer));
    });
  }

  token(): string | null {
    return this._session()?.token ?? null;
  }

  login(username: string, password: string): Observable<void> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, { username, password }).pipe(
      map(({ accessToken }) => {
        const claims = decodeClaims(accessToken);
        if (!claims) throw new Error('The server sent an unreadable token.');
        sessionStorage.setItem(STORAGE_KEY, accessToken);
        this._session.set({ token: accessToken, claims });
      }),
    );
  }

  logout(reason?: 'expired'): void {
    if (!this._session()) return; // already logged out (e.g. several 401s at once)
    sessionStorage.removeItem(STORAGE_KEY);
    this._session.set(null);
    const queryParams = reason === 'expired' ? { reason, returnUrl: this.router.url } : {};
    this.router.navigate(['/login'], { queryParams });
  }

  private restore(): Session | null {
    const token = sessionStorage.getItem(STORAGE_KEY);
    const claims = token ? decodeClaims(token) : null;
    if (!token || !claims || isExpired(claims)) {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return { token, claims };
  }
}