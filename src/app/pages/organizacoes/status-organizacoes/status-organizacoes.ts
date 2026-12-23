import { AuthService } from '../../../core/services/auth.service';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../../../core/api.config';
@Component({
  selector: 'app-status-organizacoes',
  imports: [FormsModule, RouterLink],
  templateUrl: './status-organizacoes.html',
  styleUrl: './status-organizacoes.css',
})
export class StatusOrganizacoes {
  private auth = inject(AuthService);
  sair() {
    this.auth.logout();
  }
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
  private route = inject(ActivatedRoute);
  ngOnInit() {
    if (this.route.snapshot.queryParamMap.get('enviado') === '1')
      this.mensagem.set('Cadastro enviado. Aguarde aprovação e entre novamente.');
    this.carregar();
  }
  convites = signal<any[]>([]);
  ver() {
    this.http
      .get<any[]>(this.api + '/organizacoes/convites')
      .subscribe({ next: (r) => this.convites.set(r), error: this.falha });
  }
  aceitar(id: number) {
    this.http.post(this.api + '/organizacoes/convites/' + id + '/aceitar', {}).subscribe({
      next: () => {
        this.ver();
        this.carregar();
        this.mensagem.set('Convite aceito. Entre novamente.');
      },
      error: this.falha,
    });
  }
}
