import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../auth';

@Component({
  selector: 'app-login',
  imports: [],
  templateUrl: './login.html',
  styleUrl: './login.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Login {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);

  returnUrl = input<string>();
  error = signal('');

  login(name: string) {
    const trimmed = name.trim();
    if (!trimmed) {
      this.error.set('Enter a name to continue.');
      return;
    }
    this.auth.login(trimmed);
    const target = this.returnUrl();
    this.router.navigateByUrl(target?.startsWith('/') ? target : '/tasks');
  }
}