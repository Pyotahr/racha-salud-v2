import type { CondicionId } from '../types/catalogo.ts';

/** Alterna una condición. "Ninguna" excluye a las demás y viceversa. */
export function alternarCondicion(actual: readonly CondicionId[], id: CondicionId): CondicionId[] {
  if (actual.includes(id)) return actual.filter(c => c !== id);
  return id === 'general' ? ['general'] : [...actual.filter(c => c !== 'general'), id];
}
