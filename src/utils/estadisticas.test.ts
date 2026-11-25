import assert from 'node:assert/strict';
import { test } from 'node:test';
import { grillaSemanas, SEMANAS_GRILLA } from './estadisticas.ts';

test('la grilla tiene 12 semanas de lunes a domingo y termina en la semana de hoy', () => {
  const g = grillaSemanas([], '2026-01-01', '2026-11-25'); // miércoles
  assert.equal(g.semanas.length, SEMANAS_GRILLA);
  assert.ok(g.semanas.every(s => s.length === 7));
  const ultima = g.semanas[SEMANAS_GRILLA - 1];
  assert.equal(ultima[0].clave, '2026-11-23'); // lunes
  assert.equal(ultima[2].estado, 'vacio'); // hoy sin marcar
  assert.equal(ultima[3].estado, 'fuera'); // mañana
});

test('los días antes de agregar el hábito no cuentan; los marcados sí', () => {
  const g = grillaSemanas(['2026-11-24', '2026-11-25'], '2026-11-24', '2026-11-25');
  assert.equal(g.posibles, 2);
  assert.equal(g.hechos, 2);
  assert.equal(g.semanas[SEMANAS_GRILLA - 1][0].estado, 'fuera');
});
