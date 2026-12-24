import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './services/auth.service';

// Rotas compartilhadas entre gestor e funcionário
export const operacionalGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const ctx = auth.contextoAtivo();

  if (!auth.autenticado()) {
    return router.parseUrl('/login');
  }

  if (
    ctx?.status === 'APROVADA' &&
    ctx.tipo === 'ESTABELECIMENTO' &&
    (ctx.perfil === 'GESTOR' || ctx.perfil === 'FUNCIONARIO')
  ) {
    return true;
  }

  return router.parseUrl('/status-organizacoes');
};

// Rotas exclusivas do gestor
export const gestorGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const ctx = auth.contextoAtivo();

  if (!auth.autenticado()) {
    return router.parseUrl('/login');
  }

  if (ctx?.status === 'APROVADA' && ctx.tipo === 'ESTABELECIMENTO' && ctx.perfil === 'GESTOR') {
    return true;
  }

  return router.parseUrl(auth.painel());
};

// Rotas exclusivas do funcionário
export const funcionarioGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const ctx = auth.contextoAtivo();

  if (!auth.autenticado()) {
    return router.parseUrl('/login');
  }

  if (
    ctx?.status === 'APROVADA' &&
    ctx.tipo === 'ESTABELECIMENTO' &&
    ctx.perfil === 'FUNCIONARIO'
  ) {
    return true;
  }

  return router.parseUrl(auth.painel());
};
