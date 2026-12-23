import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './services/auth.service';
export const operacionalGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const ctx = auth.contextoAtivo();
  return auth.autenticado() && ctx?.status === 'APROVADA' && ctx.tipo === 'ESTABELECIMENTO'
    ? true
    : inject(Router).parseUrl(auth.autenticado() ? '/status-organizacoes' : '/login');
};
