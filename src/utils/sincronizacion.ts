import type { ClaveDia, Compra, DatosHabitos, Habito } from '../types/habito.ts';
import { normalizarPerfil } from './perfil.ts';

/**
 * Unión ordenada y sin repetir de dos listas de marcas ya ordenadas: una pasada, O(n + m).
 * Así no se pierde un día marcado en otro teléfono. Si una lista contiene a la otra, devuelve
 * la misma referencia (la caché de racha máxima por arreglo sigue sirviendo).
 */
export function unirMarcas(a: readonly ClaveDia[], b: readonly ClaveDia[]): ClaveDia[] {
  const r: ClaveDia[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (j >= b.length || (i < a.length && a[i] < b[j])) r.push(a[i++]);
    else if (i >= a.length || b[j] < a[i]) r.push(b[j++]);
    else {
      r.push(a[i++]);
      j++;
    }
  }
  if (r.length === a.length) return a as ClaveDia[];
  if (r.length === b.length) return b as ClaveDia[];
  return r;
}

function unirCompras(a: readonly Compra[], b: readonly Compra[]): Compra[] {
  const vistos = new Set(a.map(c => c.item));
  const extra = b.filter(c => !vistos.has(c.item));
  return extra.length ? [...a, ...extra] : (a as Compra[]);
}

const maximos = <K extends string>(a: Partial<Record<K, number>>, b: Partial<Record<K, number>>) => {
  const r: Partial<Record<K, number>> = { ...a };
  for (const [k, v] of Object.entries(b) as [K, number][]) if (v > (r[k] ?? 0)) r[k] = v;
  return r;
};

const ultimos = <K extends string>(a: Partial<Record<K, string>>, b: Partial<Record<K, string>>) => {
  const r: Partial<Record<K, string>> = { ...a };
  for (const [k, v] of Object.entries(b) as [K, string][]) if (v > (r[k] ?? '')) r[k] = v;
  return r;
};

/** Máximo de lápidas que se guardan (las reglas de Firestore aceptan hasta 500). */
export const MAX_ELIMINADOS = 200;

/** Deja solo las `max` lápidas más recientes: el documento no crece sin fin ni choca con las reglas. */
export function podarEliminados(e: Record<string, number>, max = MAX_ELIMINADOS): Record<string, number> {
  const entradas = Object.entries(e);
  if (entradas.length <= max) return e;
  return Object.fromEntries(entradas.sort((a, b) => b[1] - a[1]).slice(0, max));
}

/**
 * Une lo local con lo que viene de la nube (sección 4.1):
 * - hábitos: por id gana el `actualizado` más reciente; un borrado más nuevo que la última edición lo saca;
 * - marcas: unión de conjuntos ordenada;
 * - compras: unión por ítem; confianza de la mascota: el máximo (solo sube);
 * - perfil, mascota activa y tema: gana el documento con `actualizado` más reciente.
 *   Si el ganador no sube la condición, se conservan las condiciones que hay en este teléfono.
 * Es pura y conmutativa en marcas, compras y confianza, así que repetirla no duplica nada.
 */
export function unirDatos(local: DatosHabitos, remoto: DatosHabitos): DatosHabitos {
  const eliminados = { ...local.eliminados };
  for (const [id, t] of Object.entries(remoto.eliminados)) if (t > (eliminados[id] ?? 0)) eliminados[id] = t;

  const porId = new Map<string, Habito>();
  for (const h of local.habitos) porId.set(h.id, h);
  for (const h of remoto.habitos) {
    const l = porId.get(h.id);
    if (!l || h.actualizado > l.actualizado) porId.set(h.id, h);
  }
  const habitos: Habito[] = [];
  const marcas: DatosHabitos['marcas'] = {};
  for (const h of porId.values()) {
    if ((eliminados[h.id] ?? -1) >= h.actualizado) continue;
    habitos.push(h);
    marcas[h.id] = unirMarcas(local.marcas[h.id] ?? [], remoto.marcas[h.id] ?? []);
  }

  const ganador = remoto.actualizado > local.actualizado ? remoto : local;
  let perfil = ganador.perfil ?? local.perfil ?? remoto.perfil;
  if (perfil && !perfil.subirCondicion && local.perfil) perfil = { ...perfil, condiciones: local.perfil.condiciones };

  return {
    version: 3,
    perfil,
    habitos,
    marcas,
    compras: unirCompras(local.compras, remoto.compras),
    mascota: {
      activa: ganador.mascota.activa ?? local.mascota.activa ?? remoto.mascota.activa,
      confianza: maximos(local.mascota.confianza, remoto.mascota.confianza),
      ultimo: ultimos(local.mascota.ultimo, remoto.mascota.ultimo),
    },
    tema: ganador.tema,
    eliminados: podarEliminados(eliminados),
    actualizado: Math.max(local.actualizado, remoto.actualizado),
  };
}

/**
 * Lo que sube a la nube (minimización, Ley 21.719): si la persona eligió no subir su condición,
 * el documento va sin condiciones. El resto de los datos ya es lo mínimo.
 */
export function datosParaNube(d: DatosHabitos): DatosHabitos {
  if (!d.perfil) return d;
  const perfil = normalizarPerfil(d.perfil);
  return perfil.subirCondicion ? d : { ...d, perfil: { ...perfil, condiciones: [] } };
}
