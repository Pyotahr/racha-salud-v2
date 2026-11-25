import { CATALOGO_POR_CONDICION, CONDICIONES } from '../data/catalogo.ts';
import type { CondicionId, HabitoRecomendado } from '../types/catalogo.ts';

const ORDEN: readonly CondicionId[] = CONDICIONES.map(c => c.id);
const cache = new Map<string, readonly HabitoRecomendado[]>();

/**
 * Recomendaciones para un perfil: primero las de cada condición elegida (en el orden del catálogo)
 * y al final las de población general, que se muestran siempre. Sin repetidos.
 *
 * Es un dato derivado del perfil: no se guarda. Hay a lo más 2^9 perfiles distintos,
 * así que cada resultado se calcula una sola vez y luego se devuelve la misma referencia
 * (útil para React.memo y para que useMemo no dispare nuevos dibujos).
 */
export function recomendar(condiciones: readonly CondicionId[]): readonly HabitoRecomendado[] {
  const elegidas = new Set(condiciones);
  elegidas.add('general');
  const clave = ORDEN.filter(id => elegidas.has(id)).join('|');
  const guardado = cache.get(clave);
  if (guardado) return guardado;

  const vistos = new Set<string>();
  const lista: HabitoRecomendado[] = [];
  for (const id of ORDEN) {
    if (!elegidas.has(id)) continue;
    for (const x of CATALOGO_POR_CONDICION.get(id) ?? []) {
      if (vistos.has(x.id)) continue;
      vistos.add(x.id);
      lista.push(x);
    }
  }
  const resultado = Object.freeze(lista);
  cache.set(clave, resultado);
  return resultado;
}
