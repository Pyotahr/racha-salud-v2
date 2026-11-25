import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DIAS_GUARDADOS, normalizarRegistro, sumarPasos } from './pasosDia.ts';

test('suma los pasos del día y no cambia con deltas vacíos o negativos', () => {
  let r = sumarPasos({}, '2026-11-25', 120);
  r = sumarPasos(r, '2026-11-25', 30);
  assert.deepEqual(r, { '2026-11-25': 150 });
  assert.equal(sumarPasos(r, '2026-11-25', 0), r);
  assert.equal(sumarPasos(r, '2026-11-25', -5), r);
});

test('un día nuevo empieza en cero y el registro se poda a los días más recientes', () => {
  const r: Record<string, number> = {};
  for (let i = 0; i < DIAS_GUARDADOS; i++) r[new Date(Date.UTC(2025, 0, 1 + i)).toISOString().slice(0, 10)] = 1;
  const n = sumarPasos(r, '2027-01-01', 10);
  assert.equal(Object.keys(n).length, DIAS_GUARDADOS);
  assert.equal(n['2025-01-01'], undefined);
  assert.equal(n['2027-01-01'], 10);
});

test('lo guardado dañado se descarta', () => {
  assert.deepEqual(normalizarRegistro(null), {});
  assert.deepEqual(normalizarRegistro({ '2026-11-25': 10, hola: 3, '2026-11-24': -1 }), { '2026-11-25': 10 });
});
