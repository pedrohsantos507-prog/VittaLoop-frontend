import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import {
  Alimento,
  RegistroProducao,
  RegistroVenda,
  RegistroSobra,
  RegistroDescarte,
} from '../../../core/models/operacional.model';
import { AlimentoService } from '../../../core/services/alimento.service';
import { VendaService } from '../../../core/services/venda.service';
import { ProducaoService } from '../../../core/services/producao.service';
import { SobraService } from '../../../core/services/sobra.service';
import { DescarteService } from '../../../core/services/descarte.service';

@Component({
  selector: 'app-vendas',
  imports: [ReactiveFormsModule],
  templateUrl: './vendas.html',
  styleUrl: './vendas.css',
})
export class Vendas implements OnInit {
  private fb = inject(FormBuilder);
  private vendaService = inject(VendaService);
  private alimentoService = inject(AlimentoService);
  private producaoService = inject(ProducaoService);
  private sobraService = inject(SobraService);
  private descarteService = inject(DescarteService);

  registros = signal<RegistroVenda[]>([]);
  alimentos = signal<Alimento[]>([]);
  carregando = signal(false);
  erro = signal('');
  editandoId = signal<number | null>(null);

  // ----- Dashboard mensal -----
  dashboard = signal<{
    producao: RegistroProducao[];
    vendas: RegistroVenda[];
    sobras: RegistroSobra[];
    descartes: RegistroDescarte[];
  } | null>(null);
  mesEscolhido = signal(this.hoje().slice(0, 7));
  moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

  // Últimos 6 meses, com o valor vendido em cada um
  meses = computed(() => {
    const vendas = this.dashboard()?.vendas ?? [];
    const agora = new Date();
    const lista = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(agora.getFullYear(), agora.getMonth() - 5 + i, 1);
      const chave = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const valor = vendas
        .filter((v) => v.data.slice(0, 7) === chave)
        .reduce((total, v) => total + Number(v.valorTotal), 0);
      return {
        chave,
        valor,
        nome: d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }),
      };
    });
    const maior = Math.max(1, ...lista.map((m) => m.valor));
    return lista.map((m) => ({ ...m, altura: (m.valor / maior) * 100 }));
  });

  // Uma linha por alimento no mês escolhido
  linhas = computed(() => {
    const d = this.dashboard();
    if (!d) {
      return [];
    }
    const mes = this.mesEscolhido();
    const todos = [...d.producao, ...d.vendas, ...d.sobras, ...d.descartes];
    const ids = [
      ...new Set(todos.filter((r) => r.data.slice(0, 7) === mes).map((r) => r.alimentoId)),
    ];
    return ids.map((id) => ({
      id,
      entrou: this.somar(d.producao, mes, id),
      vendido: this.somar(d.vendas, mes, id),
      sobrou: this.somar(d.sobras, mes, id),
      descartado: this.somar(d.descartes, mes, id),
    }));
  });

  private somar(
    lista: { alimentoId: number; quantidade: number; data: string }[],
    mes: string,
    id: number,
  ): number {
    return lista
      .filter((r) => r.alimentoId === id && r.data.slice(0, 7) === mes)
      .reduce((total, r) => total + Number(r.quantidade), 0);
  }

  carregarDashboard(): void {
    forkJoin({
      producao: this.producaoService.listar(),
      vendas: this.vendaService.listar(),
      sobras: this.sobraService.listar(),
      descartes: this.descarteService.listar(),
    }).subscribe({
      next: (r) => this.dashboard.set(r),
      error: () => this.dashboard.set(null),
    });
  }

  // Data de hoje no formato AAAA-MM-DD, no horário do seu computador
  private hoje(): string {
    const d = new Date();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mes}-${dia}`;
  }

  lotes = signal<RegistroProducao[]>([]);
  form = this.fb.nonNullable.group({
    producaoId: [0, [Validators.min(1)]],
    alimentoId: [0, [Validators.min(1)]],
    quantidade: [0, [Validators.required, Validators.min(0.01)]],
    data: [this.hoje(), [Validators.required]],
  });

  // Acompanha o que a pessoa digita no formulário
  private valoresForm = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });

  // Valor total = preço do alimento escolhido x quantidade
  valorCalculado = computed(() => {
    const v = this.valoresForm();
    const alimento = this.alimentos().find((a) => a.id === v.alimentoId);
    if (!alimento || !v.quantidade) {
      return 0;
    }
    return alimento.precoUnitario * v.quantidade;
  });

  busca = signal('');
  filtrados = computed(() => {
    const termo = this.busca().trim().toLocaleLowerCase('pt-BR');
    return this.registros().filter((r) =>
      [this.nomeAlimento(r.alimentoId), r.data].some((valor) =>
        String(valor ?? '')
          .toLocaleLowerCase('pt-BR')
          .includes(termo),
      ),
    );
  });

  faturamento = computed(() =>
    this.filtrados().reduce((total, venda) => total + venda.valorTotal, 0),
  );

  ngOnInit(): void {
    this.producaoService
      .listar()
      .subscribe({
        next: (r) => this.lotes.set(r),
        error: () => this.erro.set('Falha ao carregar lotes'),
      });
    this.carregarAlimentos();
    this.carregar();
  }

  carregarAlimentos(): void {
    this.alimentoService.listar().subscribe({
      next: (lista) => this.alimentos.set(lista),
      error: () => this.erro.set('Não foi possível carregar os alimentos.'),
    });
  }

  carregar(): void {
    this.carregarDashboard();
    this.carregando.set(true);
    this.erro.set('');
    this.vendaService.listar().subscribe({
      next: (lista) => {
        this.registros.set(lista);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível carregar as vendas.');
        this.carregando.set(false);
      },
    });
  }

  nomeAlimento(id: number): string {
    return this.alimentos().find((a) => a.id === id)?.nome ?? '-';
  }

  unidadeAlimento(id: number): string {
    return this.alimentos().find((a) => a.id === id)?.unidadeMedida ?? '';
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // Junta os dados do formulário com o valor total calculado
    const dados = { ...this.form.getRawValue(), valorTotal: this.valorCalculado() };
    const id = this.editandoId();

    const chamada =
      id === null ? this.vendaService.criar(dados) : this.vendaService.atualizar(id, dados);

    chamada.subscribe({
      next: () => {
        this.cancelarEdicao();
        this.carregar();
      },
      error: () => this.erro.set('Não foi possível salvar a venda.'),
    });
  }

  editar(registro: RegistroVenda): void {
    this.editandoId.set(registro.id);
    this.form.setValue({
      producaoId: registro.producaoId,
      alimentoId: registro.alimentoId,
      quantidade: registro.quantidade,
      data: registro.data,
    });
  }

  cancelarEdicao(): void {
    this.editandoId.set(null);
    this.form.reset({ producaoId: 0, alimentoId: 0, quantidade: 0, data: this.hoje() });
  }

  excluir(registro: RegistroVenda): void {
    if (!confirm('Excluir esta venda?')) {
      return;
    }
    this.vendaService.excluir(registro.id).subscribe({
      next: () => this.carregar(),
      error: () => this.erro.set('Não foi possível excluir a venda.'),
    });
  }
}
