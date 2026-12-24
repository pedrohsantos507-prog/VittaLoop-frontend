import { ProducaoService } from '../../../core/services/producao.service';
import { RegistroProducao } from '../../../core/models/operacional.model';
import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Alimento, RegistroSobra } from '../../../core/models/operacional.model';
import { AlimentoService } from '../../../core/services/alimento.service';
import { SobraService } from '../../../core/services/sobra.service';

@Component({
  selector: 'app-sobras',
  imports: [ReactiveFormsModule],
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
    quantidade: [0, [Validators.required, Validators.min(0.01)]],
    data: [this.hoje(), [Validators.required]],
    destino: [''],
  });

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
      id === null ? this.sobraService.criar(dados) : this.sobraService.atualizar(id, dados);

    chamada.subscribe({
      next: () => {
        this.cancelarEdicao();
        this.carregar();
      },
      error: () => this.erro.set('Não foi possível salvar a sobra.'),
    });
  }

  editar(registro: RegistroSobra): void {
    this.editandoId.set(registro.id);
    this.form.setValue({
      producaoId: registro.producaoId,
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
      error: () => this.erro.set('Não foi possível excluir o registro.'),
    });
  }
}
