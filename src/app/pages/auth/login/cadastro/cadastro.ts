import { AuthService } from '../../../../core/services/auth.service';
import { Router } from '@angular/router';
import { Component, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';

type TipoUsuario = '' | 'estabelecimento' | 'usuario' | 'instituicao';

@Component({
  selector: 'app-cadastro',
  standalone: true,
  imports: [],
  templateUrl: './cadastro.html',
  styleUrl: './cadastro.css',
})
export class Cadastro {
  private auth = inject(AuthService);
  private router = inject(Router);

  erro = signal('');
  carregando = signal(false);
  tipoUsuario = signal<TipoUsuario>('');

  selecionarTipo(tipo: TipoUsuario): void {
    this.tipoUsuario.set(tipo);
    this.erro.set('');
  }

  salvar(event: Event): void {
    event.preventDefault();

    if (this.carregando()) return;

    this.erro.set('');

    const form = event.target as HTMLFormElement;
    const f = new FormData(form);

    const tipo = this.tipoUsuario();
    const nome = String(f.get('nome') ?? '').trim();
    const email = String(f.get('email') ?? '')
      .trim()
      .toLowerCase();
    const telefone = String(f.get('telefone') ?? '').trim();
    const senha = String(f.get('senha') ?? '');
    const confirmarSenha = String(f.get('confirmarSenha') ?? '');
    const termos = f.has('termos');

    if (!tipo) {
      this.erro.set('Selecione seu tipo de usuário.');
      return;
    }

    if (!nome || !email || !telefone) {
      this.erro.set('Preencha todos os campos obrigatórios.');
      return;
    }

    if (senha.length < 8) {
      this.erro.set('A senha deve possuir pelo menos 8 caracteres.');
      return;
    }

    if (senha !== confirmarSenha) {
      this.erro.set('As senhas não coincidem.');
      return;
    }

    if (!termos) {
      this.erro.set('Você precisa aceitar os termos de uso.');
      return;
    }

    this.carregando.set(true);

    this.auth
      .cadastrarConta({
        nome,
        email,
        telefone,
        senha,
        termos,
      })
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: () => {
          try {
            sessionStorage.setItem('reaproveita.cadastro.' + email, tipo);
          } catch {
            // O cadastro foi concluído mesmo sem o armazenamento local.
          }

          this.router.navigate(['/login']);
        },

        error: (resposta) => {
          if (resposta.status === 409) {
            this.erro.set('Já existe uma conta com este e-mail.');
          } else if (resposta.status === 0) {
            this.erro.set('Não foi possível conectar ao servidor.');
          } else if (resposta.status === 400) {
            this.erro.set('Verifique os dados informados.');
          } else {
            this.erro.set('Não foi possível realizar o cadastro.');
          }
        },
      });
  }
}
