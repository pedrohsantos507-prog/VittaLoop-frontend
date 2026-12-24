import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../api.config';
import { UsuarioLogado, VinculoOrganizacao } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private router = inject(Router);

  // Signals para reatividade no menu e telas
  usuarioAtual = signal<UsuarioLogado | null>(null);
  contextoAtivo = signal<VinculoOrganizacao | null>(null);

  private http = inject(HttpClient);
  token = signal<string | null>(null);
  private readonly chave = 'reaproveita.sessao.v1';
  private expira: ReturnType<typeof setTimeout> | undefined;
  constructor() {
    try {
      const raw = sessionStorage.getItem(this.chave);
      if (!raw) return;
      const s = JSON.parse(raw);
      if (!s.usuario || !Array.isArray(s.usuario.vinculos) || !this.validade(s.token)) {
        sessionStorage.removeItem(this.chave);
        return;
      }
      this.usuarioAtual.set(s.usuario);
      this.contextoAtivo.set(s.contexto ?? null);
      this.token.set(s.token);
      this.persistir();
    } catch {
      sessionStorage.removeItem(this.chave);
    }
  }
  private validade(token: string | null): number {
    try {
      const payload = token!.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const exp = Number(JSON.parse(atob(payload)).exp) * 1000;
      return Number.isFinite(exp) && exp > Date.now() ? exp : 0;
    } catch {
      return 0;
    }
  }
  autenticado(): boolean {
    return !!this.usuarioAtual() && !!this.validade(this.token());
  }
  private persistir(): void {
    clearTimeout(this.expira);
    const exp = this.validade(this.token());
    if (!exp || !this.usuarioAtual()) return;
    try {
      sessionStorage.setItem(
        this.chave,
        JSON.stringify({
          usuario: this.usuarioAtual(),
          contexto: this.contextoAtivo(),
          token: this.token(),
        }),
      );
    } catch {
      /* sessão em memória */
    }
    this.expira = setTimeout(
      () => {
        if (!this.autenticado()) this.logout();
        else this.persistir();
      },
      Math.min(exp - Date.now(), 2147483647),
    );
  }

  painel(): string {
    if (!this.autenticado()) {
      return '/login';
    }

    if (this.usuarioAtual()?.isAdminGeral) {
      return '/admin';
    }

    const c = this.contextoAtivo();

    if (!c || c.status !== 'APROVADA') {
      return '/status-organizacoes';
    }

    if (c.tipo === 'ESTABELECIMENTO') {
      if (c.perfil === 'GESTOR') {
        return '/operacional/gestor';
      }

      if (c.perfil === 'FUNCIONARIO') {
        return '/operacional';
      }
    }

    if (c.tipo === 'INSTITUICAO' && c.perfil === 'REPRESENTANTE') {
      return '/instituicao';
    }

    return '/status-organizacoes';
  }

  login(email: string, senha: string): Observable<UsuarioLogado> {
    return this.http
      .post<UsuarioLogado & { token: string }>(`${API_URL}/auth/login`, { email, senha })
      .pipe(tap((u) => this.token.set(u.token)));
  }

  iniciarSessao(usuario: UsuarioLogado): void {
    const { id, nome, email, isAdminGeral, vinculos } = usuario;
    this.usuarioAtual.set({ id, nome, email, isAdminGeral, vinculos });
    this.contextoAtivo.set(null);
    this.persistir();

    if (usuario.isAdminGeral) {
      this.router.navigate(['/admin/dashboard']);
      return;
    }

    if (usuario.vinculos.length === 0) {
      const tipo = sessionStorage.getItem('reaproveita.cadastro.' + usuario.email.toLowerCase());
      this.router.navigate([
        tipo === 'estabelecimento'
          ? '/organizacoes/cadastro-estabelecimento'
          : tipo === 'instituicao'
            ? '/organizacoes/cadastro-instituicao'
            : '/organizacoes/status',
      ]);
    } else if (usuario.vinculos.length === 1) {
      this.selecionarContexto(usuario.vinculos[0]);
    } else {
      // Múltiplos vínculos -> vai para /selecionar-contexto conforme Etapa 2
      this.router.navigate(['/selecionar-contexto']);
    }
  }

  selecionarContexto(vinculo: VinculoOrganizacao): void {
    if (!this.autenticado()) {
      this.logout();
      return;
    }

    if (vinculo.status !== 'APROVADA') {
      this.contextoAtivo.set(vinculo);
      this.persistir();
      this.router.navigate(['/status-organizacoes']);
      return;
    }

    const usuarioId = this.usuarioAtual()?.id;

    this.http
      .post<{ token: string }>(`${API_URL}/auth/contexto`, { organizacaoId: vinculo.organizacaoId })
      .subscribe({
        next: (r) => {
          if (this.usuarioAtual()?.id !== usuarioId || !this.autenticado()) {
            return;
          }

          this.token.set(r.token);
          this.contextoAtivo.set(vinculo);
          this.persistir();

          this.router.navigateByUrl(this.painel());
        },
        error: () => {
          if (this.usuarioAtual()?.id === usuarioId) {
            this.logout();
          }
        },
      });
  }

  cadastrarConta(dados: {
    nome: string;
    email: string;
    senha: string;
    telefone?: string;
    termos: boolean;
  }): Observable<{ sucesso: boolean }> {
    return this.http.post<{ sucesso: boolean }>(`${API_URL}/auth/cadastro`, dados);
  }

  logout(): void {
    clearTimeout(this.expira);
    sessionStorage.removeItem(this.chave);
    this.token.set(null);
    this.usuarioAtual.set(null);
    this.contextoAtivo.set(null);
    this.router.navigate(['/login']);
  }
}
