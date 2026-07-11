import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { AuthEngine } from '../engines/auth.engine';

export const authGuard: CanActivateFn = () => {
  const authEngine = inject(AuthEngine);
  const router = inject(Router);

  if (authEngine.session().isAuthenticated) {
    return true;
  }

  return router.parseUrl('/login');
};
