import { AuthService } from '../../../../core/services/auth.service';
import { Router } from '@angular/router';

import { Component, inject, signal } from '@angular/core';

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
  salvar(event: Event) {
    event.preventDefault();
    const f = new FormData(event.target as HTMLFormElement);
    const senha = String(f.get('senha'));
    if (senha !== f.get('confirmarSenha')) {
      this.erro.set('Senhas diferentes.');
      return;
    }
    this.auth
      .cadastrarConta({
        nome: String(f.get('nome')),
        email: String(f.get('email')),
        telefone: String(f.get('telefone')),
        senha,
        termos: f.has('termos'),
      })
      .subscribe({
        next: () => {
          sessionStorage.setItem(
            'reaproveita.cadastro.' + String(f.get('email')).trim().toLowerCase(),
            String(f.get('tipoUsuario')),
          );
          this.router.navigate(['/login']);
        },
        error: () => this.erro.set('Não foi possível cadastrar.'),
      });
  }
}
