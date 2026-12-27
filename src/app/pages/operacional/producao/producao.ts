import { mensagemApi } from '../../../core/api-erro';
import { AuthService } from '../../../core/services/auth.service';
import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Alimento, RegistroProducao } from '../../../core/models/operacional.model';
import { AlimentoService } from '../../../core/services/alimento.service';
import { ProducaoService } from '../../../core/services/producao.service';

@Component({
  selector: 'app-producao',
  imports: [ReactiveFormsModule],
  templateUrl: './producao.html',
  styleUrl: './producao.css',
})
export class Producao implements OnInit {
  private auth = inject(AuthService);
  gestor = computed(() => this.auth.contextoAtivo()?.perfil === 'GESTOR');
  private fb = inject(FormBuilder);
  private producaoService = inject(ProducaoService);
  private alimentoService = inject(AlimentoService);

  registros = signal<RegistroProducao[]>([]);
  alimentos = signal<Alimento[]>([]);
  carregando = signal(false);
  erro = signal('');
  editandoId = signal<number | null>(null);

  // Data de hoje no formato AAAA-MM-DD, no horário do seu computador
  private hoje(): string {
    const d = new Date();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mes}-${dia}`;
  }

  form = this.fb.nonNullable.group({
    alimentoId: [0, [Validators.min(1)]],
    quantidade: [0, [Validators.required, Validators.min(0.001)]],
    data: [this.hoje(), [Validators.required]],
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

  ngOnInit(): void {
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
    this.producaoService.listar().subscribe({
      next: (lista) => {
        this.registros.set(lista);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível carregar a produção.');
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
      id === null ? this.producaoService.criar(dados) : this.producaoService.atualizar(id, dados);

    chamada.subscribe({
      next: () => {
        this.cancelarEdicao();
        this.carregar();
      },
      error: (e) => this.erro.set(mensagemApi(e, 'Não foi possível salvar o registro.')),
    });
  }

  editar(registro: RegistroProducao): void {
    this.editandoId.set(registro.id);
    this.form.setValue({
      alimentoId: registro.alimentoId,
      quantidade: registro.quantidade,
      data: registro.data,
    });
  }

  cancelarEdicao(): void {
    this.editandoId.set(null);
    this.form.reset({ alimentoId: 0, quantidade: 0, data: this.hoje() });
  }

  excluir(registro: RegistroProducao): void {
    if (!confirm('Excluir este registro de produção?')) {
      return;
    }
    this.producaoService.excluir(registro.id).subscribe({
      next: () => this.carregar(),
      error: (e) => this.erro.set(mensagemApi(e, 'Não foi possível excluir o registro.')),
    });
  }
}
