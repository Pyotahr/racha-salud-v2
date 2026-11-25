import assert from 'node:assert/strict';
import { test } from 'node:test';
import { diasParaSiguiente, dibujoMascota, etiquetaMascota, MASCOTAS, NIVEL_MAX, nivelDeConfianza, ORDEN_MASCOTAS, poseDeNivel, type Forma } from './mascotas.ts';

const contar = (f: readonly Forma[]): number => f.reduce((n, x) => n + (x.t === 'g' ? contar(x.hijos) : 1), 0);

test('la confianza va de 0 a 5 y nunca baja al sumar días', () => {
  assert.equal(nivelDeConfianza(0), 0);
  assert.equal(nivelDeConfianza(30), NIVEL_MAX);
  assert.equal(nivelDeConfianza(999), NIVEL_MAX);
  let previo = 0;
  for (let d = 0; d <= 40; d++) {
    const n = nivelDeConfianza(d);
    assert.ok(n >= previo);
    previo = n;
  }
});

test('hay 3 poses y el nivel 5 suma el accesorio', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(poseDeNivel), ['tranquilo', 'tranquilo', 'atento', 'atento', 'contento', 'contento']);
  for (const id of ORDEN_MASCOTAS) {
    const n4 = contar(dibujoMascota(id, 4, '#FFB547'));
    const n5 = contar(dibujoMascota(id, 5, '#FFB547'));
    assert.ok(n5 > n4, `${id}: accesorio en el nivel 5`);
    assert.ok(n5 <= 40, `${id}: SVG pequeño (${n5} formas)`);
  }
});

test('las 3 mascotas tienen precio y etiqueta para TalkBack', () => {
  assert.equal(ORDEN_MASCOTAS.length, 3);
  for (const id of ORDEN_MASCOTAS) {
    assert.ok(MASCOTAS[id].precio > 0);
    assert.match(etiquetaMascota(id, 3), /Confianza 3 de 5\.$/);
  }
});

test('días que faltan para el siguiente nivel de confianza', () => {
  assert.equal(diasParaSiguiente(0), 3);
  assert.equal(diasParaSiguiente(1), 2);
  assert.equal(diasParaSiguiente(3), 4);
  assert.equal(diasParaSiguiente(30), null);
});
