import { RouterLink } from '@angular/router';

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
interface Estabelecimento {
  nome: string;
  cnpj: string;
  tipo: string;
  descricao: string;
  email: string;
  telefone: string;
  responsavel: string;
  cep: string;
  rua: string;
  numero: string;
  bairro: string;
  cidade: string;
  estado: string;
  complemento: string;
}

@Component({
  selector: 'app-listar-estabelecimentos',
  standalone: true,
  imports: [RouterLink, CommonModule, FormsModule],
  templateUrl: './listar-estabelecimentos.html',
  styleUrl: './listar-estabelecimentos.css',
})
export class ListarEstabelecimentos implements OnInit {
  estabelecimentos: Estabelecimento[] = [];
  pesquisa: string = '';

  ngOnInit(): void {
    this.carregarEstabelecimentos();
  }

  carregarEstabelecimentos(): void {
    const dados = localStorage.getItem('estabelecimentos');

    this.estabelecimentos = dados ? JSON.parse(dados) : [];
  }

  get estabelecimentosFiltrados(): Estabelecimento[] {
    return this.estabelecimentos.filter((estabelecimento) =>
      estabelecimento.nome.toLowerCase().includes(this.pesquisa.toLowerCase()),
    );
  }

  excluirEstabelecimento(estabelecimento: Estabelecimento): void {
    const confirmar = confirm('Deseja realmente excluir este estabelecimento?');

    if (!confirmar) {
      return;
    }

    this.estabelecimentos = this.estabelecimentos.filter((item) => item !== estabelecimento);

    localStorage.setItem('estabelecimentos', JSON.stringify(this.estabelecimentos));
  }
}
