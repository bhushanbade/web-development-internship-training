import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, type ActivatedRouteSnapshot, type RouterStateSnapshot, UrlTree } from '@angular/router';
import { AuthStateService } from '../services/auth-state.service';
import { authGuard } from './auth.guard';

describe('authGuard (UI navigation aid)', () => {
  let authState: AuthStateService;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])]
    });
    authState = TestBed.inject(AuthStateService);
    router = TestBed.inject(Router);
  });

  it('redirects signed-out users to /login with returnUrl', () => {
    authState.signOut();

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, { url: '/admin' } as RouterStateSnapshot)
    );

    expect(result instanceof UrlTree).toBeTrue();
    expect(router.serializeUrl(result as UrlTree)).toBe('/login?returnUrl=%2Fadmin');
  });

  it('allows navigation when user session is signed in', () => {
    authState.signIn();

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, { url: '/admin' } as RouterStateSnapshot)
    );

    expect(result).toBeTrue();
  });
});
