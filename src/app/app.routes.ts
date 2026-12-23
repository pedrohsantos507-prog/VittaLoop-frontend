import { sessionGuard, guestGuard, adminGuard, institutionGuard } from './core/session.guard';
import { operacionalGuard, gestorGuard, funcionarioGuard } from './core/operacional.guard';
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'configuracoes',
    canActivate: [sessionGuard],
    loadComponent: () => import('./pages/conta/conta').then((m) => m.Conta),
  },
  
  // Página inicial
  {
    path: 'home',
    loadComponent: () => import('./pages/home/home').then((m) => m.HomeComponent),
  },

  // Login
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },

  // Cadastro
  {
    path: 'cadastro',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/auth/login/cadastro/cadastro').then((m) => m.Cadastro),
  },

  // Confirmar e-mail
  {
    path: 'confirmar-email',
    loadComponent: () =>
      import('./pages/confirmar-email/confirmar-email').then((m) => m.ConfirmarEmail),
  },

  // Selecionar contexto
  {
    path: 'selecionar-contexto',
    canActivate: [sessionGuard],
    loadComponent: () =>
      import('./pages/organizacoes/selecionar-contexto/selecionar-contexto').then(
        (m) => m.SelecionarContextoComponent,
      ),
  },

  // Instituição
  {
    path: 'instituicao',
    canActivate: [institutionGuard],
    loadComponent: () => import('./pages/instituicao/instituicao').then((m) => m.Instituicao),
  },

  // Administração
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/admin/admin').then((m) => m.Admin),
  },

  // Status das organizações
  {
    path: 'status-organizacoes',
    canActivate: [sessionGuard],
    loadComponent: () =>
      import('./pages/organizacoes/status-organizacoes/status-organizacoes').then(
        (m) => m.StatusOrganizacoes,
      ),
  },

  {
    path: 'organizacoes/listar-estabelecimentos',
    canActivate: [sessionGuard],
    loadComponent: () =>
      import('./pages/organizacoes/status-organizacoes/status-organizacoes').then(
        (m) => m.StatusOrganizacoes,
      ),
  },

  {
    path: 'organizacoes/cadastro-estabelecimento',
    canActivate: [sessionGuard],
    loadComponent: () =>
      import('./pages/organizacoes/cadastro-estabelecimento/cadastro-estabelecimento').then(
        (m) => m.CadastroEstabelecimento,
      ),
  },

  {
    path: 'organizacoes/cadastro-instituicao',
    canActivate: [sessionGuard],
    loadComponent: () =>
      import('./pages/organizacoes/cadastro-instituicao/cadastro-instituicao').then(
        (m) => m.CadastroInstituicao,
      ),
  },

  // ===== Módulo Operacional (Integrante 2) =====

  // Painel do funcionário (tela inicial do funcionário)
  {
    path: 'operacional/funcionarios',
    canActivate: [gestorGuard],
    loadComponent: () =>
      import('./pages/operacional/funcionarios/funcionarios').then((m) => m.Funcionarios),
  },

  // Painel do gestor (tela inicial do gestor)
  {
    path: 'operacional/gestor',
    canActivate: [gestorGuard],
    loadComponent: () =>
      import('./pages/operacional/painel-gestor/painel-gestor').then((m) => m.PainelGestor),
  },
  // Categorias
  {
    path: 'operacional/categorias',
    canActivate: [operacionalGuard],
    loadComponent: () =>
      import('./pages/operacional/categorias/categorias').then((m) => m.Categorias),
  },

  // Alimentos
  {
    path: 'operacional/alimentos',
    canActivate: [operacionalGuard],
    loadComponent: () => import('./pages/operacional/alimentos/alimentos').then((m) => m.Alimentos),
  },

  // Produção
  {
    path: 'operacional/producao',
    canActivate: [operacionalGuard],
    loadComponent: () => import('./pages/operacional/producao/producao').then((m) => m.Producao),
  },

  // Vendas
  {
    path: 'operacional/vendas',
    canActivate: [operacionalGuard],
    loadComponent: () => import('./pages/operacional/vendas/vendas').then((m) => m.Vendas),
  },

  // Sobras
  {
    path: 'operacional/sobras',
    canActivate: [operacionalGuard],
    loadComponent: () => import('./pages/operacional/sobras/sobras').then((m) => m.Sobras),
  },

  // Descartes
  {
    path: 'operacional/descartes',
    canActivate: [operacionalGuard],
    loadComponent: () => import('./pages/operacional/descartes/descartes').then((m) => m.Descartes),
  },

  //Doaçõaes
  {
    path: 'operacional/doacoes',
    canActivate: [gestorGuard],
    loadComponent: () => import('./pages/operacional/doacoes/doacoes').then((m) => m.Doacoes),
  },

  // Funcionários
 {
  path: 'operacional',
  canActivate: [funcionarioGuard],
  loadComponent: () =>
    import('./pages/operacional/painel-funcionario/painel-funcionario')
      .then((m) => m.PainelFuncionario),
},

  // Convites
  {
    path: 'operacional/convites',
    canActivate: [gestorGuard],
    loadComponent: () => import('./pages/operacional/convites/convites').then((m) => m.Convites),
  },

  // Configurações do estabelecimento
  {
    path: 'operacional/configuracoes',
    canActivate: [gestorGuard],
    loadComponent: () =>
      import('./pages/operacional/configuracoes/configuracoes').then((m) => m.Configuracoes),
  },

  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'admin/dashboard', redirectTo: 'admin', pathMatch: 'full' },
  { path: 'organizacoes/status', redirectTo: 'status-organizacoes', pathMatch: 'full' },
  {
    path: 'sobre',
    loadComponent: () => import('./pages/sobre/sobre').then((m) => m.SobreComponent),
  },
  // Política de privacidade
  {
    path: 'privacidade',
    loadComponent: () => import('./pages/privacidade/privacidade').then((m) => m.Privacidade),
  },
  // Termos de uso
  {
    path: 'termos',
    loadComponent: () => import('./pages/termos/termos').then((m) => m.Termos),
  },
  {
    path: 'recuperar-senha',
    loadComponent: () =>
      import('./pages/recuperar-senha/recuperar-senha').then((m) => m.RecuperarSenha),
  },
  {
    path: 'selecionar-estabelecimento',
    canActivate: [sessionGuard],
    loadComponent: () =>
      import('./pages/selecionar-estabelecimento/selecionar-estabelecimento').then(
        (m) => m.SelecionarEstabelecimentoComponent,
      ),
  },

  { path: 'painel-gestor', redirectTo: 'operacional/gestor', pathMatch: 'full' },
  { path: 'painel-funcionario', redirectTo: 'operacional', pathMatch: 'full' },
  { path: 'producao', redirectTo: 'operacional/producao', pathMatch: 'full' },
  { path: 'categorias', redirectTo: 'operacional/categorias', pathMatch: 'full' },
  { path: 'funcionarios', redirectTo: 'operacional/funcionarios', pathMatch: 'full' },
  { path: 'alimentos', redirectTo: 'operacional/alimentos', pathMatch: 'full' },
  { path: 'descartes', redirectTo: 'operacional/descartes', pathMatch: 'full' },
  { path: 'sobras', redirectTo: 'operacional/sobras', pathMatch: 'full' },
  { path: 'vendas', redirectTo: 'operacional/vendas', pathMatch: 'full' },
];
