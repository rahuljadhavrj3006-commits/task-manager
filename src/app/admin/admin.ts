import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe, JsonPipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { interval, map } from 'rxjs';
import { Auth } from '../auth';

const SAMPLE_HTML = `<b>Bold text is allowed</b>
<img src="x" onerror="alert('XSS from onerror')">
<a href="javascript:alert('XSS from a link')">A javascript: link</a>
<script>alert('XSS from a script tag')</script>`;

@Component({
  selector: 'app-admin',
  imports: [DatePipe, JsonPipe],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Admin {
  
  protected readonly auth = inject(Auth);

  private readonly now = toSignal(interval(1000).pipe(map(() => Date.now())), { initialValue: Date.now() });

  protected readonly tokenParts = computed(() => this.auth.session()?.token.split('.') ?? []);

  protected readonly secondsLeft = computed(() => {
    const session = this.auth.session();
    return session ? Math.max(0, Math.round(session.claims.exp - this.now() / 1000)) : 0;
  });

  protected readonly untrustedHtml = signal(SAMPLE_HTML);

  protected onHtmlInput(event: Event): void {
    this.untrustedHtml.set((event.target as HTMLTextAreaElement).value);
  }
}