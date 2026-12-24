import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ConfiguracaoService } from '../../../core/services/configuracao.service';

@Component({
  selector: 'app-configuracoes',
  imports: [ReactiveFormsModule],
  templateUrl: './configuracoes.html',
  styleUrl: './configuracoes.css',
})
export class Configuracoes implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(ConfiguracaoService);

  carregando = signal(false);
  salvando = signal(false);
  erro = signal('');
  sucesso = signal('');

  form = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.minLength(2)]],
    telefone: ['', [Validators.required]],
    endereco: ['', [Validators.required]],
    horarioAbertura: ['', [Validators.required]],
    horarioFechamento: ['', [Validators.required]],
  });

  ngOnInit(): void {
    this.carregar();
  }

  // Busca os dados na API e preenche o formulário
  carregar(): void {
    this.carregando.set(true);
    this.erro.set('');
    this.service.obter().subscribe({
      next: (config) => {
        this.form.setValue({
          nome: config.nome,
          telefone: config.telefone,
          endereco: config.endereco,
          horarioAbertura: config.horarioAbertura,
          horarioFechamento: config.horarioFechamento,
        });
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível carregar as configurações.');
        this.carregando.set(false);
      },
    });
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.erro.set('');
    this.sucesso.set('');
    this.salvando.set(true);

    this.service.salvar(this.form.getRawValue()).subscribe({
      next: () => {
        this.sucesso.set('Configurações salvas com sucesso.');
        this.salvando.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível salvar as configurações.');
        this.salvando.set(false);
      },
    });
  }
}
