import { useMemo } from 'react';
import type { ClaveDia, DatosHabitos } from '../types/habito.ts';
import { metaDe } from '../utils/puntos.ts';
import { diasEnSemana } from '../utils/rachas.ts';

export interface ProgresoSemana {
  hechos: number;
  meta: number;
}

/** Días cumplidos esta semana y la meta de cada hábito, derivados de las marcas (no se guardan). */
export function useSemana(datos: DatosHabitos, hoy: ClaveDia): Record<string, ProgresoSemana> {
  const { habitos, marcas, perfil } = datos;
  return useMemo(() => {
    const r: Record<string, ProgresoSemana> = {};
    for (const h of habitos) r[h.id] = { hechos: diasEnSemana(marcas[h.id] ?? [], hoy), meta: metaDe(h, { perfil }) };
    return r;
  }, [habitos, marcas, perfil, hoy]);
}
