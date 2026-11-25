import { TEMAS, type TemaId } from '../constants/tema.ts';
import { MASCOTAS, type MascotaId } from '../data/mascotas.ts';
import type { ClaveDia, DatosHabitos } from '../types/habito.ts';
import { puntos } from './puntos.ts';

export const itemTema = (id: TemaId) => `tema:${id}`;
export const itemMascota = (id: MascotaId) => `mascota:${id}`;

/** ¿Ya lo tiene? Los temas gratis (precio 0) se tienen desde el inicio. */
export function posee(datos: Pick<DatosHabitos, 'compras'>, item: string): boolean {
  if (item.startsWith('tema:') && TEMAS[item.slice(5) as TemaId]?.precio === 0) return true;
  return datos.compras.some(c => c.item === item);
}

/** Precio en puntos de un ítem de la tienda, o null si no existe. */
export function precioDe(item: string): number | null {
  const [tipo, id] = item.split(':');
  if (tipo === 'tema') return TEMAS[id as TemaId]?.precio ?? null;
  if (tipo === 'mascota') return MASCOTAS[id as MascotaId]?.precio ?? null;
  return null;
}

export type ResultadoCompra = { ok: true; datos: DatosHabitos } | { ok: false; motivo: string };

/**
 * Compra con puntos. Falla (sin tocar los datos) si el ítem no existe, ya es suyo o no alcanzan los puntos:
 * así el saldo nunca queda negativo. `gratis` es la primera mascota del onboarding.
 */
export function comprar(datos: DatosHabitos, item: string, fecha: ClaveDia, gratis = false): ResultadoCompra {
  const precio = precioDe(item);
  if (precio === null) return { ok: false, motivo: 'Ese artículo no existe' };
  if (posee(datos, item)) return { ok: false, motivo: 'Ya es tuyo' };
  const costo = gratis ? 0 : precio;
  if (costo > puntos(datos)) return { ok: false, motivo: `Te faltan ${costo - puntos(datos)} puntos` };
  return { ok: true, datos: { ...datos, compras: [...datos.compras, { item, costo, fecha }] } };
}

/** Pone en uso un ítem que ya es suyo (tema o mascota activa). */
export function usar(datos: DatosHabitos, item: string): DatosHabitos {
  const [tipo, id] = item.split(':');
  if (tipo === 'tema') return { ...datos, tema: id as TemaId };
  if (tipo === 'mascota') return { ...datos, mascota: { ...datos.mascota, activa: id as MascotaId } };
  return datos;
}

/**
 * Suma un día de confianza a la mascota activa cuando se cumple un hábito hoy.
 * Un día cuenta una vez por mascota; desmarcar no resta (la confianza solo sube, nada de culpa).
 */
export function sumarConfianza(mascota: DatosHabitos['mascota'], hoy: ClaveDia): DatosHabitos['mascota'] {
  const id = mascota.activa;
  if (!id || mascota.ultimo[id] === hoy) return mascota;
  return {
    ...mascota,
    confianza: { ...mascota.confianza, [id]: (mascota.confianza[id] ?? 0) + 1 },
    ultimo: { ...mascota.ultimo, [id]: hoy },
  };
}
