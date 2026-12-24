import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './services/auth.service';

// Permite somente usuários autenticados
export const sessionGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.autenticado() ? true : router.parseUrl('/login');
};

// Permite somente usuários não autenticados
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return !auth.autenticado() ? true : router.parseUrl(auth.painel());
};

// Permite somente o administrador geral
export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.autenticado()) {
    return router.parseUrl('/login');
  }

  if (auth.usuarioAtual()?.isAdminGeral) {
    return true;
  }

  return router.parseUrl(auth.painel());
};

// Permite somente representantes de instituições aprovadas
export const institutionGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const ctx = auth.contextoAtivo();

  if (!auth.autenticado()) {
    return router.parseUrl('/login');
  }

  if (ctx?.status === 'APROVADA' && ctx.tipo === 'INSTITUICAO' && ctx.perfil === 'REPRESENTANTE') {
    return true;
  }

  return router.parseUrl('/status-organizacoes');
};
