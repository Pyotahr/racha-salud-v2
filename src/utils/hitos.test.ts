import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sumarDias } from './fechas.ts';
import { hitoAlMarcar, hitosAlcanzados, hitosCacheados } from './hitos.ts';

const tramo = (desde: string, n: number) => Array.from({ length: n }, (_, i) => sumarDias(desde, i));

test('un tramo de 6 días no tiene hitos; de 7 tiene uno; de 30 tiene los tres', () => {
  assert.equal(hitosAlcanzados(tramo('2026-10-01', 6)), 0);
  assert.equal(hitosAlcanzados(tramo('2026-10-01', 7)), 1);
  assert.equal(hitosAlcanzados(tramo('2026-10-01', 14)), 2);
  assert.equal(hitosAlcanzados(tramo('2026-09-01', 30)), 3);
});

test('dos tramos separados suman sus hitos por separado (fallar no quita lo ganado)', () => {
  const marcas = [...tramo('2026-09-01', 7), ...tramo('2026-09-10', 8)];
  assert.equal(hitosAlcanzados(marcas), 2);
});

test('la caché da lo mismo que el cálculo y se celebra solo al llegar justo al umbral', () => {
  const m = tramo('2026-11-01', 14);
  assert.equal(hitosCacheados(m), hitosAlcanzados(m));
  assert.equal(hitoAlMarcar(7), 7);
  assert.equal(hitoAlMarcar(8), null);
  assert.equal(hitoAlMarcar(30), 30);
});

test('la caché pasada al alternar (O(log n)) coincide con recalcular todo', async () => {
  const { alternarDiaConPuntos } = await import('./puntos.ts');
  let m: string[] = [...tramo('2026-08-01', 6), ...tramo('2026-08-08', 7)]; // hueco el 07
  hitosCacheados(m);
  for (const dia of ['2026-08-07', '2026-08-07', '2026-08-14', '2026-08-03', '2026-08-03', '2026-07-31']) {
    m = alternarDiaConPuntos(m, dia);
    assert.equal(hitosCacheados(m), hitosAlcanzados(m), `tras alternar ${dia}`);
  }
});
