import type { ClaveDia, DatosHabitos, Habito } from '../types/habito.ts';

/** ✓ hecho · ✗ no hecho (solo días pasados desde que existe el hábito) · vacío (futuro, hoy sin marcar o antes del hábito). */
export type EstadoDia = 'hecho' | 'falta' | 'vacio';

/**
 * ¿Está el día en las marcas ordenadas? Búsqueda binaria, O(log n). Misma búsqueda que `cotaInferior` de rachas.ts,
 * que no se exporta y no se modifica (regla del proyecto): si una cambia, revisar la otra.
 */
export function estaMarcado(ordenadas: readonly ClaveDia[], dia: ClaveDia): boolean {
  let lo = 0;
  let hi = ordenadas.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (ordenadas[mid] < dia) lo = mid + 1;
    else hi = mid;
  }
  return ordenadas[lo] === dia;
}

/** Primer día del hábito: su creación o la primera marca, la que sea más antigua. */
export const inicioHabito = (h: Pick<Habito, 'creado'>, ordenadas: readonly ClaveDia[]) =>
  ordenadas.length && ordenadas[0] < h.creado ? ordenadas[0] : h.creado;

/**
 * Estado de un hábito en un día. Hoy sin marcar queda vacío: el día no ha terminado.
 * La ✗ es gris y sin texto de pérdida (decisión del usuario frente a Fang 2026, ver DECISIONES).
 */
export function estadoDelDia(h: Pick<Habito, 'creado'>, ordenadas: readonly ClaveDia[], dia: ClaveDia, hoy: ClaveDia): EstadoDia {
  if (estaMarcado(ordenadas, dia)) return 'hecho';
  if (dia >= hoy || dia < inicioHabito(h, ordenadas)) return 'vacio';
  return 'falta';
}

export interface FilaDia {
  habito: Habito;
  estado: EstadoDia;
  /** Se puede tocar: hoy o un día pasado desde que existe el hábito (no futuros). */
  editable: boolean;
}

/** Lista de tareas del día elegido: todos los hábitos, en su orden. O(h · log n). */
export function listaDelDia(datos: Pick<DatosHabitos, 'habitos' | 'marcas'>, dia: ClaveDia, hoy: ClaveDia): FilaDia[] {
  return datos.habitos.map(h => {
    const marcas = datos.marcas[h.id] ?? [];
    return { habito: h, estado: estadoDelDia(h, marcas, dia, hoy), editable: dia <= hoy && dia >= inicioHabito(h, marcas) };
  });
}

/** Para la grilla: cuántos hábitos se cumplieron y cuántos existían ese día. */
export function conteoDelDia(datos: Pick<DatosHabitos, 'habitos' | 'marcas'>, dia: ClaveDia): { hechos: number; total: number } {
  let hechos = 0;
  let total = 0;
  for (const h of datos.habitos) {
    const marcas = datos.marcas[h.id] ?? [];
    if (estaMarcado(marcas, dia)) hechos++;
    if (dia >= inicioHabito(h, marcas)) total++;
  }
  return { hechos, total };
}
