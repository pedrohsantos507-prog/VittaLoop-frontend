import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './services/auth.service';
export const sessionGuard: CanActivateFn = () =>
  inject(AuthService).autenticado() || inject(Router).createUrlTree(['/login']);
export const guestGuard: CanActivateFn = () => {
  const a = inject(AuthService);
  return !a.autenticado() || inject(Router).parseUrl(a.painel());
};
export const adminGuard: CanActivateFn = () => {
  const a = inject(AuthService);
  return (
    (a.autenticado() && !!a.usuarioAtual()?.isAdminGeral) ||
    inject(Router).parseUrl(a.autenticado() ? a.painel() : '/login')
  );
};
export const institutionGuard: CanActivateFn = () => {
  const a = inject(AuthService);
  return (
    (a.autenticado() &&
      a.contextoAtivo()?.status === 'APROVADA' &&
      a.contextoAtivo()?.perfil === 'REPRESENTANTE') ||
    inject(Router).parseUrl(a.autenticado() ? a.painel() : '/login')
  );
};
