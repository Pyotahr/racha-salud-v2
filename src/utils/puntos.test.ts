import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { DatosHabitos } from '../types/habito.ts';
import { DATOS_VACIOS } from './migracion.ts';
import { alternarDiaConPuntos, puntos, semanasCumplidas } from './puntos.ts';
import { alternarDia } from './rachas.ts';
import { comprar, itemMascota, itemTema, posee, sumarConfianza } from './tienda.ts';

const habito = { id: 'a', nombre: 'Caminar', color: '#fff', creado: '2026-11-02', actualizado: 0 };
const con = (marcas: string[], extra: Partial<DatosHabitos> = {}): DatosHabitos =>
  ({ ...DATOS_VACIOS, habitos: [{ ...habito, metaSemanal: 3 }], marcas: { a: marcas }, ...extra });

// 2026-11-02 es lunes.
const semana1 = ['2026-11-02', '2026-11-03', '2026-11-04'];

test('cada marca suma 10 y cada semana con la meta suma 30', () => {
  assert.equal(puntos(con([])), 0);
  assert.equal(puntos(con(['2026-11-02'])), 10);
  assert.equal(puntos(con(semana1)), 60);
  // Domingo 08 y lunes 09 son de semanas distintas: ninguna llega a 3.
  assert.equal(puntos(con(['2026-11-07', '2026-11-08', '2026-11-09'])), 30);
});

test('las semanas se cortan el lunes y la meta cuenta una vez por semana', () => {
  assert.equal(semanasCumplidas(['2026-11-06', '2026-11-07', '2026-11-08'], 3), 1);
  assert.equal(semanasCumplidas(['2026-11-07', '2026-11-08', '2026-11-09'], 3), 0);
  assert.equal(semanasCumplidas([...semana1, '2026-11-05', '2026-11-06'], 3), 1);
  assert.equal(semanasCumplidas([...semana1, '2026-11-09', '2026-11-10', '2026-11-11'], 3), 2);
});

test('desmarcar resta exactamente lo que se había sumado', () => {
  const antes = con(semana1);
  const marcas = alternarDia(antes.marcas.a, '2026-11-04');
  assert.equal(puntos({ ...antes, marcas: { a: marcas } }), 20);
  assert.equal(puntos({ ...antes, marcas: { a: alternarDia(marcas, '2026-11-04') } }), 60);
});

test('fallar un día no quita puntos', () => {
  assert.equal(puntos(con(['2026-11-02', '2026-11-04'])), 20);
});

test('las compras restan y el saldo nunca queda negativo', () => {
  const d = con(semana1, { compras: [{ item: 'tema:oceano', costo: 50, fecha: '2026-11-04' }] });
  assert.equal(puntos(d), 10);
  // Desmarcar todo después de comprar: 0, nunca negativo.
  assert.equal(puntos({ ...d, marcas: { a: [] } }), 0);
});

test('comprar: no alcanza, ya es tuyo, gratis y el tema base', () => {
  const pobre = con(semana1);
  const r1 = comprar(pobre, itemTema('oceano'), '2026-11-04');
  assert.equal(r1.ok, false);
  assert.equal(r1.ok === false && r1.motivo, 'Te faltan 240 puntos');
  assert.equal(posee(pobre, itemTema('brasa')), true);
  const r2 = comprar(pobre, itemMascota('oso'), '2026-11-04', true);
  assert.ok(r2.ok);
  assert.equal(puntos(r2.datos), 60, 'la primera mascota es gratis');
  assert.equal(comprar(r2.datos, itemMascota('oso'), '2026-11-04').ok, false);
  assert.equal(comprar(pobre, 'tema:neon', '2026-11-04').ok, false);
});

test('comprar descuenta el precio y lo que no alcanza no se compra', () => {
  const muchas = Array.from({ length: 30 }, (_, i) => `2026-10-${String(i + 1).padStart(2, '0')}`);
  const d = { ...con(muchas), habitos: [{ ...habito, creado: '2026-10-01', metaSemanal: 7 }] };
  // 30 marcas = 300; semanas lun 5-dom 11, 12-18, 19-25 completas = 90; 30 días seguidos = hitos 7, 14 y 30 = 150.
  assert.equal(puntos(d), 540);
  const r = comprar(d, itemTema('oceano'), '2026-10-30');
  assert.ok(r.ok);
  assert.equal(puntos(r.datos), 240);
  assert.equal(comprar(r.datos, itemTema('lavanda'), '2026-10-30').ok, false, 'lavanda cuesta 450');
  assert.equal(comprar(r.datos, itemTema('bosque'), '2026-10-30').ok, false, 'bosque cuesta 300');
});

test('la confianza sube una vez por día y nunca baja', () => {
  const m0 = { activa: 'oso' as const, confianza: {}, ultimo: {} };
  const m1 = sumarConfianza(m0, '2026-11-02');
  assert.equal(m1.confianza.oso, 1);
  assert.equal(sumarConfianza(m1, '2026-11-02'), m1);
  assert.equal(sumarConfianza(m1, '2026-11-03').confianza.oso, 2);
  assert.equal(sumarConfianza({ ...m0, activa: null }, '2026-11-02').confianza.oso, undefined);
});

test('alternarDiaConPuntos da lo mismo que recalcular todo', () => {
  const muchas = Array.from({ length: 60 }, (_, i) => `2026-0${i < 30 ? 9 : 8}-${String((i % 30) + 1).padStart(2, '0')}`).sort();
  let d = { ...con(muchas), habitos: [{ ...habito, creado: '2026-08-01', metaSemanal: 4 }] };
  puntos(d);
  for (const dia of ['2026-09-03', '2026-09-03', '2026-08-15', '2026-09-30', '2026-10-01', '2026-08-15']) {
    const nuevas = alternarDiaConPuntos(d.marcas.a, dia);
    d = { ...d, marcas: { a: nuevas } };
    assert.equal(puntos(d), puntos({ ...d, marcas: { a: nuevas.slice() } }), dia);
  }
});
