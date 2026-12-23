import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../../core/api.config';
@Component({
  selector: 'app-instituicao',
  imports: [FormsModule],
  templateUrl: './instituicao.html',
  styleUrl: './instituicao.css',
})
export class Instituicao {
  http = inject(HttpClient);
  api = API_URL;
  mensagem = signal('');
  falha = () =>
    this.mensagem.set('Não foi possível concluir a operação. Verifique os dados e a sessão.');
  lista = signal<any[]>([]);
  sobras = signal<any[]>([]);
  dados = {
    sobraId: 0,
    prazoRetirada: '',
    prazoConsumo: '',
    armazenamento: '',
    embalagemAdequada: false,
    observacao: '',
  };
  carregar() {
    this.http
      .get<any[]>(this.api + '/doacoes')
      .subscribe({ next: (r) => this.lista.set(r), error: this.falha });
  }
  ngOnInit() {
    this.carregar();
  }
  mudar(id: number, status: string) {
    this.http
      .put(this.api + '/doacoes/' + id + '/status', { status })
      .subscribe({ next: () => this.carregar(), error: this.falha });
  }
}
