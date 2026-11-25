import { CONDICIONES } from '../data/catalogo.ts';
import { TEMAS, TEMA_POR_DEFECTO, type TemaId } from '../constants/tema.ts';
import { MASCOTAS, type MascotaId } from '../data/mascotas.ts';
import type { CondicionId } from '../types/catalogo.ts';
import type { ClaveDia, Compra, DatosHabitos, EstadoMascota, Habito, Perfil } from '../types/habito.ts';
import { normalizarMarcas } from './rachas.ts';

export const META_MIN = 3;
export const META_MAX = 7;
/** Opciones de meta semanal: 3, 4, 5, 6 y 7 días. */
export const METAS: readonly number[] = Array.from({ length: META_MAX - META_MIN + 1 }, (_, i) => META_MIN + i);

const IDS_VALIDOS: ReadonlySet<string> = new Set(CONDICIONES.map(c => c.id));
const FORMATO_DIA = /^\d{4}-\d{2}-\d{2}$/;
const FORMATO_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const DIA_CERO = '1970-01-01';

export const MASCOTA_VACIA: EstadoMascota = { activa: null, confianza: {}, ultimo: {} };

export const DATOS_VACIOS: DatosHabitos = {
  version: 3, perfil: null, habitos: [], marcas: {}, compras: [], mascota: MASCOTA_VACIA,
  tema: TEMA_POR_DEFECTO, eliminados: {}, actualizado: 0,
};

/** Deja la meta semanal como entero entre 3 y 7. */
export function acotarMeta(n: unknown, porDefecto = 5): number {
  return typeof n === 'number' && Number.isFinite(n)
    ? Math.min(META_MAX, Math.max(META_MIN, Math.round(n)))
    : porDefecto;
}

const esObjeto = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const texto = (x: unknown, max: number) => (typeof x === 'string' ? x.slice(0, max) : '');
const dia = (x: unknown, porDefecto: ClaveDia) => (typeof x === 'string' && FORMATO_DIA.test(x) ? x : porDefecto);
const ms = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : 0);
const entero = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x > 0 ? Math.round(x) : 0);
const esMascota = (x: unknown): x is MascotaId => typeof x === 'string' && Object.hasOwn(MASCOTAS, x);

function leerPerfil(p: unknown): Perfil | null {
  if (!esObjeto(p)) return null;
  const condiciones = Array.isArray(p.condiciones)
    ? [...new Set(p.condiciones.filter((c): c is CondicionId => typeof c === 'string' && IDS_VALIDOS.has(c)))]
    : [];
  return {
    nombre: texto(p.nombre, 40),
    condiciones,
    metaSemanal: acotarMeta(p.metaSemanal),
    // La v2 no pedía consentimiento para la nube: queda en false hasta que la persona lo dé.
    consentimientoSalud: p.consentimientoSalud === true,
    subirCondicion: p.subirCondicion === true,
    creado: dia(p.creado, DIA_CERO),
  };
}

function leerHabito(h: unknown): Habito | null {
  if (!esObjeto(h) || typeof h.id !== 'string' || !h.id) return null;
  const r: Habito = {
    id: h.id.slice(0, 40),
    nombre: texto(h.nombre, 80) || 'Hábito',
    color: texto(h.color, 9) || '#FFB547',
    creado: dia(h.creado, DIA_CERO),
    actualizado: ms(h.actualizado),
  };
  if (typeof h.origen === 'string') r.origen = h.origen.slice(0, 60);
  if (typeof h.metaSemanal === 'number') r.metaSemanal = acotarMeta(h.metaSemanal);
  if (typeof h.recordatorio === 'string' && FORMATO_HORA.test(h.recordatorio)) r.recordatorio = h.recordatorio;
  if (entero(h.pasos)) r.pasos = entero(h.pasos);
  return r;
}

function leerCompras(c: unknown): Compra[] {
  if (!Array.isArray(c)) return [];
  const vistos = new Set<string>();
  const r: Compra[] = [];
  for (const x of c) {
    if (!esObjeto(x) || typeof x.item !== 'string' || vistos.has(x.item)) continue;
    vistos.add(x.item);
    r.push({ item: x.item.slice(0, 40), costo: entero(x.costo), fecha: dia(x.fecha, DIA_CERO) });
  }
  return r;
}

function leerMascota(m: unknown): EstadoMascota {
  if (!esObjeto(m)) return MASCOTA_VACIA;
  const confianza: EstadoMascota['confianza'] = {};
  const ultimo: EstadoMascota['ultimo'] = {};
  if (esObjeto(m.confianza)) for (const [k, v] of Object.entries(m.confianza)) if (esMascota(k)) confianza[k] = entero(v);
  if (esObjeto(m.ultimo)) for (const [k, v] of Object.entries(m.ultimo)) if (esMascota(k)) ultimo[k] = dia(v, DIA_CERO);
  return { activa: esMascota(m.activa) ? m.activa : null, confianza, ultimo };
}

function leerEliminados(e: unknown): Record<string, number> {
  const r: Record<string, number> = {};
  if (esObjeto(e)) for (const [k, v] of Object.entries(e)) if (ms(v)) r[k] = ms(v);
  return r;
}

/**
 * Convierte lo leído del teléfono o de la nube (versión 1, 2 o 3) al formato actual, sin perder datos.
 * Todo campo se valida: el documento de la nube no es confiable aunque las reglas lo filtren.
 * - v1 → v3: sin perfil (se hace el onboarding una vez).
 * - v2 → v3: el perfil gana apodo vacío y consentimiento en false; compras, mascota y tema quedan por defecto.
 * Las marcas pasan siempre por `normalizarMarcas` (invariante de las rachas) y solo quedan las de hábitos que existen.
 * Devuelve null si el formato es desconocido.
 */
export function migrar(d: unknown): DatosHabitos | null {
  if (!esObjeto(d)) return null;
  const v = d.version;
  if ((v !== 1 && v !== 2 && v !== 3) || !Array.isArray(d.habitos) || !esObjeto(d.marcas)) return null;
  const habitos: Habito[] = [];
  const ids = new Set<string>();
  for (const x of d.habitos) {
    const h = leerHabito(x);
    if (h && !ids.has(h.id)) {
      ids.add(h.id);
      habitos.push(h);
    }
  }
  const marcas: DatosHabitos['marcas'] = {};
  for (const h of habitos) {
    const lista = d.marcas[h.id];
    marcas[h.id] = Array.isArray(lista) ? normalizarMarcas(lista) : [];
  }
  const tema = typeof d.tema === 'string' && Object.hasOwn(TEMAS, d.tema) ? (d.tema as TemaId) : TEMA_POR_DEFECTO;
  return {
    version: 3,
    perfil: v === 1 ? null : leerPerfil(d.perfil),
    habitos,
    marcas,
    compras: leerCompras(d.compras),
    mascota: leerMascota(d.mascota),
    tema,
    eliminados: leerEliminados(d.eliminados),
    actualizado: ms(d.actualizado),
  };
}
