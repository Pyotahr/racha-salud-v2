import type { Perfil } from '../types/habito.ts';

/**
 * Regla de consentimiento (Ley 21.719) en un solo lugar: sin consentimiento no se guardan condiciones
 * sensibles (solo "general") ni se suben a la nube. La aplican todos los que escriben el perfil.
 */
export function normalizarPerfil(p: Perfil): Perfil {
  if (p.consentimientoSalud) return p;
  const condiciones = p.condiciones.filter(c => c === 'general');
  if (!p.subirCondicion && condiciones.length === p.condiciones.length) return p;
  return { ...p, condiciones, subirCondicion: false };
}
