import { toSignal } from '@angular/core/rxjs-interop';
import { mensagemApi } from '../../../core/api-erro';
import { saldoLote } from '../../../core/lote';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { finalize } from 'rxjs';
import { ProducaoService } from '../../../core/services/producao.service';
import { RegistroProducao } from '../../../core/models/operacional.model';
import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Alimento, RegistroSobra } from '../../../core/models/operacional.model';
import { AlimentoService } from '../../../core/services/alimento.service';
import { SobraService } from '../../../core/services/sobra.service';

@Component({
  selector: 'app-sobras',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './sobras.html',
  styleUrl: './sobras.css',
})
export class Sobras implements OnInit {
  private producaoService = inject(ProducaoService);
  private fb = inject(FormBuilder);
  private sobraService = inject(SobraService);
  private alimentoService = inject(AlimentoService);

  registros = signal<RegistroSobra[]>([]);
  alimentos = signal<Alimento[]>([]);
  carregando = signal(false);
  erro = signal('');
  sucesso = signal('');
  salvando = signal(false);
  private auth = inject(AuthService);
  gestor = computed(() => this.auth.contextoAtivo()?.perfil === 'GESTOR');
  editandoId = signal<number | null>(null);

  // Opções de destino da sobra (o texto escolhido é enviado para a API)
  destinos = ['Doação', 'Consumo interno', 'Reaproveitamento'];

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
    destino: [''],
  });

  private valoresForm = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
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
  filtro = signal('');
  filtrados = computed(() => {
    const termo = this.busca().trim().toLocaleLowerCase('pt-BR');
    return this.registros().filter(
      (r) =>
        [this.nomeAlimento(r.alimentoId), r.data, r.destino].some((valor) =>
          String(valor ?? '')
            .toLocaleLowerCase('pt-BR')
            .includes(termo),
        ) &&
        (!this.filtro() || String(r.destino ?? '') === this.filtro()),
    );
  });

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
    this.carregando.set(true);
    this.carregarLotes();
    this.sobraService.listar().subscribe({
      next: (lista) => {
        this.registros.set(lista);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível carregar as sobras.');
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

    const dados = this.form.getRawValue();
    const id = this.editandoId();

    const chamada =
      id === null ? this.sobraService.criar(dados) : this.sobraService.atualizar(id, dados);

    this.salvando.set(true);
    chamada.pipe(finalize(() => this.salvando.set(false))).subscribe({
      next: () => {
        this.cancelarEdicao();
        this.sucesso.set('Sobra registrada com sucesso.');
        this.carregar();
      },
      error: (e) => {
        this.erro.set(mensagemApi(e, 'Não foi possível salvar o registro.'));
        this.carregarLotes();
      },
    });
  }

  editar(registro: RegistroSobra): void {
    this.editandoId.set(registro.id);
    this.form.setValue({
      producaoId: registro.producaoId ?? 0,
      alimentoId: registro.alimentoId,
      quantidade: registro.quantidade,
      data: registro.data,
      destino: registro.destino ?? '',
    });
  }

  cancelarEdicao(): void {
    this.editandoId.set(null);
    this.form.reset({
      producaoId: 0,
      alimentoId: 0,
      quantidade: 0,
      data: this.hoje(),
      destino: '',
    });
  }

  excluir(registro: RegistroSobra): void {
    if (!confirm('Excluir este registro de sobra?')) {
      return;
    }
    this.sobraService.excluir(registro.id).subscribe({
      next: () => this.carregar(),
      error: (e) => this.erro.set(mensagemApi(e, 'Não foi possível excluir o registro.')),
    });
  }
}
