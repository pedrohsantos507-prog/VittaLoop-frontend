import { HttpErrorResponse } from '@angular/common/http';

// A API devolve mensagens de validação sem revelar detalhes internos do banco.
export function mensagemApi(erro: unknown, fallback: string): string {
  if (!(erro instanceof HttpErrorResponse)) return fallback;
  if (erro.status === 0)
    return 'Não foi possível conectar à API. Confira se o backend está rodando.';
  if (erro.status === 401) return 'Sessão expirada. Entre novamente.';
  if (erro.status === 403) return 'Seu perfil não tem permissão para esta operação.';
  if (erro.status >= 500) return 'Erro no servidor. Consulte o log da API.';
  if (typeof erro.error === 'string' && erro.error.trim() && !erro.error.startsWith('<'))
    return erro.error;
  const corpo = erro.error;
  if (typeof corpo?.mensagem === 'string') return corpo.mensagem;
  if (corpo?.errors) {
    const mensagens = Object.values(corpo.errors)
      .flat()
      .filter((v) => typeof v === 'string');
    if (mensagens.length) return mensagens.join(' ');
  }
  return fallback;
}
