/** Estadísticas de una serie de tiempos (ms). Se usa en la prueba de rendimiento y en "Datos y medición". */
export interface Estadisticas {
  n: number;
  mediana: number;
  p95: number;
  maximo: number;
  promedio: number;
}

/** Percentil por el método del rango más cercano, sobre una copia ordenada (no modifica la entrada). */
export function estadisticas(muestras: readonly number[]): Estadisticas {
  const n = muestras.length;
  if (n === 0) return { n: 0, mediana: 0, p95: 0, maximo: 0, promedio: 0 };
  const o = [...muestras].sort((a, b) => a - b);
  const percentil = (p: number) => o[Math.min(n - 1, Math.ceil((p / 100) * n) - 1)];
  return {
    n,
    mediana: percentil(50),
    p95: percentil(95),
    maximo: o[n - 1],
    promedio: o.reduce((s, x) => s + x, 0) / n,
  };
}

/** Cantidad de toques que se recuerdan para la mediana y el p95 de "Datos y medición". */
export const MAX_MUESTRAS = 50;

/** Agrega una muestra y conserva solo las últimas `max`. No modifica la entrada. */
export function agregarMuestra(muestras: readonly number[], ms: number, max = MAX_MUESTRAS): number[] {
  const nuevas = muestras.length >= max ? muestras.slice(muestras.length - max + 1) : muestras.slice();
  nuevas.push(ms);
  return nuevas;
}

/** "12 µs" bajo 1 ms, "1,3 ms" desde ahí. */
export function formatearMs(ms: number): string {
  return ms < 1 ? `${Math.round(ms * 1000)} µs` : `${ms.toFixed(1).replace('.', ',')} ms`;
}
