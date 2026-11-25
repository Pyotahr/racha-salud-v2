import assert from 'node:assert/strict';
import { test } from 'node:test';
import { moverHora } from './hora.ts';

test('moverHora suma, resta y da la vuelta a medianoche', () => {
  assert.equal(moverHora('19:00', 30), '19:30');
  assert.equal(moverHora('00:00', -30), '23:30');
  assert.equal(moverHora('23:45', 30), '00:15');
});
