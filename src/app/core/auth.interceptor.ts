import { catchError, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { AuthService } from './services/auth.service';
import { API_URL } from './api.config';
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.token();
  return next(
    token && req.url.startsWith(API_URL + '/')
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req,
  ).pipe(
    catchError((error) => {
      if (
        error.status === 401 &&
        token &&
        auth.token() === token &&
        req.url.startsWith(API_URL + '/') &&
        !req.url.endsWith('/auth/login')
      )
        auth.logout();
      return throwError(() => error);
    }),
  );
};
