import { useMemo } from 'react';
import type { ClaveDia, DatosHabitos, ResumenHabito } from '../types/habito.ts';
import { desdeClave } from '../utils/fechas.ts';
import { resumir } from '../utils/rachas.ts';

/**
 * Rachas y porcentajes del mes en curso de todos los hábitos, derivados de las marcas.
 * Depende solo de hábitos, marcas y el día: comprar o cambiar de tema no los recalcula.
 */
export function useResumenes(datos: DatosHabitos, hoy: ClaveDia): Record<string, ResumenHabito> {
  const { habitos, marcas } = datos;
  return useMemo(() => {
    const f = desdeClave(hoy);
    const r: Record<string, ResumenHabito> = {};
    for (const h of habitos) r[h.id] = resumir(marcas[h.id] ?? [], h.creado, hoy, f.getFullYear(), f.getMonth());
    return r;
  }, [habitos, marcas, hoy]);
}
