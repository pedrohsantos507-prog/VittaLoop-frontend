import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
@Component({
  selector: 'app-conta',
  imports: [RouterLink],
  template: `<section class="conta-pagina">
    <h1>Configurações da conta</h1>
    <article>
      <h2>Meu perfil</h2>
      <p>Nome: {{ auth.usuarioAtual()?.nome }}</p>
      <p>E-mail: {{ auth.usuarioAtual()?.email }}</p>
      <p>
        Perfil:
        {{
          auth.usuarioAtual()?.isAdminGeral
            ? 'Administrador geral'
            : auth.contextoAtivo()?.perfil || 'Sem contexto ativo'
        }}
      </p>
      <p>Organização: {{ auth.contextoAtivo()?.nomeOrganizacao || 'Nenhuma selecionada' }}</p>
      <a routerLink="/status-organizacoes">Minhas organizações</a>
      @if ((auth.usuarioAtual()?.vinculos?.length ?? 0) > 1) {
        <a routerLink="/selecionar-contexto">Trocar organização</a>
      }
      @if (
        auth.contextoAtivo()?.perfil === 'GESTOR' && auth.contextoAtivo()?.status === 'APROVADA'
      ) {
        <a routerLink="/operacional/configuracoes">Editar estabelecimento</a>
      }
    </article>
    <article>
      <h2>Segurança</h2>
      <p>A sessão permanece nesta aba até sair ou o token expirar.</p>
      <p>A edição de dados pessoais e a alteração de senha dependem de endpoints do backend.</p>
      <button (click)="auth.logout()">Sair da conta</button>
    </article>
  </section>`,
  styles: [
    `
      .conta-pagina {
        max-width: 850px;
        margin: auto;
        padding: 28px;
        color: #eeeaff;
      }
      article {
        background: #191d38;
        border: 1px solid #34385d;
        border-radius: 16px;
        padding: 22px;
        margin: 18px 0;
      }
      a,
      button {
        display: inline-block;
        margin: 6px;
        padding: 12px;
        border: 0;
        border-radius: 8px;
        background: #7954d1;
        color: white;
        text-decoration: none;
        cursor: pointer;
      }
    `,
  ],
})
export class Conta {
  auth = inject(AuthService);
}
