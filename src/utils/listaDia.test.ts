import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DATOS_VACIOS } from './migracion.ts';
import { conteoDelDia, estadoDelDia, listaDelDia } from './listaDia.ts';

const HOY = '2026-11-25';
const h = { id: 'a', nombre: 'Agua', color: '#fff', creado: '2026-11-20', actualizado: 0 };
const marcas = ['2026-11-21', '2026-11-23'];

test('✓ en los días marcados', () => {
  assert.equal(estadoDelDia(h, marcas, '2026-11-21', HOY), 'hecho');
  assert.equal(estadoDelDia(h, [...marcas, HOY], HOY, HOY), 'hecho');
});

test('✗ solo en días pasados desde la creación', () => {
  assert.equal(estadoDelDia(h, marcas, '2026-11-20', HOY), 'falta');
  assert.equal(estadoDelDia(h, marcas, '2026-11-24', HOY), 'falta');
});

test('vacío: hoy sin marcar, días futuros y antes del hábito', () => {
  assert.equal(estadoDelDia(h, marcas, HOY, HOY), 'vacio');
  assert.equal(estadoDelDia(h, marcas, '2026-11-26', HOY), 'vacio');
  assert.equal(estadoDelDia(h, marcas, '2026-11-19', HOY), 'vacio');
});

test('una marca anterior a la creación adelanta el inicio del hábito', () => {
  const m = ['2026-11-10', ...marcas];
  assert.equal(estadoDelDia(h, m, '2026-11-11', HOY), 'falta');
  assert.equal(estadoDelDia(h, m, '2026-11-09', HOY), 'vacio');
});

test('lista del día y conteo de la grilla', () => {
  const b = { ...h, id: 'b', creado: '2026-11-24' };
  const datos = { ...DATOS_VACIOS, habitos: [h, b], marcas: { a: marcas, b: ['2026-11-24'] } };
  const lista = listaDelDia(datos, '2026-11-23', HOY);
  assert.deepEqual(lista.map(f => [f.habito.id, f.estado, f.editable]), [['a', 'hecho', true], ['b', 'vacio', false]]);
  assert.equal(listaDelDia(datos, '2026-11-26', HOY).some(f => f.editable), false, 'los futuros no se tocan');
  assert.deepEqual(conteoDelDia(datos, '2026-11-24'), { hechos: 1, total: 2 });
  assert.deepEqual(conteoDelDia(datos, '2026-11-21'), { hechos: 1, total: 1 });
});
