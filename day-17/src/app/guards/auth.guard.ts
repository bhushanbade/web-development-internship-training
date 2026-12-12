import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { AuthStateService } from '../services/auth-state.service';

/**
 * UI Navigation Guard ONLY — NOT backend security.
 * Real access control is enforced server-side (e.g., Day 11 JWT + RBAC middleware).
 * Returning a UrlTree cleanly redirects signed-out users to /login.
 */
export const authGuard: CanActivateFn = (_route, state) => {
  const authState = inject(AuthStateService);
  const router = inject(Router);

  if (authState.isSignedIn()) {
    return true;
  }

  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url }
  });
};
