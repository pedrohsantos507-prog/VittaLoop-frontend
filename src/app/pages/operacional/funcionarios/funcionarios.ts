import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { mensagemApi } from '../../../core/api-erro';
import { ConviteService } from '../../../core/services/convite.service';
import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Funcionario } from '../../../core/models/operacional.model';
import { FuncionarioService } from '../../../core/services/funcionario.service';

@Component({
  selector: 'app-funcionarios',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './funcionarios.html',
  styleUrl: './funcionarios.css',
})
export class Funcionarios implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(FuncionarioService);
  private conviteService = inject(ConviteService);
  modo = signal<'convite' | 'vinculo'>('convite');
  sucesso = signal('');
  salvando = signal(false);

  funcionarios = signal<Funcionario[]>([]);
  carregando = signal(false);
  erro = signal('');
  editandoId = signal<number | null>(null);

  form = this.fb.nonNullable.group({
    nome: [''],
    email: ['', [Validators.required, Validators.email]],
    cargo: ['', [Validators.required, Validators.maxLength(100)]],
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
    if (this.salvando()) return;
    this.erro.set('');
    this.sucesso.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const dados = this.form.getRawValue();
    dados.email = dados.email.trim().toLowerCase();
    dados.cargo = dados.cargo.trim();
    if (!dados.cargo) {
      this.erro.set('Informe o cargo.');
      return;
    }
    const id = this.editandoId();
    this.salvando.set(true);
    if (id === null && this.modo() === 'convite') {
      this.conviteService
        .criar({ email: dados.email, cargo: dados.cargo })
        .pipe(finalize(() => this.salvando.set(false)))
        .subscribe({
          next: () => {
            this.cancelarEdicao();
            this.sucesso.set(
              'Convite registrado. O funcionário deve criar a conta, confirmar o e-mail e aceitar o convite em Minhas organizações.',
            );
          },
          error: (e) => this.erro.set(mensagemApi(e, 'Não foi possível registrar o convite.')),
        });
      return;
    }
    const chamada = id === null ? this.service.criar(dados) : this.service.atualizar(id, dados);
    chamada.pipe(finalize(() => this.salvando.set(false))).subscribe({
      next: () => {
        this.cancelarEdicao();
        this.carregar();
        this.sucesso.set('Vínculo de funcionário salvo com sucesso.');
      },
      error: (e) => this.erro.set(mensagemApi(e, 'Não foi possível salvar o funcionário.')),
    });
  }

  editar(funcionario: Funcionario): void {
    this.editandoId.set(funcionario.id);
    this.sucesso.set('');
    this.erro.set('');
    this.form.setValue({
      nome: funcionario.nome,
      email: funcionario.email,
      cargo: funcionario.cargo,
      ativo: funcionario.ativo,
    });
  }

  cancelarEdicao(): void {
    this.modo.set('convite');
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
