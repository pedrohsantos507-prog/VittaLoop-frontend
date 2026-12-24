import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../../core/api.config';
@Component({
  selector: 'app-confirmar-email',
  imports: [FormsModule, RouterLink],
  templateUrl: './confirmar-email.html',
  styleUrl: './confirmar-email.css',
})
export class ConfirmarEmail {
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
      .post(this.api + '/conta/confirmacao', { email: this.email })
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
      .post(this.api + '/conta/confirmar', { token: this.token, senha: this.senha })
      .subscribe({ next: () => this.mensagem.set('Operação concluída.'), error: this.falha });
  }
}
