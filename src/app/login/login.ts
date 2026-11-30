import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { Auth } from '../auth';

/** Only same-app paths: "/tasks" yes, "//evil.com" or "https://evil.com" no. */
function isSafeReturnUrl(url: string): boolean {
  return url.startsWith('/') && !url.startsWith('//');
}

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Login {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);

  readonly returnUrl = input<string>(); // ?returnUrl=... (withComponentInputBinding)
  readonly reason = input<string>();    // ?reason=expired

  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.error.set(null);

    const { username, password } = this.form.getRawValue();
    this.auth
      .login(username, password)
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: () => {
          const target = this.returnUrl() ?? '/tasks';
          this.router.navigateByUrl(isSafeReturnUrl(target) ? target : '/tasks');
        },
        error: (err: Error) => {
          this.error.set(err.message);
          this.form.controls.password.reset(); // never leave a wrong password sitting in the field
        },
      });
  }
}