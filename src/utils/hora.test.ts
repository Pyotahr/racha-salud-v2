import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fechaDeHora, horaDeFecha, moverHora } from './hora.ts';

test('moverHora suma, resta y da la vuelta a medianoche', () => {
  assert.equal(moverHora('19:00', 30), '19:30');
  assert.equal(moverHora('00:00', -30), '23:30');
  assert.equal(moverHora('23:45', 30), '00:15');
});

test('el selector de hora ida y vuelta conserva la hora exacta (sin saltos de 30 min)', () => {
  assert.equal(horaDeFecha(fechaDeHora('07:43')), '07:43');
  assert.equal(horaDeFecha(fechaDeHora('23:59')), '23:59');
  assert.equal(horaDeFecha(fechaDeHora('nada')), '19:00');
  assert.equal(horaDeFecha(fechaDeHora('25:00')), '19:00');
});
