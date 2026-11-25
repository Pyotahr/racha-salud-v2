import assert from 'node:assert/strict';
import { test } from 'node:test';
import { acotarMeta, migrar } from './migracion.ts';

const h = { id: 'a', nombre: 'Leer', color: '#fff', creado: '2026-01-01' };

test('v1 → v2 conserva hábitos y marcas, y el perfil queda sin hacer', () => {
  const r = migrar({ version: 1, habitos: [h], marcas: { a: ['2026-01-02', '2026-01-03'] } });
  assert.ok(r);
  assert.equal(r.version, 2);
  assert.equal(r.perfil, null);
  assert.deepEqual(r.habitos, [h]);
  assert.deepEqual(r.marcas, { a: ['2026-01-02', '2026-01-03'] });
});

test('las marcas migradas quedan ordenadas y sin repetir (invariante de las rachas)', () => {
  const r = migrar({ version: 1, habitos: [h], marcas: { a: ['2026-01-03', '2026-01-02', '2026-01-03', 'x', 5] } });
  assert.deepEqual(r?.marcas.a, ['2026-01-02', '2026-01-03']);
});

test('v2 conserva el perfil y descarta condiciones inventadas', () => {
  const r = migrar({ version: 2, perfil: { condiciones: ['dm2', 'dm2', 'nada'], metaSemanal: 9 }, habitos: [], marcas: {} });
  assert.deepEqual(r?.perfil, { condiciones: ['dm2'], metaSemanal: 7 });
});

test('formato desconocido o dañado devuelve null', () => {
  assert.equal(migrar(null), null);
  assert.equal(migrar({ version: 3, habitos: [], marcas: {} }), null);
  assert.equal(migrar({ version: 1, habitos: 'x', marcas: {} }), null);
  assert.equal(migrar({ version: 2, habitos: [], marcas: null }), null);
});

test('la meta semanal se acota entre 3 y 7', () => {
  assert.equal(acotarMeta(1), 3);
  assert.equal(acotarMeta(4.6), 5);
  assert.equal(acotarMeta('x'), 5);
});
