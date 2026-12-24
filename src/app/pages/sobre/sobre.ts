import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-sobre',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './sobre.html',
  styleUrls: ['./sobre.css', './sobre-logo.css'],
})
export class SobreComponent {
  blocos = [
    { titulo: '1. Problema e objetivo', cor: '#f87171', itens: [
      'Combater o desperdício de alimentos',
      'Ligar estabelecimentos a instituições',
      'Ajudar pessoas vulneráveis',
    ] },
    { titulo: '2. Quem usa', cor: '#a78bfa', itens: [
      'Admin geral: cuida das organizações',
      'Gestor: equipe, relatórios, doações',
      'Funcionário: produção, vendas, sobras',
      'Representante: recebe as doações',
    ] },
    { titulo: '3. Rotina do estabelecimento', cor: '#e879f9', itens: [
      'Cadastra categorias e alimentos',
      'Registra produção e vendas',
      'Sobra → doação ou descarte',
    ] },
    { titulo: '4. Caminho da doação', cor: '#34d399', itens: [
      '01 Disponível: estabelecimento oferta',
      '02 Aceita: instituição reserva',
      '03 Retirada: estabelecimento confirma',
      '04 Concluída: instituição finaliza',
    ] },
    { titulo: '5. Tecnologias', cor: '#818cf8', itens: [
      'Front-end: Angular',
      'Back-end: API ASP.NET Core (.NET 8)',
      'Banco: MySQL + Entity Framework',
      'Segurança: login com JWT e perfis',
    ] },
  ];
}