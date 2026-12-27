import { mensagemApi } from '../../../core/api-erro';
import { saldoLote } from '../../../core/lote';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { finalize } from 'rxjs';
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
  imports: [ReactiveFormsModule, RouterLink],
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
  sucesso = signal('');
  salvando = signal(false);
  private auth = inject(AuthService);
  gestor = computed(() => this.auth.contextoAtivo()?.perfil === 'GESTOR');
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
  numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });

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
    quantidade: [0, [Validators.required, Validators.min(0.001)]],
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
    const precoAtual = this.loteAtual()?.precoUnitario ?? alimento?.precoUnitario;
    if (precoAtual === undefined || !v.quantidade) return 0;
    const anterior = this.registroAtual();
    const preco =
      anterior && anterior.alimentoId === v.alimentoId && anterior.quantidade > 0
        ? (anterior.valorUnitario ?? anterior.valorTotal / anterior.quantidade)
        : precoAtual;
    return Math.round(preco * v.quantidade * 100) / 100;
  });

  loteAtual = computed(() => this.lotes().find((l) => l.id === this.valoresForm().producaoId));
  registroAtual = computed(() => this.registros().find((r) => r.id === this.editandoId()));
  saldoDisponivel = computed(() => {
    const lote = this.loteAtual();
    return lote ? saldoLote(lote, this.registroAtual()) : 0;
  });
  lotesDisponiveis = computed(() =>
    this.lotes().filter(
      (l) =>
        l.alimentoAtivo !== false &&
        (saldoLote(l, this.registroAtual()) > 0 || l.id === this.registroAtual()?.producaoId),
    ),
  );
  saldo(lote: RegistroProducao): number {
    return saldoLote(lote, this.registroAtual());
  }
  formatar(n: number): string {
    return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 }).format(n);
  }
  carregarLotes(): void {
    this.producaoService.listar().subscribe({
      next: (r) => this.lotes.set(r),
      error: (e) => this.erro.set(mensagemApi(e, 'Falha ao carregar lotes.')),
    });
  }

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

  filtroData = signal('');
  vendasVisiveis = computed(() =>
    this.filtrados()
      .filter((v) => !this.filtroData() || v.data.slice(0, 7) === this.filtroData())
      .sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id),
  );
  faturamento = computed(() => this.vendasVisiveis().reduce((s, v) => s + Number(v.valorTotal), 0));
  vendasMes = computed(() =>
    this.registros().filter((v) => v.data.startsWith(this.mesEscolhido())),
  );
  totalMes = computed(() => this.vendasMes().reduce((s, v) => s + Number(v.valorTotal), 0));
  ticket = computed(() =>
    this.vendasMes().length ? this.totalMes() / this.vendasMes().length : 0,
  );

  ngOnInit(): void {
    this.form.controls.producaoId.valueChanges.subscribe((id) => {
      const lote = this.lotes().find((l) => l.id === id);
      this.form.controls.alimentoId.setValue(lote?.alimentoId ?? 0);
      if (lote && this.form.controls.data.value < lote.data)
        this.form.controls.data.setValue(lote.data);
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
    this.carregarLotes();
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
    return (
      this.alimentos().find((a) => a.id === id)?.nome ??
      this.lotes().find((l) => l.alimentoId === id)?.nomeAlimento ??
      '-'
    );
  }

  unidadeAlimento(id: number): string {
    return (
      this.alimentos().find((a) => a.id === id)?.unidadeMedida ??
      this.lotes().find((l) => l.alimentoId === id)?.unidadeMedida ??
      ''
    );
  }

  salvar(): void {
    if (this.salvando()) return;
    this.erro.set('');
    this.sucesso.set('');
    const lote = this.loteAtual();
    if (!lote) {
      this.erro.set('Selecione um lote com saldo disponível.');
      return;
    }
    this.form.controls.alimentoId.setValue(lote.alimentoId);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.erro.set('Preencha os campos obrigatórios e informe uma quantidade maior que zero.');
      return;
    }
    const quantidade = this.form.controls.quantidade.value;
    if (quantidade > this.saldoDisponivel()) {
      this.erro.set('A quantidade supera o saldo disponível deste lote.');
      return;
    }
    if (this.form.controls.data.value < lote.data) {
      this.erro.set('A data não pode ser anterior à produção.');
      return;
    }

    // Junta os dados do formulário com o valor total calculado
    const dados = { ...this.form.getRawValue(), valorTotal: this.valorCalculado() };
    const id = this.editandoId();

    const chamada =
      id === null ? this.vendaService.criar(dados) : this.vendaService.atualizar(id, dados);

    this.salvando.set(true);
    chamada.pipe(finalize(() => this.salvando.set(false))).subscribe({
      next: () => {
        this.cancelarEdicao();
        this.sucesso.set('Venda registrada com sucesso.');
        this.carregar();
      },
      error: (e) => {
        this.erro.set(mensagemApi(e, 'Não foi possível salvar o registro.'));
        this.carregarLotes();
      },
    });
  }

  editar(registro: RegistroVenda): void {
    this.editandoId.set(registro.id);
    this.form.setValue({
      producaoId: registro.producaoId ?? 0,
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
      error: (e) => this.erro.set(mensagemApi(e, 'Não foi possível excluir a venda.')),
    });
  }
}
