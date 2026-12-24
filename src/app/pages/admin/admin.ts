import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../../core/api.config';
@Component({
  selector: 'app-admin',
  imports: [FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin {
  http = inject(HttpClient);
  api = API_URL;
  mensagem = signal('');
  falha = () =>
    this.mensagem.set('Não foi possível concluir a operação. Verifique os dados e a sessão.');
  lista = signal<any[]>([]);
  carregar() {
    this.http
      .get<any[]>(this.api + '/organizacoes')
      .subscribe({ next: (r) => this.lista.set(r), error: this.falha });
  }
  ngOnInit() {
    this.carregar();
    this.verUsuarios();
  }
  usuarios = signal<any[]>([]);
  mudar(id: number, status: string) {
    this.http
      .put(this.api + '/organizacoes/' + id + '/status', { status })
      .subscribe({ next: () => this.carregar(), error: this.falha });
  }
  ativar(id: number, ativo: boolean) {
    this.http
      .put(this.api + '/organizacoes/usuarios/' + id + '/ativo', { ativo })
      .subscribe({ next: () => this.verUsuarios(), error: this.falha });
  }
  verUsuarios() {
    this.http
      .get<any[]>(this.api + '/organizacoes/usuarios')
      .subscribe({ next: (r) => this.usuarios.set(r), error: this.falha });
  }
}
