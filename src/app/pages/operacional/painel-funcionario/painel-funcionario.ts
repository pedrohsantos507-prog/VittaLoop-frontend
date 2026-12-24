import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { ProducaoService } from '../../../core/services/producao.service';
import { VendaService } from '../../../core/services/venda.service';
import { SobraService } from '../../../core/services/sobra.service';
import { DescarteService } from '../../../core/services/descarte.service';

@Component({
  selector: 'app-painel-funcionario',
  imports: [RouterLink],
  templateUrl: './painel-funcionario.html',
  styleUrl: './painel-funcionario.css',
})
export class PainelFuncionario implements OnInit {
  auth = inject(AuthService);
  private producaoService = inject(ProducaoService);
  private vendaService = inject(VendaService);
  private sobraService = inject(SobraService);
  private descarteService = inject(DescarteService);

  carregando = signal(false);
  erro = signal('');

  // Quantidade de registros feitos hoje
  totalProducao = signal(0);
  totalVendas = signal(0);
  totalSobras = signal(0);
  totalDescartes = signal(0);

  // Data de hoje no formato AAAA-MM-DD, no horário do seu computador
  private hoje(): string {
    const d = new Date();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mes}-${dia}`;
  }

  ngOnInit(): void {
    this.carregarResumo();
  }

  // Busca as 4 listas ao mesmo tempo e conta só as de hoje
  carregarResumo(): void {
    this.carregando.set(true);
    this.erro.set('');
    const hoje = this.hoje();

    forkJoin({
      producao: this.producaoService.listar(),
      vendas: this.vendaService.listar(),
      sobras: this.sobraService.listar(),
      descartes: this.descarteService.listar(),
    }).subscribe({
      next: (r) => {
        this.totalProducao.set(r.producao.filter((x) => x.data === hoje).length);
        this.totalVendas.set(r.vendas.filter((x) => x.data === hoje).length);
        this.totalSobras.set(r.sobras.filter((x) => x.data === hoje).length);
        this.totalDescartes.set(r.descartes.filter((x) => x.data === hoje).length);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível carregar o resumo de hoje.');
        this.carregando.set(false);
      },
    });
  }
}
