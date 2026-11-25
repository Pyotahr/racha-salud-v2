import assert from 'node:assert/strict';
import { test } from 'node:test';
import { agregarMuestra, estadisticas, formatearMs } from './medicion.ts';

test('agregarMuestra conserva solo las últimas 50 y no modifica la entrada', () => {
  const base = Array.from({ length: 50 }, (_, i) => i);
  const r = agregarMuestra(base, 99);
  assert.equal(r.length, 50);
  assert.equal(r[0], 1);
  assert.equal(r[49], 99);
  assert.equal(base[0], 0);
  assert.deepEqual(agregarMuestra([], 5), [5]);
});

test('mediana y p95 de 50 muestras', () => {
  const e = estadisticas(Array.from({ length: 50 }, (_, i) => (i + 1) / 100));
  assert.equal(e.n, 50);
  assert.equal(e.mediana, 0.25);
  assert.equal(e.p95, 0.48);
});

test('formatearMs usa µs bajo 1 ms', () => {
  assert.equal(formatearMs(0.0123), '12 µs');
  assert.equal(formatearMs(1.26), '1,3 ms');
});
