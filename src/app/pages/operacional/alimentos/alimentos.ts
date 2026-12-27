import { AuthService } from '../../../core/services/auth.service';
import { mensagemApi } from '../../../core/api-erro';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Alimento, Categoria } from '../../../core/models/operacional.model';
import { AlimentoService } from '../../../core/services/alimento.service';
import { CategoriaService } from '../../../core/services/categoria.service';

@Component({
  selector: 'app-alimentos',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './alimentos.html',
  styleUrl: './alimentos.css',
})
export class Alimentos implements OnInit {
  private auth = inject(AuthService);
  gestor = computed(() => this.auth.contextoAtivo()?.perfil === 'GESTOR');
  private fb = inject(FormBuilder);
  private alimentoService = inject(AlimentoService);
  private categoriaService = inject(CategoriaService);

  alimentos = signal<Alimento[]>([]);
  inativos = signal<Alimento[]>([]);
  categorias = signal<Categoria[]>([]);
  carregando = signal(false);
  erro = signal('');
  sucesso = signal('');
  salvando = signal(false);
  editandoId = signal<number | null>(null);

  unidades = ['KG', 'G', 'L', 'ML', 'UN'];

  form = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.minLength(2)]],
    categoriaId: [0, [Validators.min(1)]],
    unidadeMedida: ['KG', [Validators.required]],
    precoUnitario: [0, [Validators.required, Validators.min(0)]],
  });

  busca = signal('');
  filtro = signal('');
  filtrados = computed(() => {
    const termo = this.busca().trim().toLocaleLowerCase('pt-BR');
    return this.alimentos().filter(
      (a) =>
        [a.nome, this.nomeCategoria(a.categoriaId), a.unidadeMedida].some((valor) =>
          String(valor ?? '')
            .toLocaleLowerCase('pt-BR')
            .includes(termo),
        ) &&
        (!this.filtro() || String(a.categoriaId ?? '') === this.filtro()),
    );
  });

  ngOnInit(): void {
    this.carregarCategorias();
    this.carregar();
  }

  carregarCategorias(): void {
    this.categoriaService.listar().subscribe({
      next: (lista) => this.categorias.set(lista),
      error: () => this.erro.set('Não foi possível carregar as categorias.'),
    });
  }

  reativar(alimento: Alimento): void {
    if (!confirm('Reativar "' + alimento.nome + '"?')) return;
    this.alimentoService.reativar(alimento.id).subscribe({
      next: () => {
        this.carregar();
        this.sucesso.set('Alimento reativado.');
      },
      error: (e) => this.erro.set(mensagemApi(e, 'Não foi possível reativar o alimento.')),
    });
  }

  carregar(): void {
    if (this.gestor())
      this.alimentoService.listarInativos().subscribe({
        next: (r) => this.inativos.set(r),
        error: (e) =>
          this.erro.set(mensagemApi(e, 'Não foi possível consultar os alimentos inativos.')),
      });
    this.carregando.set(true);
    this.erro.set('');
    this.alimentoService.listar().subscribe({
      next: (lista) => {
        this.alimentos.set(lista);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível carregar os alimentos.');
        this.carregando.set(false);
      },
    });
  }

  // Descobre o nome da categoria a partir do id, para mostrar na tabela
  nomeCategoria(id: number): string {
    return this.categorias().find((c) => c.id === id)?.nome ?? '-';
  }

  salvar(): void {
    if (this.salvando()) return;
    this.erro.set('');
    this.sucesso.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const dados = this.form.getRawValue();
    dados.nome = dados.nome.trim();
    if (dados.nome.length < 2) {
      this.erro.set('Informe o nome do alimento.');
      return;
    }
    const id = this.editandoId();

    const chamada =
      id === null ? this.alimentoService.criar(dados) : this.alimentoService.atualizar(id, dados);

    this.salvando.set(true);
    chamada.pipe(finalize(() => this.salvando.set(false))).subscribe({
      next: () => {
        this.cancelarEdicao();
        this.carregar();
        this.sucesso.set('Alimento salvo com sucesso.');
      },
      error: (e) => this.erro.set(mensagemApi(e, 'Não foi possível salvar o alimento.')),
    });
  }

  editar(alimento: Alimento): void {
    this.editandoId.set(alimento.id);
    this.form.setValue({
      nome: alimento.nome,
      categoriaId: alimento.categoriaId,
      unidadeMedida: alimento.unidadeMedida.toUpperCase(),
      precoUnitario: alimento.precoUnitario,
    });
  }

  cancelarEdicao(): void {
    this.editandoId.set(null);
    this.form.reset();
  }

  excluir(alimento: Alimento): void {
    if (!confirm(`Excluir o alimento "${alimento.nome}"?`)) {
      return;
    }
    this.alimentoService.excluir(alimento.id).subscribe({
      next: () => this.carregar(),
      error: () => this.erro.set('Não foi possível excluir o alimento.'),
    });
  }
}
