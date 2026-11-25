import type { ClaveDia, ResumenHabito } from '../types/habito.ts';
import { diasDelMes, inicioSemana, numeroDia, sumarDias } from './fechas.ts';

/*
 * Rendimiento (meta: < 1 ms por interacción, ver src/utils/rendimiento.test.ts).
 *
 * Invariante: las marcas de cada hábito están ordenadas y no se repiten
 * (las crea alternarDia y normalizarMarcas las asegura al cargar). Con eso:
 * - "¿está marcado?" y los conteos del mes usan búsqueda binaria: O(log n), sin crear un Set;
 * - los días seguidos se comparan con numeroDia (aritmética entera), sin crear objetos Date;
 * - el largo de un tramo de días seguidos también se busca en forma binaria: si la marca que está
 *   k-1 posiciones atrás está exactamente k-1 días antes, los k días del medio están todos marcados;
 * - la racha máxima, lo único O(n), se guarda en caché por referencia del arreglo, y alternarDia
 *   la actualiza mirando solo el tramo vecino al día tocado. Los demás hábitos reutilizan su valor.
 */

/** Primer índice con ordenadas[i] >= dia (las claves AAAA-MM-DD se ordenan como texto). */
function cotaInferior(ordenadas: readonly ClaveDia[], dia: ClaveDia): number {
  let lo = 0;
  let hi = ordenadas.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (ordenadas[mid] < dia) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Primer índice con ordenadas[i] > dia. */
function cotaSuperior(ordenadas: readonly ClaveDia[], dia: ClaveDia): number {
  let lo = 0;
  let hi = ordenadas.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (ordenadas[mid] <= dia) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/**
 * Largo del tramo de días seguidos que termina (sentido -1) o empieza (sentido +1) en el índice i.
 * Búsqueda exponencial y luego binaria: O(log largo) llamadas a numeroDia.
 */
function largoTramo(ordenadas: readonly ClaveDia[], i: number, sentido: 1 | -1): number {
  if (i < 0 || i >= ordenadas.length) return 0;
  const base = numeroDia(ordenadas[i]);
  const cabe = (k: number) => {
    const j = i + sentido * (k - 1);
    return j >= 0 && j < ordenadas.length && numeroDia(ordenadas[j]) === base + sentido * (k - 1);
  };
  let bueno = 1;
  let malo = 2;
  while (cabe(malo)) {
    bueno = malo;
    malo *= 2;
  }
  while (malo - bueno > 1) {
    const mid = (bueno + malo) >>> 1;
    if (cabe(mid)) bueno = mid;
    else malo = mid;
  }
  return bueno;
}

/**
 * Días seguidos cumplidos hasta hoy.
 * Si hoy todavía no se marca, la racha sigue viva contando desde ayer:
 * el día no ha terminado y no sería justo cortarla a las 9 de la mañana.
 * Versión de referencia, sobre un Set; la app usa rachaActualOrdenada.
 */
export function rachaActual(marcas: ReadonlySet<ClaveDia>, hoy: ClaveDia): number {
  let dia = marcas.has(hoy) ? hoy : sumarDias(hoy, -1);
  let n = 0;
  while (marcas.has(dia)) {
    n++;
    dia = sumarDias(dia, -1);
  }
  return n;
}

/** Igual que rachaActual, sobre las marcas ordenadas: O(log n), sin Set ni Date. */
export function rachaActualOrdenada(ordenadas: readonly ClaveDia[], hoy: ClaveDia): number {
  const i = cotaSuperior(ordenadas, hoy) - 1; // los días futuros no cuentan
  if (i < 0) return 0;
  const distancia = numeroDia(hoy) - numeroDia(ordenadas[i]);
  return distancia === 0 || distancia === 1 ? largoTramo(ordenadas, i, -1) : 0;
}

/**
 * ¿b es el día siguiente de a? Camino rápido: dentro del mismo mes basta mirar el día (2 dígitos)
 * y el mes; solo los cambios de mes calculan numeroDia completo.
 */
function esSiguiente(a: ClaveDia, b: ClaveDia): boolean {
  const da = (a.charCodeAt(8) - 48) * 10 + a.charCodeAt(9) - 48;
  const db = (b.charCodeAt(8) - 48) * 10 + b.charCodeAt(9) - 48;
  if (db !== 1) {
    // día + 1 dentro del mismo mes y del mismo año
    return db === da + 1 && a.charCodeAt(6) === b.charCodeAt(6) && a.charCodeAt(5) === b.charCodeAt(5)
      && a.charCodeAt(3) === b.charCodeAt(3) && a.charCodeAt(2) === b.charCodeAt(2)
      && a.charCodeAt(1) === b.charCodeAt(1) && a.charCodeAt(0) === b.charCodeAt(0);
  }
  return numeroDia(b) - numeroDia(a) === 1;
}

/** La racha más larga de toda la historia. Recibe los días ordenados; tolera repetidos. */
export function rachaMaxima(ordenadas: readonly ClaveDia[]): number {
  if (ordenadas.length === 0) return 0;
  let max = 1;
  let actual = 1;
  for (let i = 1; i < ordenadas.length; i++) {
    const a = ordenadas[i - 1];
    const b = ordenadas[i];
    if (a === b) continue;
    actual = esSiguiente(a, b) ? actual + 1 : 1;
    if (actual > max) max = actual;
  }
  return max;
}

const cacheMaxima = new WeakMap<readonly ClaveDia[], number>();

/** rachaMaxima con caché por referencia: los arreglos de marcas son inmutables. */
function rachaMaximaCacheada(ordenadas: readonly ClaveDia[]): number {
  let max = cacheMaxima.get(ordenadas);
  if (max === undefined) {
    max = rachaMaxima(ordenadas);
    cacheMaxima.set(ordenadas, max);
  }
  return max;
}

/**
 * Cumplimiento del mes: días marcados sobre días que ya pasaron.
 * Los días futuros no cuentan, y tampoco los anteriores al inicio del hábito
 * (la creación o la primera marca, la que sea más antigua).
 * Versión de referencia, sobre un Set; la app usa cumplimientoMesOrdenado.
 */
export function cumplimientoMes(
  marcas: ReadonlySet<ClaveDia>, inicio: ClaveDia, anio: number, mes0: number, hoy: ClaveDia,
): { cumplidos: number; dias: number; porcentaje: number } {
  const validos = diasDelMes(anio, mes0).filter(d => d >= inicio && d <= hoy);
  const cumplidos = validos.filter(d => marcas.has(d)).length;
  const dias = validos.length;
  return { cumplidos, dias, porcentaje: dias ? Math.round((cumplidos / dias) * 100) : 0 };
}

const dos = (n: number) => (n < 10 ? `0${n}` : String(n));

// Todos los hábitos se resumen para el mismo mes: sus límites se calculan una vez.
let limitesMes = { anio: Number.NaN, mes0: Number.NaN, primero: '', ultimo: '' };
function limitesDe(anio: number, mes0: number) {
  if (limitesMes.anio !== anio || limitesMes.mes0 !== mes0) {
    const ultimoDia = new Date(anio, mes0 + 1, 0, 12).getDate();
    const mm = dos(mes0 + 1);
    limitesMes = { anio, mes0, primero: `${anio}-${mm}-01`, ultimo: `${anio}-${mm}-${dos(ultimoDia)}` };
  }
  return limitesMes;
}

/** Igual que cumplimientoMes, sobre las marcas ordenadas: dos búsquedas binarias y aritmética. */
export function cumplimientoMesOrdenado(
  ordenadas: readonly ClaveDia[], inicio: ClaveDia, anio: number, mes0: number, hoy: ClaveDia,
): { cumplidos: number; dias: number; porcentaje: number } {
  const { primero, ultimo } = limitesDe(anio, mes0);
  const desde = inicio > primero ? inicio : primero;
  const hasta = hoy < ultimo ? hoy : ultimo;
  if (desde > hasta) return { cumplidos: 0, dias: 0, porcentaje: 0 };
  const dias = numeroDia(hasta) - numeroDia(desde) + 1;
  const cumplidos = cotaSuperior(ordenadas, hasta) - cotaInferior(ordenadas, desde);
  return { cumplidos, dias, porcentaje: Math.round((cumplidos / dias) * 100) };
}

/** Todo lo que se muestra de un hábito, derivado de sus marcas. */
export function resumir(
  ordenadas: readonly ClaveDia[], creado: ClaveDia, hoy: ClaveDia, anio: number, mes0: number,
): ResumenHabito {
  const inicio = ordenadas.length && ordenadas[0] < creado ? ordenadas[0] : creado;
  const mes = cumplimientoMesOrdenado(ordenadas, inicio, anio, mes0, hoy);
  return {
    rachaActual: rachaActualOrdenada(ordenadas, hoy),
    rachaMaxima: rachaMaximaCacheada(ordenadas),
    cumplidosMes: mes.cumplidos,
    diasMes: mes.dias,
    porcentajeMes: mes.porcentaje,
  };
}

/**
 * Agrega o quita un día sin modificar el arreglo original.
 * Busca la posición con búsqueda binaria e inserta ahí: no vuelve a ordenar el historial.
 * Si la racha máxima del arreglo anterior estaba calculada, la actualiza mirando solo el tramo tocado.
 */
export function alternarDia(ordenadas: readonly ClaveDia[], dia: ClaveDia): ClaveDia[] {
  const i = cotaInferior(ordenadas, dia);
  const copia = ordenadas.slice();
  const maxPrevia = cacheMaxima.get(ordenadas);
  if (ordenadas[i] === dia) {
    copia.splice(i, 1);
    if (maxPrevia !== undefined) {
      const tramo = largoTramo(ordenadas, i, -1) + largoTramo(ordenadas, i, 1) - 1;
      // Si el tramo cortado no era el más largo, la máxima no cambia. Si lo era, se recalcula al pedirla.
      if (tramo < maxPrevia) cacheMaxima.set(copia, maxPrevia);
    }
  } else {
    copia.splice(i, 0, dia);
    if (maxPrevia !== undefined) {
      const tramo = largoTramo(copia, i, -1) + largoTramo(copia, i, 1) - 1;
      cacheMaxima.set(copia, Math.max(maxPrevia, tramo));
    }
  }
  return copia;
}

const FORMATO_CLAVE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Deja las marcas leídas del teléfono ordenadas, sin repetidos y con formato válido.
 * Se ejecuta una sola vez al cargar; asegura el invariante del que dependen las búsquedas binarias.
 * Devuelve el mismo arreglo si ya estaba bien (lo normal), para no gastar memoria.
 */
export function normalizarMarcas(marcas: readonly unknown[]): ClaveDia[] {
  let ok = true;
  for (let i = 0; i < marcas.length && ok; i++) {
    const d = marcas[i];
    ok = typeof d === 'string' && FORMATO_CLAVE.test(d) && (i === 0 || (marcas[i - 1] as string) < d);
  }
  if (ok) return marcas as ClaveDia[];
  const validas = marcas.filter((d): d is ClaveDia => typeof d === 'string' && FORMATO_CLAVE.test(d));
  return [...new Set(validas)].sort();
}

/**
 * Rachas flexibles (meta semanal, p. ej. 5 de 7). No tocan la racha diaria: se calculan aparte.
 * Días cumplidos en la semana (lunes a domingo) de `hoy`: dos búsquedas binarias, O(log n).
 */
export function diasEnSemana(ordenadas: readonly ClaveDia[], hoy: ClaveDia): number {
  return cotaSuperior(ordenadas, hoy) - cotaInferior(ordenadas, inicioSemana(hoy));
}

/**
 * Semanas seguidas que cumplieron la meta. La semana en curso suma si ya la cumplió; si todavía
 * no, no corta la racha (aún hay días para lograrla). Cada semana cuesta dos búsquedas binarias.
 */
export function rachaSemanal(ordenadas: readonly ClaveDia[], hoy: ClaveDia, meta: number): number {
  if (meta <= 0) return 0;
  let lunes = inicioSemana(hoy);
  let semanas = diasEnSemana(ordenadas, hoy) >= meta ? 1 : 0;
  // Semanas completas anteriores, hacia atrás, hasta la primera que no cumplió.
  for (;;) {
    const anterior = sumarDias(lunes, -7);
    const n = cotaSuperior(ordenadas, sumarDias(lunes, -1)) - cotaInferior(ordenadas, anterior);
    if (n < meta) return semanas;
    semanas++;
    lunes = anterior;
  }
}
