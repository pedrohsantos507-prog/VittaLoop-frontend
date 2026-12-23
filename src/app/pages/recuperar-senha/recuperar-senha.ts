import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../../core/api.config';
@Component({
  selector: 'app-recuperar-senha',
  imports: [FormsModule, RouterLink],
  templateUrl: './recuperar-senha.html',
  styleUrl: './recuperar-senha.css',
})
export class RecuperarSenha {
  http = inject(HttpClient);
  api = API_URL;
  mensagem = signal('');
  falha = () =>
    this.mensagem.set('Não foi possível concluir a operação. Verifique os dados e a sessão.');
  email = '';
  token = '';
  senha = '';
  solicitar() {
    this.http
      .post(this.api + '/conta/recuperar', { email: this.email })
      .subscribe({
        next: () =>
          this.mensagem.set(
            'Se a conta existir, o código será enviado. Em teste local, consulte o terminal da API.',
          ),
        error: this.falha,
      });
  }
  concluir() {
    this.http
      .post(this.api + '/conta/redefinir', { token: this.token, senha: this.senha })
      .subscribe({ next: () => this.mensagem.set('Operação concluída.'), error: this.falha });
  }
}
