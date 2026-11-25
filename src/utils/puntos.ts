import type { ClaveDia, DatosHabitos, Habito } from '../types/habito.ts';
import { numeroDia } from './fechas.ts';

/** Puntos por cada día marcado y por cada semana que cumplió la meta (sección 5.4). */
export const PUNTOS_MARCA = 10;
export const PUNTOS_SEMANA = 30;

/** Meta semanal de un hábito: la suya, o la del perfil, o 5. */
export const metaDe = (habito: Pick<Habito, 'metaSemanal'>, datos: Pick<DatosHabitos, 'perfil'>) =>
  habito.metaSemanal ?? datos.perfil?.metaSemanal ?? 5;

/**
 * Semanas (lunes a domingo) con al menos `meta` días marcados. Una pasada sobre las marcas ordenadas,
 * solo con aritmética entera: el 1970-01-01 fue jueves, así que (numeroDia + 3) / 7 da la semana desde un lunes.
 * La semana en curso cuenta apenas llega a la meta.
 */
export function semanasCumplidas(ordenadas: readonly ClaveDia[], meta: number): number {
  if (meta <= 0) return 0;
  let semanas = 0;
  let semanaActual = Number.NaN;
  let dias = 0;
  for (const d of ordenadas) {
    const s = Math.floor((numeroDia(d) + 3) / 7);
    if (s !== semanaActual) {
      semanaActual = s;
      dias = 0;
    }
    if (++dias === meta) semanas++;
  }
  return semanas;
}

/** Suma de lo gastado en la tienda. */
export const gastado = (datos: Pick<DatosHabitos, 'compras'>) => datos.compras.reduce((s, c) => s + c.costo, 0);

/** Puntos ganados (sin restar compras). */
export function puntosGanados(datos: DatosHabitos): number {
  let total = 0;
  for (const h of datos.habitos) {
    const marcas = datos.marcas[h.id] ?? [];
    total += PUNTOS_MARCA * marcas.length + PUNTOS_SEMANA * semanasCumplidas(marcas, metaDe(h, datos));
  }
  return total;
}

/**
 * Puntos derivados, nunca guardados: 10 × marcas + 30 × semanas con la meta − compras.
 * Desmarcar resta lo que se había sumado; fallar un día no quita nada. Nunca baja de 0
 * (si alguien desmarca después de comprar, lo comprado no se pierde).
 * O(total de marcas): se calcula en un useMemo que solo corre cuando cambian los datos.
 */
export function puntos(datos: DatosHabitos): number {
  return Math.max(0, puntosGanados(datos) - gastado(datos));
}
