export interface Categoria {
  id: number;
  nome: string;
  descricao?: string;
}

export interface Alimento {
  id: number;
  nome: string;
  categoriaId: number;
  unidadeMedida: string; // ex.: 'kg', 'un', 'L'
  precoUnitario: number;
}

export interface RegistroProducao {
  id: number;
  alimentoId: number;
  quantidade: number;
  data: string; // formato 'AAAA-MM-DD'
  saldo?: number;
  precoUnitario?: number;
  vendido?: number;
  reservado?: number;
  nomeAlimento?: string;
  unidadeMedida?: string;
  alimentoAtivo?: boolean;
}

export interface RegistroVenda {
  producaoId: number;
  id: number;
  alimentoId: number;
  quantidade: number;
  valorTotal: number;
  valorUnitario?: number;
  data: string;
}

export interface RegistroSobra {
  producaoId: number;
  id: number;
  alimentoId: number;
  quantidade: number;
  data: string;
  destino?: string; // ex.: 'Doação'
}

export interface RegistroDescarte {
  producaoId: number;
  id: number;
  alimentoId: number;
  quantidade: number;
  motivo: string;
  data: string;
}

export interface Funcionario {
  id: number;
  nome: string;
  email: string;
  cargo: string;
  ativo: boolean;
}

export interface Convite {
  id: number;
  email: string;
  cargo: string;
  status: string; // ex.: 'PENDENTE', 'ACEITO', 'CANCELADO'
  dataEnvio: string; // formato 'AAAA-MM-DD'
}

export interface ConfiguracaoEstabelecimento {
  nome: string;
  telefone: string;
  endereco: string;
  horarioAbertura: string; // formato 'HH:mm'
  horarioFechamento: string; // formato 'HH:mm'
}
