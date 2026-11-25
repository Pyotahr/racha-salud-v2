/// <reference types="node" />
// Meta: < 1 ms (mediana y p95) en la lógica de un toque de la v2, con todo lo que se deriva:
// rachas de todos los hábitos, puntos, lista del día y conteos de las celdas del mes (Calendario).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { generarDemo } from './demo.ts';
import { diasDelMes, sumarDias } from './fechas.ts';
import { conteoDelDia, listaDelDia } from './listaDia.ts';
import { estadisticas } from './medicion.ts';
import { alternarDiaConPuntos, puntos } from './puntos.ts';
import { resumir } from './rachas.ts';
import { unirDatos } from './sincronizacion.ts';

process.env.TZ = 'America/Santiago';

const HOY = '2026-11-24';
const REPETICIONES = 1000;
const CALENTAMIENTO = 200;

test('toque v2 completo (rachas + puntos + lista del día + 30 celdas) < 1 ms con 2 años de datos', t => {
  let datos = generarDemo(HOY);
  puntos(datos); // la app calcula los puntos al abrir (useMemo); los toques siguientes usan la caché
  const mes = diasDelMes(2026, 10);
  const tiempos: number[] = [];
  for (let i = 0; i < REPETICIONES + CALENTAMIENTO; i++) {
    const id = datos.habitos[i % datos.habitos.length].id;
    const dia = sumarDias(HOY, -(i % 28));
    const t0 = performance.now();
    datos = { ...datos, marcas: { ...datos.marcas, [id]: alternarDiaConPuntos(datos.marcas[id], dia) } };
    for (const h of datos.habitos) resumir(datos.marcas[h.id], h.creado, HOY, 2026, 10);
    puntos(datos);
    listaDelDia(datos, dia, HOY);
    for (const d of mes) conteoDelDia(datos, d);
    const ms = performance.now() - t0;
    if (i >= CALENTAMIENTO) tiempos.push(ms);
  }
  const e = estadisticas(tiempos);
  t.diagnostic(`toque v2: mediana ${(e.mediana * 1000).toFixed(0)} µs, p95 ${(e.p95 * 1000).toFixed(0)} µs (${REPETICIONES} toques)`);
  assert.ok(e.mediana < 1 && e.p95 < 1, `mediana ${e.mediana.toFixed(3)} ms, p95 ${e.p95.toFixed(3)} ms`);
});

test('unir con la nube 2 años de datos cabe en un cuadro (< 16,7 ms)', t => {
  const local = generarDemo(HOY);
  const remoto = generarDemo(sumarDias(HOY, -3));
  const tiempos: number[] = [];
  for (let i = 0; i < 50; i++) {
    const t0 = performance.now();
    unirDatos(local, remoto);
    tiempos.push(performance.now() - t0);
  }
  const e = estadisticas(tiempos);
  t.diagnostic(`unir: mediana ${e.mediana.toFixed(2)} ms, p95 ${e.p95.toFixed(2)} ms`);
  assert.ok(e.p95 < 16.7, `p95 ${e.p95.toFixed(2)} ms`);
});
