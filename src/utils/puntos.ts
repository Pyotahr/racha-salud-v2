import type { ClaveDia, DatosHabitos, Habito } from '../types/habito.ts';
import { inicioSemana, numeroDia, sumarDias } from './fechas.ts';
import { hitosCacheados, pasarCacheHitos, PUNTOS_HITO } from './hitos.ts';
import { alternarDia, diasEnSemana } from './rachas.ts';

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

/**
 * Caché por referencia del arreglo de marcas (y la meta): los arreglos son inmutables, así que al tocar un día
 * solo el hábito tocado recalcula sus semanas; los demás reutilizan su valor (igual que la racha máxima en rachas.ts).
 */
const cacheSemanas = new WeakMap<readonly ClaveDia[], { meta: number; semanas: number }>();
function semanasCacheadas(ordenadas: readonly ClaveDia[], meta: number): number {
  const c = cacheSemanas.get(ordenadas);
  if (c && c.meta === meta) return c.semanas;
  const semanas = semanasCumplidas(ordenadas, meta);
  cacheSemanas.set(ordenadas, { meta, semanas });
  return semanas;
}

/**
 * alternarDia (rachas.ts, sin cambios) + actualización de la caché de semanas mirando solo la semana del día tocado:
 * dos búsquedas binarias en vez de recorrer todo el historial. Es lo que usa la app en cada toque.
 */
export function alternarDiaConPuntos(ordenadas: readonly ClaveDia[], dia: ClaveDia): ClaveDia[] {
  const nuevas = alternarDia(ordenadas, dia);
  pasarCacheHitos(ordenadas, nuevas, dia);
  const previo = cacheSemanas.get(ordenadas);
  if (previo) {
    const domingo = sumarDias(inicioSemana(dia), 6);
    const antes = diasEnSemana(ordenadas, domingo) >= previo.meta ? 1 : 0;
    const despues = diasEnSemana(nuevas, domingo) >= previo.meta ? 1 : 0;
    cacheSemanas.set(nuevas, { meta: previo.meta, semanas: previo.semanas - antes + despues });
  }
  return nuevas;
}

/** Puntos ganados (sin restar compras). */
export function puntosGanados(datos: DatosHabitos): number {
  let total = 0;
  for (const h of datos.habitos) {
    const marcas = datos.marcas[h.id] ?? [];
    total += PUNTOS_MARCA * marcas.length + PUNTOS_SEMANA * semanasCacheadas(marcas, metaDe(h, datos))
      + PUNTOS_HITO * hitosCacheados(marcas);
  }
  return total;
}

/**
 * Puntos derivados, nunca guardados: 10 × marcas + 30 × semanas con la meta + 50 × hitos de racha (7, 14, 30) − compras.
 * Desmarcar resta lo que se había sumado; fallar un día no quita nada. Nunca baja de 0
 * (si alguien desmarca después de comprar, lo comprado no se pierde).
 * Con la caché, un toque cuesta O(marcas del hábito tocado); el resto es O(hábitos). Va en un useMemo.
 */
export function puntos(datos: DatosHabitos): number {
  return Math.max(0, puntosGanados(datos) - gastado(datos));
}
