/* import { Injectable } from '@angular/core';
 */
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpHandlerFn,
} from '@angular/common/http';
import { Observable } from 'rxjs';

/* @Injectable()
export class AuthInterceptorInterceptor implements HttpInterceptor {
  constructor() {}

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    let currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');

    if (currentUser && currentUser.token) {
      request = request.clone({
        setHeaders: {
          'x-access-token': `${currentUser.token}`,
        },
      });
    }

    return next.handle(request);
  }
} */

export function AuthInterceptorInterceptor(
  req: HttpRequest<any>,
  next: HttpHandlerFn
): Observable<HttpEvent<any>> {
  let currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
  if (currentUser && currentUser.token) {
    const cloned = req.clone({
      setHeaders: {
        'x-access-token': `${currentUser.token}`,
      },
    });

    return next(cloned);
  } else {
    return next(req);
  }
}
