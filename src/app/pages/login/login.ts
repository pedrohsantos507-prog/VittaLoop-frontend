import { AuthService } from '../../core/services/auth.service';

import { Component, inject, signal } from '@angular/core';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private auth = inject(AuthService);
  erro = signal('');
  entrar(event: Event, email: string, senha: string) {
    event.preventDefault();
    this.erro.set('');
    this.auth.login(email, senha).subscribe({
      next: (u) => this.auth.iniciarSessao(u),
      error: (e) =>
        this.erro.set(
          e.status === 401
            ? 'E-mail ou senha inválidos, ou conta inativa.'
            : e.status === 0
              ? 'API indisponível. Confira se o backend está em execução.'
              : 'Não foi possível entrar. Erro HTTP ' + e.status + '.',
        ),
    });
  }
}
