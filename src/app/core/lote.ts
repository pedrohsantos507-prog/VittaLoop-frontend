import { RegistroProducao } from './models/operacional.model';

export function saldoLote(
  lote: RegistroProducao,
  atual?: { producaoId: number; quantidade: number },
): number {
  if (typeof lote.saldo !== 'number') return 0;
  const adicional = atual?.producaoId === lote.id ? atual.quantidade : 0;
  return Math.max(0, Math.round((lote.saldo + adicional) * 1000) / 1000);
}
