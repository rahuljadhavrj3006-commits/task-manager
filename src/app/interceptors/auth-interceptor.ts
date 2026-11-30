import { HttpErrorResponse,HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError,throwError } from 'rxjs';
import { Auth } from '../auth';
import { API_URL } from '../api-url';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(Auth);
  const apiUrl = inject(API_URL);

  const token = auth.token();
  const isOurApi = req.url.startsWith(apiUrl);
  const isLogin = req.url.endsWith('/auth/login');

  // Never send our token to someone else's server, and the login call needs none.
  if (!token || !isOurApi || isLogin) {
    return next(req);
  }

  const authReq = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });

  return next(authReq).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        auth.logout('expired'); // the server no longer accepts this token
      }
      return throwError(() => error); // let the caller (and errorInterceptor) still see the error
    }),
  );
};
