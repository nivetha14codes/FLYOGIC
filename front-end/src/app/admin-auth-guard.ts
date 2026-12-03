
import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const adminAuthGuard: CanActivateFn = () => {
  const router = inject(Router);

  const token = sessionStorage.getItem('token');
  const role = sessionStorage.getItem('role');

  if (token && role === 'ADMIN') {
    return true;
  }

  return router.createUrlTree(['/']);
};
