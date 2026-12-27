import { AuthService } from '../../../core/services/auth.service';
import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Categoria } from '../../../core/models/operacional.model';
import { CategoriaService } from '../../../core/services/categoria.service';

@Component({
  selector: 'app-categorias',
  imports: [ReactiveFormsModule],
  templateUrl: './categorias.html',
  styleUrl: './categorias.css',
})
export class Categorias implements OnInit {
  private auth = inject(AuthService);
  gestor = computed(() => this.auth.contextoAtivo()?.perfil === 'GESTOR');
  private fb = inject(FormBuilder);
  private service = inject(CategoriaService);

  // Signals: variáveis que avisam a tela quando mudam
  categorias = signal<Categoria[]>([]);
  carregando = signal(false);
  erro = signal('');
  editandoId = signal<number | null>(null);

  // Formulário com as regras (nome é obrigatório)
  form = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.minLength(2)]],
    descricao: [''],
  });

  // Roda sozinho quando a tela abre
  busca = signal('');
  filtrados = computed(() => {
    const termo = this.busca().trim().toLocaleLowerCase('pt-BR');
    return this.categorias().filter((c) =>
      [c.nome, c.descricao].some((valor) =>
        String(valor ?? '')
          .toLocaleLowerCase('pt-BR')
          .includes(termo),
      ),
    );
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set('');
    this.service.listar().subscribe({
      next: (lista) => {
        this.categorias.set(lista);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível carregar as categorias.');
        this.carregando.set(false);
      },
    });
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const dados = this.form.getRawValue();
    const id = this.editandoId();

    // Se tem id, está editando; se não tem, está criando
    const chamada = id === null ? this.service.criar(dados) : this.service.atualizar(id, dados);

    chamada.subscribe({
      next: () => {
        this.cancelarEdicao();
        this.carregar();
      },
      error: () => this.erro.set('Não foi possível salvar a categoria.'),
    });
  }

  editar(categoria: Categoria): void {
    this.editandoId.set(categoria.id);
    this.form.setValue({
      nome: categoria.nome,
      descricao: categoria.descricao ?? '',
    });
  }

  cancelarEdicao(): void {
    this.editandoId.set(null);
    this.form.reset();
  }

  excluir(categoria: Categoria): void {
    if (!confirm(`Excluir a categoria "${categoria.nome}"?`)) {
      return;
    }
    this.service.excluir(categoria.id).subscribe({
      next: () => this.carregar(),
      error: () => this.erro.set('Não foi possível excluir a categoria.'),
    });
  }
}
