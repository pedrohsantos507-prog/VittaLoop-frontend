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
  // As listas alimentam os cartões do mapa mental no HTML.
  readonly blocos = [
    {
      titulo: 'Problema e objetivo',
      cor: '#f3a46a',
      itens: [
        {
          titulo: 'Combater o desperdício de alimentos',
          descricao:
            'A plataforma ajuda o estabelecimento a entender o que foi produzido, vendido e o que sobrou. Esses dados permitem identificar excessos de produção e tomar decisões para reduzir perdas.',
        },
        {
          titulo: 'Estimular o reaproveitamento e a doação',
          descricao:
            'Sobras próprias para consumo podem ser avaliadas e ofertadas a instituições. Alimentos que não serão aproveitados podem ser registrados como descarte, mantendo um histórico.',
        },
        {
          titulo: 'Conectar estabelecimentos e instituições',
          descricao:
            'O Vittaloop aproxima quem tem alimentos disponíveis de organizações que podem destiná-los a pessoas que precisam, com acompanhamento da solicitação até a conclusão.',
        },
      ],
    },
    {
      titulo: 'Perfis de acesso',
      cor: '#b6a1ff',
      itens: [
        {
          titulo: 'Administrador geral',
          descricao:
            'Gerencia as organizações e os usuários da plataforma, incluindo a aprovação de cadastros de instituições e estabelecimentos. Não é necessário atuar na rotina de um restaurante.',
        },
        {
          titulo: 'Gestor',
          descricao:
            'Administra seu estabelecimento, organiza categorias e alimentos, acompanha indicadores e gerencia funcionários, convites e ofertas de doação. Seu acesso é restrito à organização em que possui vínculo.',
        },
        {
          titulo: 'Funcionário',
          descricao:
            'Registra as atividades diárias, como produção, vendas, sobras e descartes. O perfil não possui as mesmas permissões administrativas do gestor.',
        },
        {
          titulo: 'Representante da instituição',
          descricao:
            'Acompanha as ofertas de doações, aceita alimentos disponíveis e conclui o recebimento conforme o status da doação. Atua em nome da instituição à qual está vinculado.',
        },
      ],
    },
    {
      titulo: 'Gestão operacional',
      cor: '#7bb8fa',
      itens: [
        {
          titulo: 'Categorias e alimentos',
          descricao:
            'As categorias organizam os produtos. Cada alimento possui nome, categoria, unidade de medida e preço de venda, usados nos registros operacionais.',
        },
        {
          titulo: 'Produção e vendas por lote',
          descricao:
            'A produção registra quanto foi preparado, em qual data e de qual alimento. Cada venda se relaciona a um lote para que o sistema conheça a quantidade disponível.',
        },
        {
          titulo: 'Registro de sobras e descartes',
          descricao:
            'Sobras representam quantidades da produção que não foram vendidas. Os descartes registram o destino de alimentos não aproveitados, sem descontar a mesma quantidade duas vezes.',
        },
        {
          titulo: 'Controle do saldo disponível',
          descricao:
            'O saldo é a quantidade produzida menos as vendas e as sobras totais. Exemplo: 30 kg produzidos, 20 kg vendidos e 10 kg de sobra deixam saldo zero para novas movimentações nesse lote.',
        },
      ],
    },
    {
      titulo: 'Fluxo de doações',
      cor: '#66dfb3',
      itens: [
        {
          titulo: 'Disponível — oferta do gestor',
          descricao:
            'O estabelecimento seleciona uma sobra e a avalia para doação. A oferta registra as condições e os prazos, ficando disponível a instituições aptas a aceitá-la.',
        },
        {
          titulo: 'Aceita — reserva da instituição',
          descricao:
            'O representante interessado aceita a oferta. A doação passa a ficar vinculada à instituição que a aceitou, evitando uma segunda reserva da mesma oferta.',
        },
        {
          titulo: 'Retirada — confirmação do estabelecimento',
          descricao:
            'Após o aceite, o estabelecimento confirma a retirada dentro do prazo previsto e o status da doação é atualizado para retirada.',
        },
        {
          titulo: 'Concluída — recebimento da instituição',
          descricao:
            'O representante confirma a conclusão após a retirada, encerrando o fluxo. O status fica registrado para acompanhamento da doação.',
        },
      ],
    },
    {
      titulo: 'Indicadores e planejamento',
      cor: '#ef9fda',
      itens: [
        {
          titulo: 'Dashboard do gestor',
          descricao:
            'O painel reúne o faturamento, as quantidades de registros, os lotes com saldo disponível e os indicadores operacionais, permitindo acompanhar a rotina do estabelecimento.',
        },
        {
          titulo: 'Faturamento e atividade diária',
          descricao:
            'O faturamento soma o valor das vendas registradas no período. Os gráficos mostram a atividade por dia e permitem comparar períodos; receita bruta não significa lucro.',
        },
        {
          titulo: 'Sugestão de produção',
          descricao:
            'A recomendação utiliza a média das vendas registradas nos últimos 14 dias completos para sugerir quanto preparar. É uma estimativa histórica, não uma garantia da demanda futura.',
        },
      ],
    },
    {
      titulo: 'Tecnologia e segurança',
      cor: '#91a7ff',
      itens: [
        {
          titulo: 'Frontend — Angular e TypeScript',
          descricao:
            'O Angular organiza as páginas, os formulários, a navegação e os painéis. Os services enviam os dados à API por requisições HTTP e exibem as respostas.',
        },
        {
          titulo: 'Backend — ASP.NET Core e C#',
          descricao:
            'A API recebe as requisições em controllers, verifica permissões, valida as regras do sistema e prepara as operações de leitura e gravação dos dados.',
        },
        {
          titulo: 'MySQL e Entity Framework Core',
          descricao:
            'O MySQL armazena os dados e mantém relacionamentos e restrições. O Entity Framework Core conecta os modelos C# às tabelas; procedures, triggers e views ajudam a manter e consultar as regras do banco.',
        },
        {
          titulo: 'JWT e permissões por organização',
          descricao:
            'Após o login, o JWT identifica o usuário. O backend verifica o token, o perfil e o vínculo com a organização antes das operações protegidas; ocultar um botão no frontend não substitui a autorização da API.',
        },
      ],
    },
  ];

  // Escopo mínimo a validar na demonstração do projeto.
  readonly etapasMvp = [
    {
      titulo: 'Acesso e aprovação',
      descricao: 'Criar conta, aprovar organizações e acessar o sistema conforme o perfil.',
    },
    {
      titulo: 'Controle de alimentos',
      descricao: 'Cadastrar alimentos e registrar produção, vendas, sobras e descartes.',
    },
    {
      titulo: 'Doação',
      descricao: 'Ofertar sobras aptas, aceitar, confirmar a retirada e concluir a doação.',
    },
    {
      titulo: 'Acompanhamento',
      descricao: 'Visualizar saldos e indicadores essenciais para orientar a operação.',
    },
  ];
}
