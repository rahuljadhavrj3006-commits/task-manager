import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { MAX } from '@angular/forms/signals';
import { catchError, retry, throwError, timer } from 'rxjs';

const MAX_RETRIES = 2;

function isTransient(error: unknown): boolean {
  return error instanceof HttpErrorResponse && (error.status === 0 || error.status >= 500);
}

function toMessage(error: HttpErrorResponse): string {
  if (error.status === 0 || error.status >= 500) {
    return 'Cannot reach the task server. Are json-server and the gateway running?'; // CHANGED
  }
  if (error.status === 404) {
    return 'That task no longer exists.';
  }
  const serverMessage = (error.error as { message?: unknown } | null)?.message; // NEW
  if (typeof serverMessage === 'string') {                                      // NEW
    return serverMessage; // e.g. "Wrong username or password", "Only admins can delete tasks"
  }
  return `Request failed (${error.status})`;
}

export const errorInterceptor: HttpInterceptorFn = (req, next) =>{
  const request$ = req.method === 'GET'
  ?next(req).pipe(
    retry({
      count: MAX_RETRIES,
      delay: (error, attempt) => (isTransient(error) ? timer(attempt * 500) : throwError(() => error)),
    }),
  ): next(req);
   
  return request$.pipe(
    catchError((error: unknown) =>
      throwError(() => (error instanceof HttpErrorResponse ? new Error(toMessage(error)) : error)),
    ),
  );
};

