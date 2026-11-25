import type { ClaveDia } from '../types/habito.ts';
import { numeroDia } from './fechas.ts';

/**
 * Hitos de racha (como los de Duolingo y Finch): 7, 14 y 30 días seguidos de un hábito.
 * Cada hito alcanzado suma puntos. Como todos los puntos, se derivan de las marcas y no se guardan:
 * desmarcar un día que cortaba el tramo los quita, y fallar después no los quita.
 */
export const HITOS: readonly number[] = [7, 14, 30];
export const PUNTOS_HITO = 50;

/** Hitos alcanzados en todo el historial: por cada tramo de días seguidos, cuántos umbrales llegó a pasar. O(n). */
export function hitosAlcanzados(ordenadas: readonly ClaveDia[]): number {
  let total = 0;
  let largo = 0;
  let previo = Number.NaN;
  const cerrar = () => { for (const h of HITOS) if (largo >= h) total++; };
  for (const d of ordenadas) {
    const n = numeroDia(d);
    if (n === previo + 1) largo++;
    else { cerrar(); largo = 1; }
    previo = n;
  }
  cerrar();
  return total;
}

/** Caché por referencia del arreglo (inmutable): al tocar un día solo recalcula el hábito tocado. */
const cache = new WeakMap<readonly ClaveDia[], number>();
export function hitosCacheados(ordenadas: readonly ClaveDia[]): number {
  let v = cache.get(ordenadas);
  if (v === undefined) {
    v = hitosAlcanzados(ordenadas);
    cache.set(ordenadas, v);
  }
  return v;
}

const cuantos = (largo: number) => HITOS.reduce((n, h) => n + (largo >= h ? 1 : 0), 0);

/**
 * Largo de los tramos a la izquierda y a la derecha del índice i (sin contarlo) en un arreglo que contiene el día.
 * Dos búsquedas binarias: la marca j está en el mismo tramo si está exactamente (i - j) días antes.
 */
function ladosDelTramo(ordenadas: readonly ClaveDia[], i: number): [number, number] {
  const ni = numeroDia(ordenadas[i]);
  let lo = 0;
  let hi = i;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (numeroDia(ordenadas[mid]) === ni - (i - mid)) hi = mid; else lo = mid + 1;
  }
  const ini = lo;
  lo = i;
  hi = ordenadas.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >>> 1;
    if (numeroDia(ordenadas[mid]) === ni + (mid - i)) lo = mid; else hi = mid - 1;
  }
  return [i - ini, lo - i];
}

/**
 * Tras alternar `dia` (de `viejas` a `nuevas`), pasa la caché de hitos al arreglo nuevo mirando solo el tramo
 * del día: O(log n). Al marcar, dos tramos de largo a y b se unen en uno de a + b + 1; al desmarcar, al revés.
 */
export function pasarCacheHitos(viejas: readonly ClaveDia[], nuevas: readonly ClaveDia[], dia: ClaveDia): void {
  const previo = cache.get(viejas);
  if (previo === undefined) return;
  const marco = nuevas.length > viejas.length;
  const conDia = marco ? nuevas : viejas;
  const i = indice(conDia, dia);
  if (i < 0) return;
  const [a, b] = ladosDelTramo(conDia, i);
  const delta = cuantos(a + b + 1) - cuantos(a) - cuantos(b);
  cache.set(nuevas, previo + (marco ? delta : -delta));
}

function indice(ordenadas: readonly ClaveDia[], dia: ClaveDia): number {
  let lo = 0;
  let hi = ordenadas.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (ordenadas[mid] < dia) lo = mid + 1; else hi = mid;
  }
  return ordenadas[lo] === dia ? lo : -1;
}

/** El hito que se celebra al marcar: la racha nueva llegó justo a un umbral. null si no. */
export function hitoAlMarcar(rachaNueva: number): number | null {
  return HITOS.includes(rachaNueva) ? rachaNueva : null;
}
