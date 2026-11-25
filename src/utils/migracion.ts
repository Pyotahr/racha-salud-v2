import { CONDICIONES } from '../data/catalogo.ts';
import type { CondicionId } from '../types/catalogo.ts';
import type { DatosHabitos, Perfil } from '../types/habito.ts';
import { normalizarMarcas } from './rachas.ts';

export const META_MIN = 3;
export const META_MAX = 7;
/** Opciones de meta semanal: 3, 4, 5, 6 y 7 días. */
export const METAS: readonly number[] = Array.from({ length: META_MAX - META_MIN + 1 }, (_, i) => META_MIN + i);

const IDS_VALIDOS: ReadonlySet<string> = new Set(CONDICIONES.map(c => c.id));

/** Deja la meta semanal como entero entre 3 y 7. */
export function acotarMeta(n: unknown, porDefecto = 5): number {
  return typeof n === 'number' && Number.isFinite(n)
    ? Math.min(META_MAX, Math.max(META_MIN, Math.round(n)))
    : porDefecto;
}

function leerPerfil(p: unknown): Perfil | null {
  if (!p || typeof p !== 'object') return null;
  const o = p as { condiciones?: unknown; metaSemanal?: unknown };
  const condiciones = Array.isArray(o.condiciones)
    ? [...new Set(o.condiciones.filter((c): c is CondicionId => typeof c === 'string' && IDS_VALIDOS.has(c)))]
    : [];
  return { condiciones, metaSemanal: acotarMeta(o.metaSemanal) };
}

/**
 * Convierte lo leído del teléfono (versión 1 o 2) al formato actual, sin perder datos:
 * hábitos y marcas pasan igual; el perfil de la versión 1 no existía, así que queda en null
 * (se hará el onboarding una vez). Devuelve null si el formato es desconocido.
 * Las marcas pasan siempre por `normalizarMarcas`: las rachas dependen de que estén ordenadas y sin repetir.
 */
export function migrar(d: unknown): DatosHabitos | null {
  if (!d || typeof d !== 'object') return null;
  const o = d as { version?: unknown; habitos?: unknown; marcas?: unknown; perfil?: unknown };
  if ((o.version !== 1 && o.version !== 2) || !Array.isArray(o.habitos)) return null;
  if (!o.marcas || typeof o.marcas !== 'object') return null;
  const marcas: DatosHabitos['marcas'] = {};
  for (const [id, lista] of Object.entries(o.marcas)) {
    marcas[id] = Array.isArray(lista) ? normalizarMarcas(lista) : [];
  }
  return {
    version: 2,
    perfil: o.version === 2 ? leerPerfil(o.perfil) : null,
    habitos: o.habitos as DatosHabitos['habitos'],
    marcas,
  };
}
