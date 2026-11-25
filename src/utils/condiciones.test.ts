import assert from 'node:assert/strict';
import { test } from 'node:test';
import { alternarCondicion } from './condiciones.ts';

test('elegir y quitar una condición', () => {
  assert.deepEqual(alternarCondicion([], 'dm2'), ['dm2']);
  assert.deepEqual(alternarCondicion(['dm2', 'epoc'], 'dm2'), ['epoc']);
});

test('"Ninguna" excluye a las demás y viceversa', () => {
  assert.deepEqual(alternarCondicion(['dm2', 'epoc'], 'general'), ['general']);
  assert.deepEqual(alternarCondicion(['general'], 'dm2'), ['dm2']);
});
