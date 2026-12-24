import { ProducaoService } from '../../../core/services/producao.service';
import { RegistroProducao } from '../../../core/models/operacional.model';
import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Alimento, RegistroDescarte } from '../../../core/models/operacional.model';
import { AlimentoService } from '../../../core/services/alimento.service';
import { DescarteService } from '../../../core/services/descarte.service';

@Component({
  selector: 'app-descartes',
  imports: [ReactiveFormsModule],
  templateUrl: './descartes.html',
  styleUrl: './descartes.css',
})
export class Descartes implements OnInit {
  private producaoService = inject(ProducaoService);
  private fb = inject(FormBuilder);
  private descarteService = inject(DescarteService);
  private alimentoService = inject(AlimentoService);

  registros = signal<RegistroDescarte[]>([]);
  alimentos = signal<Alimento[]>([]);
  carregando = signal(false);
  erro = signal('');
  editandoId = signal<number | null>(null);

  // Opções de motivo do descarte (o texto escolhido é enviado para a API)
  motivos = ['Vencido', 'Estragado', 'Erro de preparo', 'Sobra de consumo', 'Outro'];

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
    motivo: ['', [Validators.required]],
    data: [this.hoje(), [Validators.required]],
  });

  busca = signal('');
  filtro = signal('');
  filtrados = computed(() => {
    const termo = this.busca().trim().toLocaleLowerCase('pt-BR');
    return this.registros().filter(
      (r) =>
        [this.nomeAlimento(r.alimentoId), r.data, r.motivo].some((valor) =>
          String(valor ?? '')
            .toLocaleLowerCase('pt-BR')
            .includes(termo),
        ) &&
        (!this.filtro() || String(r.motivo ?? '') === this.filtro()),
    );
  });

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
    this.carregando.set(true);
    this.erro.set('');
    this.descarteService.listar().subscribe({
      next: (lista) => {
        this.registros.set(lista);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível carregar os descartes.');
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

    const dados = this.form.getRawValue();
    const id = this.editandoId();

    const chamada =
      id === null ? this.descarteService.criar(dados) : this.descarteService.atualizar(id, dados);

    chamada.subscribe({
      next: () => {
        this.cancelarEdicao();
        this.carregar();
      },
      error: () => this.erro.set('Não foi possível salvar o descarte.'),
    });
  }

  editar(registro: RegistroDescarte): void {
    this.editandoId.set(registro.id);
    this.form.setValue({
      producaoId: registro.producaoId,
      alimentoId: registro.alimentoId,
      quantidade: registro.quantidade,
      motivo: registro.motivo,
      data: registro.data,
    });
  }

  cancelarEdicao(): void {
    this.editandoId.set(null);
    this.form.reset({ producaoId: 0, alimentoId: 0, quantidade: 0, motivo: '', data: this.hoje() });
  }

  excluir(registro: RegistroDescarte): void {
    if (!confirm('Excluir este registro de descarte?')) {
      return;
    }
    this.descarteService.excluir(registro.id).subscribe({
      next: () => this.carregar(),
      error: () => this.erro.set('Não foi possível excluir o registro.'),
    });
  }
}
