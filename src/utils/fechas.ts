import type { ClaveDia } from '../types/habito.ts';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
  'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

/** Encabezado de la grilla: la semana parte el lunes, como en Chile. */
export const INICIALES_SEMANA = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

const dos = (n: number) => String(n).padStart(2, '0');

/** Clave del día en hora local. No usa toISOString, que entrega la fecha en UTC. */
export function claveDe(fecha: Date): ClaveDia {
  return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;
}

/**
 * Convierte la clave en una fecha a mediodía local.
 * A mediodía y no a medianoche: en Chile la medianoche del día en que empieza
 * el horario de verano no existe, y el reloj salta de 23:59 a 01:00.
 */
export function desdeClave(clave: ClaveDia): Date {
  const [a, m, d] = clave.split('-').map(Number);
  return new Date(a, m - 1, d, 12);
}

const digito = (s: string, i: number) => s.charCodeAt(i) - 48;

/**
 * Número del día civil (días desde el 1970-01-01) calculado solo con aritmética entera,
 * sin crear objetos Date. Dos días seguidos siempre difieren en 1, haya o no cambio de hora,
 * porque trabaja con el calendario y no con el reloj. Algoritmo days_from_civil de H. Hinnant.
 * Es el camino rápido de las rachas: no reserva memoria y cuesta unas pocas operaciones.
 */
export function numeroDia(clave: ClaveDia): number {
  const a0 = digito(clave, 0) * 1000 + digito(clave, 1) * 100 + digito(clave, 2) * 10 + digito(clave, 3);
  const m = digito(clave, 5) * 10 + digito(clave, 6);
  const d = digito(clave, 8) * 10 + digito(clave, 9);
  // Los años de las claves son positivos, así que `| 0` trunca igual que Math.floor y es más barato.
  const a = m <= 2 ? a0 - 1 : a0;
  const era = (a / 400) | 0;
  const anioEra = a - era * 400;
  const diaAnio = (((153 * (m > 2 ? m - 3 : m + 9) + 2) / 5) | 0) + d - 1;
  const diaEra = anioEra * 365 + ((anioEra / 4) | 0) - ((anioEra / 100) | 0) + diaAnio;
  return era * 146097 + diaEra - 719468;
}

export function sumarDias(clave: ClaveDia, n: number): ClaveDia {
  const f = desdeClave(clave);
  f.setDate(f.getDate() + n);
  return claveDe(f);
}

export function hoy(): ClaveDia {
  return claveDe(new Date());
}

export function nombreMes(anio: number, mes0: number): string {
  return `${MESES[mes0]} ${anio}`;
}

/** "Martes 24 de noviembre": solo la primera letra en mayúscula, como se escribe en español. */
export function fechaLarga(clave: ClaveDia): string {
  const f = desdeClave(clave);
  const texto = `${DIAS[f.getDay()]} ${f.getDate()} de ${MESES[f.getMonth()]}`;
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function diasDelMes(anio: number, mes0: number): ClaveDia[] {
  const total = new Date(anio, mes0 + 1, 0).getDate();
  return Array.from({ length: total }, (_, i) => claveDe(new Date(anio, mes0, i + 1, 12)));
}

/**
 * Celdas de la grilla del mes, de lunes a domingo.
 * null es una celda vacía antes del día 1 o después del último día.
 */
export function grillaMes(anio: number, mes0: number): (ClaveDia | null)[] {
  const dias = diasDelMes(anio, mes0);
  const inicio = (new Date(anio, mes0, 1, 12).getDay() + 6) % 7; // lunes = 0
  const celdas: (ClaveDia | null)[] = [...Array(inicio).fill(null), ...dias];
  while (celdas.length % 7 !== 0) celdas.push(null);
  return celdas;
}

/** Lunes de la semana (lunes a domingo) a la que pertenece el día. */
export function inicioSemana(clave: ClaveDia): ClaveDia {
  const dow = desdeClave(clave).getDay(); // 0 = domingo
  return sumarDias(clave, -((dow + 6) % 7));
}
