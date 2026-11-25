import type { ClaveDia } from '../types/habito.ts';
import { inicioSemana, sumarDias } from './fechas.ts';
import { estaMarcado } from './listaDia.ts';
import { rachaSemanal } from './rachas.ts';

export const SEMANAS_GRILLA = 12;

export type EstadoCelda = 'hecho' | 'vacio' | 'fuera';

/**
 * Grilla de las últimas 12 semanas (lunes a domingo, la última es la actual), como el historial de Loop y Habitify.
 * Columnas = semanas, filas = días. 'fuera' = antes de agregar el hábito o después de hoy (no cuenta).
 * 84 búsquedas binarias: O(84 log n).
 */
export function grillaSemanas(ordenadas: readonly ClaveDia[], creado: ClaveDia, hoy: ClaveDia):
  { semanas: { clave: ClaveDia; estado: EstadoCelda }[][]; hechos: number; posibles: number } {
  const inicio = ordenadas.length && ordenadas[0] < creado ? ordenadas[0] : creado;
  const primerLunes = sumarDias(inicioSemana(hoy), -7 * (SEMANAS_GRILLA - 1));
  let hechos = 0;
  let posibles = 0;
  const semanas = Array.from({ length: SEMANAS_GRILLA }, (_, s) => Array.from({ length: 7 }, (_, d) => {
    const clave = sumarDias(primerLunes, s * 7 + d);
    if (clave < inicio || clave > hoy) return { clave, estado: 'fuera' as const };
    posibles++;
    const hecho = estaMarcado(ordenadas, clave);
    if (hecho) hechos++;
    return { clave, estado: hecho ? 'hecho' as const : 'vacio' as const };
  }));
  return { semanas, hechos, posibles };
}

/** Semanas seguidas cumpliendo la meta (la de la v1, con sus pruebas). */
export const semanasSeguidas = rachaSemanal;
