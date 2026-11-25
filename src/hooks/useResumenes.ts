import { useMemo } from 'react';
import type { ClaveDia, DatosHabitos, ResumenHabito } from '../types/habito.ts';
import { desdeClave } from '../utils/fechas.ts';
import { resumir } from '../utils/rachas.ts';

/**
 * Rachas y porcentajes de todos los hábitos, derivados de las marcas.
 * No se guardan: se recalculan cuando cambian los datos, el día o el mes que se mira.
 * useMemo evita repetir el cálculo en dibujos donde nada de eso cambió.
 */
export function useResumenes(
  datos: DatosHabitos, hoy: ClaveDia, anio?: number, mes0?: number,
): Record<string, ResumenHabito> {
  const f = desdeClave(hoy);
  const a = anio ?? f.getFullYear();
  const m = mes0 ?? f.getMonth();
  return useMemo(() => {
    const r: Record<string, ResumenHabito> = {};
    for (const h of datos.habitos) r[h.id] = resumir(datos.marcas[h.id] ?? [], h.creado, hoy, a, m);
    return r;
  }, [datos, hoy, a, m]);
}
