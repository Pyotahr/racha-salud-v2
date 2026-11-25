import type { Habito } from '../types/habito.ts';

/** Largo máximo del nombre de un hábito propio (el mismo tope que el apodo). */
export const NOMBRE_MAX = 40;

/** Quita espacios de más y corta en el máximo. */
export function limpiarNombre(nombre: string): string {
  return nombre.replace(/\s+/g, ' ').trim().slice(0, NOMBRE_MAX);
}

/** Motivo por el que no se puede crear, o null si está bien. No se repiten nombres (sin importar mayúsculas ni tildes). */
export function errorNombre(nombre: string, habitos: readonly Pick<Habito, 'nombre'>[]): string | null {
  const limpio = limpiarNombre(nombre);
  if (limpio.length < 2) return 'Escribe un nombre de al menos 2 letras.';
  const clave = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (habitos.some(h => clave(h.nombre) === clave(limpio))) return 'Ya tienes un hábito con ese nombre.';
  return null;
}

/** Ruta de la ficha: la del catálogo si viene de una recomendación, la de hábito propio si no. */
export const rutaDeHabito = (h: Pick<Habito, 'id' | 'origen'>) => (h.origen ? `/ficha/${h.origen}` : `/habito/${h.id}`);
