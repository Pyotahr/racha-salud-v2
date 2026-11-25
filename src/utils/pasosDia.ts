import type { ClaveDia } from '../types/habito.ts';

/** Pasos contados por día ("AAAA-MM-DD" → pasos). Se guarda solo en el teléfono. */
export type RegistroPasos = Readonly<Record<ClaveDia, number>>;

/** Días que se guardan (poco más de un año): el registro no crece sin límite. */
export const DIAS_GUARDADOS = 400;

/**
 * Suma `delta` pasos al día. El podómetro de Android entrega el total desde que empezó a escuchar,
 * así que quien llama pasa la diferencia con la lectura anterior. Deltas no positivos no cambian nada.
 */
export function sumarPasos(registro: RegistroPasos, dia: ClaveDia, delta: number): RegistroPasos {
  if (!(delta > 0)) return registro;
  const nuevo: Record<ClaveDia, number> = { ...registro, [dia]: (registro[dia] ?? 0) + Math.round(delta) };
  const dias = Object.keys(nuevo);
  if (dias.length > DIAS_GUARDADOS) for (const d of dias.sort().slice(0, dias.length - DIAS_GUARDADOS)) delete nuevo[d];
  return nuevo;
}

/** Lee lo guardado: solo claves de día y números enteros no negativos. */
export function normalizarRegistro(v: unknown): RegistroPasos {
  if (!v || typeof v !== 'object') return {};
  const r: Record<ClaveDia, number> = {};
  for (const [k, n] of Object.entries(v)) if (/^\d{4}-\d{2}-\d{2}$/.test(k) && typeof n === 'number' && n >= 0) r[k] = Math.round(n);
  return r;
}
