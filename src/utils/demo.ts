import type { DatosHabitos } from '../types/habito.ts';
import { DATOS_VACIOS } from './migracion.ts';
import { sumarDias } from './fechas.ts';

const BASE = [
  { nombre: 'Tomar 2 litros de agua', color: '#0d63a5', prob: 0.85 },
  { nombre: 'Leer 20 minutos', color: '#7c3aed', prob: 0.7 },
  { nombre: 'Caminar 30 minutos', color: '#16a34a', prob: 0.6 },
  { nombre: 'Estudiar para la U', color: '#f59e0b', prob: 0.75 },
  { nombre: 'Dormir antes de las 0:00', color: '#e11d48', prob: 0.5 },
];

/**
 * Datos de prueba para medir con volumen real: 5 hábitos y `dias` días de historia.
 * Con 730 días son unas 2.500 marcas. Es determinista para que la medición se pueda repetir.
 */
export function generarDemo(hoy: string, dias = 730): DatosHabitos {
  let semilla = 21719;
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647; // Park-Miller
  const inicio = sumarDias(hoy, -(dias - 1));
  const habitos = BASE.map((b, i) => ({ id: `demo-${i}`, nombre: b.nombre, color: b.color, creado: inicio, actualizado: 0 }));
  const marcas: DatosHabitos['marcas'] = {};
  habitos.forEach((h, i) => {
    const lista: string[] = [];
    for (let k = 0; k < dias; k++) if (azar() < BASE[i].prob) lista.push(sumarDias(inicio, k));
    marcas[h.id] = lista;
  });
  return { ...DATOS_VACIOS, habitos, marcas };
}
