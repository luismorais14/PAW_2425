import {Injectable} from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate, GuardResult, MaybeAsync,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import {Observable} from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class noAuthGuard implements CanActivate {
  constructor(private router: Router) {
  }

  canActivate(): boolean {
    if (localStorage.getItem('currentUser')) {
      this.router.navigate(['home']);
      return false;
    }
    return true;
  }
}
