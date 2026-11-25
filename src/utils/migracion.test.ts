import assert from 'node:assert/strict';
import { test } from 'node:test';
import { acotarMeta, DATOS_VACIOS, migrar } from './migracion.ts';

const h = { id: 'a', nombre: 'Leer', color: '#fff', creado: '2026-01-01' };

test('v1 → v3 conserva hábitos y marcas, y el perfil queda sin hacer', () => {
  const r = migrar({ version: 1, habitos: [h], marcas: { a: ['2026-01-02', '2026-01-03'] } });
  assert.ok(r);
  assert.equal(r.version, 3);
  assert.equal(r.perfil, null);
  assert.deepEqual(r.habitos, [{ ...h, actualizado: 0 }]);
  assert.deepEqual(r.marcas, { a: ['2026-01-02', '2026-01-03'] });
});

test('las marcas migradas quedan ordenadas y sin repetir (invariante de las rachas)', () => {
  const r = migrar({ version: 1, habitos: [h], marcas: { a: ['2026-01-03', '2026-01-02', '2026-01-03', 'x', 5] } });
  assert.deepEqual(r?.marcas.a, ['2026-01-02', '2026-01-03']);
});

test('v2 → v3: perfil con consentimiento en false y lo nuevo por defecto', () => {
  const r = migrar({ version: 2, perfil: { condiciones: ['dm2', 'dm2', 'nada'], metaSemanal: 9 }, habitos: [h], marcas: { a: [] } });
  assert.ok(r);
  assert.deepEqual(r.perfil, {
    nombre: '', condiciones: ['dm2'], metaSemanal: 7, consentimientoSalud: false, subirCondicion: false, creado: '1970-01-01',
  });
  assert.deepEqual(r.compras, []);
  assert.deepEqual(r.mascota, DATOS_VACIOS.mascota);
  assert.equal(r.tema, 'brasa');
  assert.equal(r.actualizado, 0);
});

test('v3 se lee validando cada campo (el documento de la nube no es confiable)', () => {
  const r = migrar({
    version: 3,
    perfil: { nombre: 'Ana', condiciones: ['hipertension'], metaSemanal: 4, consentimientoSalud: true, subirCondicion: 'si', creado: '2026-11-01' },
    habitos: [{ ...h, actualizado: 5, recordatorio: '25:00', pasos: 4000 }, { ...h }, { nombre: 'sin id' }],
    marcas: { a: ['2026-01-02'], fantasma: ['2026-01-01'] },
    compras: [{ item: 'tema:oceano', costo: 300, fecha: '2026-11-02' }, { item: 'tema:oceano', costo: 0 }],
    mascota: { activa: 'dragon', confianza: { oso: 4, gato: 9 }, ultimo: { oso: '2026-11-03' } },
    tema: 'neon',
    eliminados: { b: 10, c: 'x' },
    actualizado: 99,
  });
  assert.ok(r);
  assert.equal(r.perfil?.subirCondicion, false);
  assert.equal(r.perfil?.consentimientoSalud, true);
  assert.equal(r.habitos.length, 1, 'repetidos y sin id se descartan');
  assert.equal(r.habitos[0].recordatorio, undefined, 'hora inválida');
  assert.equal(r.habitos[0].pasos, 4000);
  assert.deepEqual(Object.keys(r.marcas), ['a'], 'marcas de hábitos inexistentes se descartan');
  assert.equal(r.compras.length, 1, 'un ítem se compra una vez');
  assert.deepEqual(r.mascota, { activa: null, confianza: { oso: 4 }, ultimo: { oso: '2026-11-03' } });
  assert.equal(r.tema, 'brasa');
  assert.deepEqual(r.eliminados, { b: 10 });
  assert.equal(r.actualizado, 99);
});

test('formato desconocido o dañado devuelve null', () => {
  assert.equal(migrar(null), null);
  assert.equal(migrar({ version: 4, habitos: [], marcas: {} }), null);
  assert.equal(migrar({ version: 1, habitos: 'x', marcas: {} }), null);
  assert.equal(migrar({ version: 2, habitos: [], marcas: null }), null);
});

test('la meta semanal se acota entre 3 y 7', () => {
  assert.equal(acotarMeta(1), 3);
  assert.equal(acotarMeta(4.6), 5);
  assert.equal(acotarMeta('x'), 5);
});
