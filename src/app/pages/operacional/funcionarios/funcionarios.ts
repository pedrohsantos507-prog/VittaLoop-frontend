import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Funcionario } from '../../../core/models/operacional.model';
import { FuncionarioService } from '../../../core/services/funcionario.service';

@Component({
  selector: 'app-funcionarios',
  imports: [ReactiveFormsModule],
  templateUrl: './funcionarios.html',
  styleUrl: './funcionarios.css',
})
export class Funcionarios implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(FuncionarioService);

  funcionarios = signal<Funcionario[]>([]);
  carregando = signal(false);
  erro = signal('');
  editandoId = signal<number | null>(null);

  form = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    cargo: ['', [Validators.required]],
    ativo: [true],
  });

  busca = signal('');
  filtro = signal('');
  filtrados = computed(() => {
    const termo = this.busca().trim().toLocaleLowerCase('pt-BR');
    return this.funcionarios().filter(
      (f) =>
        [f.nome, f.email, f.cargo].some((valor) =>
          String(valor ?? '')
            .toLocaleLowerCase('pt-BR')
            .includes(termo),
        ) &&
        (!this.filtro() || String(f.ativo ?? '') === this.filtro()),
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
        this.funcionarios.set(lista);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível carregar os funcionários.');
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

    const chamada = id === null ? this.service.criar(dados) : this.service.atualizar(id, dados);

    chamada.subscribe({
      next: () => {
        this.cancelarEdicao();
        this.carregar();
      },
      error: () => this.erro.set('Não foi possível salvar o funcionário.'),
    });
  }

  editar(funcionario: Funcionario): void {
    this.editandoId.set(funcionario.id);
    this.form.setValue({
      nome: funcionario.nome,
      email: funcionario.email,
      cargo: funcionario.cargo,
      ativo: funcionario.ativo,
    });
  }

  cancelarEdicao(): void {
    this.editandoId.set(null);
    this.form.reset({ nome: '', email: '', cargo: '', ativo: true });
  }

  // Liga ou desliga o funcionário sem precisar abrir o formulário
  alternarAtivo(funcionario: Funcionario): void {
    const { id, ...dados } = funcionario;
    this.service.atualizar(id, { ...dados, ativo: !funcionario.ativo }).subscribe({
      next: () => this.carregar(),
      error: () => this.erro.set('Não foi possível alterar a situação do funcionário.'),
    });
  }

  excluir(funcionario: Funcionario): void {
    if (!confirm(`Excluir o funcionário "${funcionario.nome}"?`)) {
      return;
    }
    this.service.excluir(funcionario.id).subscribe({
      next: () => this.carregar(),
      error: () => this.erro.set('Não foi possível excluir o funcionário.'),
    });
  }
}
