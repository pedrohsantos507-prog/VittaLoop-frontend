import { AuthService } from '../../../core/services/auth.service';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../../../core/api.config';
@Component({
  selector: 'app-cadastro-estabelecimento',
  imports: [FormsModule, RouterLink],
  templateUrl: './cadastro-estabelecimento.html',
  styleUrl: './cadastro-estabelecimento.css',
})
export class CadastroEstabelecimento {
  private auth = inject(AuthService);
  private router = inject(Router);
  http = inject(HttpClient);
  api = API_URL;
  mensagem = signal('');
  falha = () =>
    this.mensagem.set('Não foi possível concluir a operação. Verifique os dados e a sessão.');
  dados = {
    tipo: 'ESTABELECIMENTO',
    nome: '',
    cnpj: '',
    email: '',
    telefone: '',
    cep: '',
    logradouro: '',
    numero: '',
    bairro: '',
    cidade: '',
    uf: '',
    categoria: '',
  };
  salvar() {
    this.http.post(this.api + '/organizacoes', this.dados).subscribe({
      next: () => {
        const email = this.auth.usuarioAtual()?.email;
        if (email) sessionStorage.removeItem('reaproveita.cadastro.' + email.toLowerCase());
        this.router.navigate(['/status-organizacoes'], { queryParams: { enviado: '1' } });
      },
      error: this.falha,
    });
  }
}
