
import {
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';

import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';

import { AuthService } from '../../../core/services/auth.service';
import { API_URL } from '../../../core/api.config';

@Component({
  selector: 'app-status-organizacoes',
  imports: [RouterLink],
  templateUrl: './status-organizacoes.html',
  styleUrl: './status-organizacoes.css',
})
export class StatusOrganizacoes implements OnInit {


  // SERVIÇOS

  private auth = inject(AuthService);
  private http = inject(HttpClient);
  private route = inject(ActivatedRoute);

  private api = API_URL;

  // ESTADOS

  mensagem = signal('');

  lista = signal<any[]>([]);
  convites = signal<any[]>([]);

  carregando = signal(false);
  carregandoConvites = signal(false);

  convitesConsultados = signal(false);

  // INDICADORES

  totalOrganizacoes = computed(
    () => this.lista().length
  );

  totalAprovadas = computed(
    () => this.lista().filter(
      (o) => o.status === 'APROVADA'
    ).length
  );

  totalPendentes = computed(
    () => this.lista().filter(
      (o) => o.status === 'PENDENTE'
    ).length
  );

  totalRejeitadas = computed(
    () => this.lista().filter(
      (o) => o.status === 'REJEITADA'
    ).length
  );

  // INICIALIZAÇÃO


  ngOnInit(): void {

    const enviado =
      this.route.snapshot.queryParamMap.get('enviado');

    if (enviado === '1') {
      this.mensagem.set(
        'Cadastro enviado com sucesso. Aguarde a aprovação.'
      );
    }

    this.carregar();

  }

  // CARREGAR ORGANIZAÇÕES


  carregar(): void {

    this.carregando.set(true);

    this.http
      .get<any[]>(`${this.api}/organizacoes`)
      .subscribe({

        next: (resposta) => {

          this.lista.set(resposta);
          this.carregando.set(false);

        },

        error: () => {

          this.carregando.set(false);

          this.mensagem.set(
            'Não foi possível carregar as organizações.'
          );

        },

      });

  }

  // CONSULTAR CONVITES
 

  ver(): void {

    this.carregandoConvites.set(true);
    this.convitesConsultados.set(false);
    this.mensagem.set('');

    this.http
      .get<any[]>(`${this.api}/organizacoes/convites`)
      .subscribe({

        next: (resposta) => {

          this.convites.set(resposta);
          this.carregandoConvites.set(false);
          this.convitesConsultados.set(true);

        },

        error: () => {

          this.carregandoConvites.set(false);

          this.mensagem.set(
            'Não foi possível consultar os convites.'
          );

        },

      });

  }

  // ACEITAR CONVITE


  aceitar(id: number): void {

    this.http
      .post(
        `${this.api}/organizacoes/convites/${id}/aceitar`,
        {}
      )
      .subscribe({

        next: () => {

          this.ver();
          this.carregar();

          this.mensagem.set(
            'Convite aceito com sucesso! Entre novamente para atualizar seus vínculos.'
          );

        },

        error: () => {

          this.mensagem.set(
            'Não foi possível aceitar o convite.'
          );

        },

      });

  }

  // ENCERRAR SESSÃO

  sair(): void {

    this.auth.logout();

  }

}
