import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { DatosHabitos, Perfil } from '../types/habito.ts';
import { DATOS_VACIOS } from './migracion.ts';
import { datosParaNube, podarEliminados, unirDatos, unirMarcas } from './sincronizacion.ts';

const h = { id: 'a', nombre: 'Agua', color: '#fff', creado: '2026-11-01', actualizado: 100 };
const perfil: Perfil = {
  nombre: 'Ana', condiciones: ['dm2'], metaSemanal: 5, consentimientoSalud: true, subirCondicion: false, creado: '2026-11-01',
};
const datos = (extra: Partial<DatosHabitos>): DatosHabitos => ({ ...DATOS_VACIOS, ...extra });

test('unirMarcas: unión ordenada y sin repetir', () => {
  assert.deepEqual(unirMarcas(['2026-11-01', '2026-11-03'], ['2026-11-02', '2026-11-03', '2026-11-05']),
    ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-05']);
  const a = ['2026-11-01', '2026-11-02'];
  assert.equal(unirMarcas(a, ['2026-11-02']), a, 'si una contiene a la otra, misma referencia');
  assert.deepEqual(unirMarcas([], []), []);
});

test('no se pierde un día marcado en otro teléfono', () => {
  const local = datos({ habitos: [h], marcas: { a: ['2026-11-02'] } });
  const remoto = datos({ habitos: [h], marcas: { a: ['2026-11-03'] } });
  assert.deepEqual(unirDatos(local, remoto).marcas.a, ['2026-11-02', '2026-11-03']);
});

test('por hábito gana el actualizado más reciente', () => {
  const local = datos({ habitos: [{ ...h, nombre: 'Viejo', actualizado: 100 }], marcas: { a: [] } });
  const remoto = datos({ habitos: [{ ...h, nombre: 'Nuevo', actualizado: 200 }], marcas: { a: [] } });
  assert.equal(unirDatos(local, remoto).habitos[0].nombre, 'Nuevo');
  assert.equal(unirDatos(remoto, local).habitos[0].nombre, 'Nuevo');
});

test('un borrado más nuevo no revive; una edición posterior sí gana', () => {
  const remoto = datos({ habitos: [h], marcas: { a: ['2026-11-02'] } });
  const local = datos({ eliminados: { a: 150 } });
  const r = unirDatos(local, remoto);
  assert.equal(r.habitos.length, 0);
  assert.equal(r.marcas.a, undefined);
  assert.equal(unirDatos(local, datos({ habitos: [{ ...h, actualizado: 300 }], marcas: { a: [] } })).habitos.length, 1);
});

test('hábitos nuevos de cada lado se suman', () => {
  const r = unirDatos(datos({ habitos: [h], marcas: { a: [] } }), datos({ habitos: [{ ...h, id: 'b' }], marcas: { b: [] } }));
  assert.deepEqual(r.habitos.map(x => x.id), ['a', 'b']);
});

test('compras por ítem, confianza máxima y tema del más reciente', () => {
  const local = datos({
    compras: [{ item: 'tema:oceano', costo: 300, fecha: '2026-11-02' }],
    mascota: { activa: 'oso', confianza: { oso: 3 }, ultimo: { oso: '2026-11-03' } }, tema: 'oceano', actualizado: 10,
  });
  const remoto = datos({
    compras: [{ item: 'tema:oceano', costo: 300, fecha: '2026-11-02' }, { item: 'mascota:oso', costo: 0, fecha: '2026-11-01' }],
    mascota: { activa: 'oso', confianza: { oso: 5 }, ultimo: { oso: '2026-11-02' } }, tema: 'bosque', actualizado: 20,
  });
  const r = unirDatos(local, remoto);
  assert.equal(r.compras.length, 2);
  assert.deepEqual(r.mascota.confianza, { oso: 5 });
  assert.deepEqual(r.mascota.ultimo, { oso: '2026-11-03' });
  assert.equal(r.tema, 'bosque');
  assert.equal(r.actualizado, 20);
});

test('unir dos veces no duplica nada (idempotente)', () => {
  const local = datos({ habitos: [h], marcas: { a: ['2026-11-02'] }, compras: [{ item: 'mascota:oso', costo: 0, fecha: '2026-11-01' }] });
  const remoto = datos({ habitos: [h], marcas: { a: ['2026-11-03'] } });
  const una = unirDatos(local, remoto);
  assert.deepEqual(unirDatos(una, remoto), una);
});

test('la condición no sube si la persona no quiso, y no se borra en el teléfono al bajar', () => {
  const local = datos({ perfil, actualizado: 10 });
  const subido = datosParaNube(local);
  assert.deepEqual(subido.perfil?.condiciones, []);
  assert.deepEqual(local.perfil?.condiciones, ['dm2'], 'no modifica el original');
  assert.deepEqual(unirDatos(local, { ...subido, actualizado: 20 }).perfil?.condiciones, ['dm2']);
  const conPermiso = datos({ perfil: { ...perfil, subirCondicion: true } });
  assert.equal(datosParaNube(conPermiso), conPermiso);
  const sinConsentimiento = datos({ perfil: { ...perfil, subirCondicion: true, consentimientoSalud: false } });
  assert.deepEqual(datosParaNube(sinConsentimiento).perfil?.condiciones, []);
});

test('teléfono nuevo: se baja el perfil de la nube', () => {
  const r = unirDatos(DATOS_VACIOS, datos({ perfil: { ...perfil, subirCondicion: true }, actualizado: 5 }));
  assert.deepEqual(r.perfil?.condiciones, ['dm2']);
});

test('las lápidas se podan a las más recientes (nunca chocan con el tope de las reglas)', () => {
  const muchas = Object.fromEntries(Array.from({ length: 250 }, (_, i) => [`h${i}`, i + 1]));
  const r = podarEliminados(muchas);
  assert.equal(Object.keys(r).length, 200);
  assert.equal(r.h249, 250);
  assert.equal(r.h0, undefined);
  const pocas = { a: 1 };
  assert.equal(podarEliminados(pocas), pocas);
});
