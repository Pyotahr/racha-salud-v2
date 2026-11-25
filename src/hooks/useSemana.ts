import { useMemo } from 'react';
import type { ClaveDia, DatosHabitos } from '../types/habito.ts';
import { inicioSemana, numeroDia, sumarDias } from '../utils/fechas.ts';
import { metaDe } from '../utils/puntos.ts';
import { diasEnSemana, rachaSemanal } from '../utils/rachas.ts';

export interface ProgresoSemana {
  hechos: number;
  meta: number;
  /** Semanas seguidas que cumplieron la meta. */
  semanas: number;
  /** Días libres que aún le quedan a la semana sin salirse de la meta (7 − meta − días sin marcar). 0 si no hay. */
  gracia: number;
}


/** Progreso semanal de cada hábito, derivado de las marcas (no se guarda). */
export function useSemana(datos: DatosHabitos, hoy: ClaveDia): Record<string, ProgresoSemana> {
  return useMemo(() => {
    const transcurridos = numeroDia(hoy) - numeroDia(inicioSemana(hoy)) + 1;
    const r: Record<string, ProgresoSemana> = {};
    for (const h of datos.habitos) {
      const marcas = datos.marcas[h.id] ?? [];
      const meta = metaDe(h, datos);
      const hechos = diasEnSemana(marcas, hoy);
      // Solo cuentan como "sin marcar" los días que ya pasaron: hoy todavía tiene tiempo.
      const hechosAntesDeHoy = transcurridos > 1 ? diasEnSemana(marcas, sumarDias(hoy, -1)) : 0;
      const gracia = Math.max(0, 7 - meta - ((transcurridos - 1) - hechosAntesDeHoy));
      r[h.id] = { hechos, meta, semanas: rachaSemanal(marcas, hoy, meta), gracia };
    }
    return r;
  }, [datos, hoy]);
}
