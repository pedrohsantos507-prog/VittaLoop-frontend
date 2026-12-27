import { mensagemApi } from '../../../core/api-erro';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Convite } from '../../../core/models/operacional.model';
import { ConviteService } from '../../../core/services/convite.service';

@Component({
  selector: 'app-convites',
  imports: [ReactiveFormsModule],
  templateUrl: './convites.html',
  styleUrl: './convites.css',
})
export class Convites implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(ConviteService);

  convites = signal<Convite[]>([]);
  carregando = signal(false);
  erro = signal('');
  sucesso = signal('');

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    cargo: ['', [Validators.required]],
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set('');
    this.service.listar().subscribe({
      next: (lista) => {
        this.convites.set(lista);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível carregar os convites.');
        this.carregando.set(false);
      },
    });
  }

  enviar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.erro.set('');
    this.sucesso.set('');

    this.service.criar(this.form.getRawValue()).subscribe({
      next: () => {
        this.sucesso.set(
          'Convite registrado com sucesso. O funcionário poderá aceitá-lo pelo site.',
        );
        this.form.reset({ email: '', cargo: '' });
        this.carregar();
      },
      error: (e) => this.erro.set(mensagemApi(e, 'Não foi possível registrar o convite.')),
    });
  }

  cancelar(convite: Convite): void {
    if (!confirm(`Cancelar o convite para "${convite.email}"?`)) {
      return;
    }
    this.service.cancelar(convite.id).subscribe({
      next: () => this.carregar(),
      error: () => this.erro.set('Não foi possível cancelar o convite.'),
    });
  }
}
