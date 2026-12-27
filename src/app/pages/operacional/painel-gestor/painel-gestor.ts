import { RouterLink } from '@angular/router';
import { mensagemApi } from '../../../core/api-erro';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../../../core/api.config';
import { Component, OnInit, inject, signal, computed } from '@angular/core';
import {
  RegistroProducao,
  RegistroVenda,
  RegistroSobra,
  RegistroDescarte,
} from '../../../core/models/operacional.model';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { ProducaoService } from '../../../core/services/producao.service';
import { VendaService } from '../../../core/services/venda.service';
import { SobraService } from '../../../core/services/sobra.service';
import { DescarteService } from '../../../core/services/descarte.service';

@Component({
  selector: 'app-painel-gestor',
  imports: [RouterLink],
  templateUrl: './painel-gestor.html',
  styleUrl: './painel-gestor.css',
})
export class PainelGestor implements OnInit {
  auth = inject(AuthService);
  private http = inject(HttpClient);
  recomendacoes = signal<
    { nome: string; unidadeMedida: string; sugestao: number; temHistorico: boolean }[]
  >([]);
  erroRecomendacoes = signal('');
  carregandoRecomendacoes = signal(false);
  carregarRecomendacoes() {
    this.erroRecomendacoes.set('');
    this.carregandoRecomendacoes.set(true);
    this.http
      .get<{ nome: string; unidadeMedida: string; sugestao: number; temHistorico: boolean }[]>(
        API_URL + '/recomendacoes',
      )
      .subscribe({
        next: (r) => {
          this.recomendacoes.set(r);
          this.carregandoRecomendacoes.set(false);
        },
        error: (e) => {
          this.recomendacoes.set([]);
          this.erroRecomendacoes.set(mensagemApi(e, 'Não foi possível carregar as sugestões.'));
          this.carregandoRecomendacoes.set(false);
        },
      });
  }
  private producaoService = inject(ProducaoService);
  private vendaService = inject(VendaService);
  private sobraService = inject(SobraService);
  private descarteService = inject(DescarteService);

  carregando = signal(false);
  erro = signal('');

  periodo = signal(7);
  dados = signal<{
    producao: RegistroProducao[];
    vendas: RegistroVenda[];
    sobras: RegistroSobra[];
    descartes: RegistroDescarte[];
  } | null>(null);
  moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  dias = computed(() =>
    Array.from({ length: this.periodo() }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - this.periodo() + 1 + i);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }),
  );
  serie = computed(() => {
    const r = this.dados();
    return this.dias().map((data) => ({
      data,
      producao: r?.producao.filter((x) => x.data.slice(0, 10) === data).length ?? 0,
      vendas: r?.vendas.filter((x) => x.data.slice(0, 10) === data).length ?? 0,
      sobras: r?.sobras.filter((x) => x.data.slice(0, 10) === data).length ?? 0,
      descartes: r?.descartes.filter((x) => x.data.slice(0, 10) === data).length ?? 0,
    }));
  });
  totalProducao = computed(() => this.serie().reduce((s, x) => s + x.producao, 0));
  totalVendas = computed(() => this.serie().reduce((s, x) => s + x.vendas, 0));
  totalSobras = computed(() => this.serie().reduce((s, x) => s + x.sobras, 0));
  totalDescartes = computed(() => this.serie().reduce((s, x) => s + x.descartes, 0));
  valorVendido = computed(
    () =>
      this.dados()
        ?.vendas.filter((x) => this.dias().includes(x.data.slice(0, 10)))
        .reduce((s, x) => s + Number(x.valorTotal), 0) ?? 0,
  );
  lotesAbertos = computed(() =>
    (this.dados()?.producao ?? []).filter((p) => (p.saldo ?? 0) > 0 && p.alimentoAtivo !== false),
  );
  faturamentoDia = computed(() =>
    this.dias().map((data) => ({
      data,
      valor:
        this.dados()
          ?.vendas.filter((v) => v.data === data)
          .reduce((s, v) => s + Number(v.valorTotal), 0) ?? 0,
    })),
  );
  maiorFaturamento = computed(() => Math.max(1, ...this.faturamentoDia().map((d) => d.valor)));
  formatar(n: number): string {
    return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 }).format(n);
  }
  maximo = computed(() =>
    Math.max(1, ...this.serie().flatMap((x) => [x.producao, x.vendas, x.sobras, x.descartes])),
  );
  largura(n: number): number {
    return (100 * n) / this.maximo();
  }

  ngOnInit(): void {
    this.carregarResumo();
    this.carregarRecomendacoes();
  }

  // Busca as 4 listas ao mesmo tempo e calcula o dashboard
  carregarResumo(): void {
    this.carregando.set(true);
    this.erro.set('');
    this.dados.set(null);

    forkJoin({
      producao: this.producaoService.listar(),
      vendas: this.vendaService.listar(),
      sobras: this.sobraService.listar(),
      descartes: this.descarteService.listar(),
    }).subscribe({
      next: (r) => {
        this.dados.set(r);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível carregar o dashboard.');
        this.carregando.set(false);
      },
    });
  }
}
