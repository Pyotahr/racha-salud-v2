/// <reference types="node" />
// Meta del profesor: < 1 ms (mediana y p95) en la lógica de cada interacción.
// Ejecutar con: npm test  ·  sin JIT, como aproximación a Hermes: npm run medir:sin-jit
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { CondicionId } from '../types/catalogo.ts';
import type { DatosHabitos } from '../types/habito.ts';
import { generarDemo } from './demo.ts';
import { sumarDias } from './fechas.ts';
import { estadisticas } from './medicion.ts';
import { alternarDia, resumir } from './rachas.ts';
import { recomendar } from './recomendaciones.ts';

process.env.TZ = 'America/Santiago';

const HOY = '2026-11-24';
const ANIO = 2026;
const MES0 = 10;
const PERFIL: readonly CondicionId[] = ['dm2', 'hipertension', 'salud-mental'];
const REPETICIONES = 1000;
const CALENTAMIENTO = 200;
const META_TOQUE_MS = 1;
/** Un cuadro a 60 Hz: el cálculo inicial al abrir no debe congelar ni un cuadro. */
const META_APERTURA_MS = 16.7;

type Marcas = DatosHabitos['marcas'];

function resumirTodo(datos: DatosHabitos) {
  for (const h of datos.habitos) resumir(datos.marcas[h.id] ?? [], h.creado, HOY, ANIO, MES0);
  recomendar(PERFIL);
}

/**
 * Una interacción completa, tal como ocurre al tocar un día:
 * alternar la marca (inmutable), recalcular el resumen de TODOS los hábitos y las recomendaciones del perfil.
 */
function tocar(datos: DatosHabitos, id: string, dia: string): DatosHabitos {
  const nuevos: DatosHabitos = { ...datos, marcas: { ...datos.marcas, [id]: alternarDia(datos.marcas[id] ?? [], dia) } };
  resumirTodo(nuevos);
  return nuevos;
}

/** Días a tocar, calculados fuera de la medición: en la app vienen de la celda tocada. */
const dias = Array.from({ length: REPETICIONES + CALENTAMIENTO }, (_, i) => sumarDias(HOY, -((i * 7) % 365)));

const copiar = (m: Marcas, soloId?: string): Marcas =>
  Object.fromEntries(Object.entries(m).map(([k, v]) => [k, soloId === undefined || k === soloId ? v.slice() : v]));

/** `antes` prepara los datos fuera de la medición (por ejemplo, para vaciar la caché). */
function medirToques(antes: (d: DatosHabitos, id: string) => DatosHabitos) {
  let datos = generarDemo(HOY);
  resumirTodo(datos);
  const total = Object.values(datos.marcas).reduce((s, m) => s + m.length, 0);
  const tiempos: number[] = [];
  for (let i = 0; i < dias.length; i++) {
    const id = datos.habitos[i % datos.habitos.length].id;
    datos = antes(datos, id);
    const t0 = performance.now();
    datos = tocar(datos, id, dias[i]);
    const t = performance.now() - t0;
    if (i >= CALENTAMIENTO) tiempos.push(t);
  }
  return { total, est: estadisticas(tiempos) };
}

const fmt = (ms: number) => `${(ms * 1000).toFixed(0)} µs`;
const informe = (est: ReturnType<typeof estadisticas>) =>
  `mediana ${fmt(est.mediana)} · p95 ${fmt(est.p95)} · máx ${fmt(est.maximo)} · n ${est.n}`;

test('toque típico: alternar + resumen de los 5 hábitos + recomendaciones < 1 ms (mediana y p95)', t => {
  const { total, est } = medirToques(d => d);
  t.diagnostic(`datos de prueba: ${total} marcas, 5 hábitos, 2 años`);
  t.diagnostic(`toque típico · ${informe(est)}`);
  assert.ok(total > 2000, 'los datos de prueba deberían tener unas 2.500 marcas');
  assert.ok(est.mediana < META_TOQUE_MS, `mediana ${est.mediana} ms`);
  assert.ok(est.p95 < META_TOQUE_MS, `p95 ${est.p95} ms`);
});

test('peor toque: el hábito tocado sin caché (recalcula toda su racha máxima) < 1 ms', t => {
  const { est } = medirToques((d, id) => ({ ...d, marcas: copiar(d.marcas, id) }));
  t.diagnostic(`peor toque · ${informe(est)}`);
  assert.ok(est.mediana < META_TOQUE_MS, `mediana ${est.mediana} ms`);
  assert.ok(est.p95 < META_TOQUE_MS, `p95 ${est.p95} ms`);
});

test('apertura: primer resumen de todo, sin caché, cabe en un cuadro (< 16,7 ms)', t => {
  const base = generarDemo(HOY);
  const tiempos: number[] = [];
  for (let i = 0; i < 200; i++) {
    const datos = { ...base, marcas: copiar(base.marcas) };
    const t0 = performance.now();
    resumirTodo(datos);
    tiempos.push(performance.now() - t0);
  }
  const est = estadisticas(tiempos.slice(50));
  t.diagnostic(`apertura · ${informe(est)}`);
  assert.ok(est.p95 < META_APERTURA_MS, `p95 ${est.p95} ms`);
});
