import assert from 'node:assert/strict';
import { test } from 'node:test';
import { escalarFuente, factorDe, normalizarEscala, TOPE_SISTEMA } from './letra.ts';

test('una escala desconocida o vacía vuelve a normal', () => {
  assert.equal(normalizarEscala(null), 'normal');
  assert.equal(normalizarEscala('enorme'), 'normal');
  assert.equal(normalizarEscala('grande'), 'grande');
});

test('normal no toca el estilo; las otras escalan tamaño y alto de línea', () => {
  assert.equal(escalarFuente({ fontSize: 18, lineHeight: 25 }, 1), null);
  assert.equal(escalarFuente({}, 1.2), null);
  assert.deepEqual(escalarFuente({ fontSize: 18, lineHeight: 25 }, factorDe('grande')), { fontSize: 22, lineHeight: 30 });
  assert.deepEqual(escalarFuente({ fontSize: 18 }, factorDe('muy-grande')), { fontSize: 24 });
});

test('el máximo (muy grande × tope del sistema) queda cerca del 200 % y no lo pasa', () => {
  const max = factorDe('muy-grande') * TOPE_SISTEMA;
  assert.ok(max >= 1.95 && max <= 2.05, String(max));
});
