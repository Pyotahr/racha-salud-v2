/// <reference types="node" />
// Ejecutar con: npm test   (Node 22.6 o superior ejecuta TypeScript directamente)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generarDemo } from './demo.ts';
import { claveDe, grillaMes, numeroDia, sumarDias } from './fechas.ts';
import {
  alternarDia, cumplimientoMes, cumplimientoMesOrdenado, normalizarMarcas, rachaActual, rachaActualOrdenada,
  diasEnSemana, rachaMaxima, rachaSemanal, resumir,
} from './rachas.ts';

// Las fechas se prueban en la zona horaria de Chile continental.
process.env.TZ = 'America/Santiago';

const set = (...d: string[]) => new Set(d);

test('sumarDias cruza meses, años y el 29 de febrero', () => {
  assert.equal(sumarDias('2026-11-30', 1), '2026-12-01');
  assert.equal(sumarDias('2026-12-31', 1), '2027-01-01');
  assert.equal(sumarDias('2028-02-28', 1), '2028-02-29');
  assert.equal(sumarDias('2028-03-01', -1), '2028-02-29');
});

test('sumarDias sobrevive a los cambios de hora de Chile', () => {
  // 6 de septiembre de 2026: la medianoche no existe (empieza el horario de verano)
  assert.equal(sumarDias('2026-09-05', 1), '2026-09-06');
  assert.equal(sumarDias('2026-09-06', 1), '2026-09-07');
  assert.equal(sumarDias('2026-09-07', -2), '2026-09-05');
  // 5 de abril de 2026: termina el horario de verano y una hora se repite
  assert.equal(sumarDias('2026-04-04', 1), '2026-04-05');
  assert.equal(sumarDias('2026-04-05', 1), '2026-04-06');
});

test('claveDe usa la hora local, no UTC', () => {
  // 23:30 del 24 en Chile ya es 25 en UTC
  assert.equal(claveDe(new Date(2026, 10, 24, 23, 30)), '2026-11-24');
});

test('rachaActual: vacía, viva desde ayer y cortada', () => {
  assert.equal(rachaActual(set(), '2026-11-24'), 0);
  assert.equal(rachaActual(set('2026-11-22', '2026-11-23', '2026-11-24'), '2026-11-24'), 3);
  // hoy sin marcar todavía: la racha de ayer sigue viva
  assert.equal(rachaActual(set('2026-11-22', '2026-11-23'), '2026-11-24'), 2);
  // ayer sin marcar: se cortó
  assert.equal(rachaActual(set('2026-11-21', '2026-11-22'), '2026-11-24'), 0);
});

test('rachaMaxima encuentra el tramo más largo y cruza fin de año', () => {
  assert.equal(rachaMaxima([]), 0);
  assert.equal(rachaMaxima(['2026-01-01']), 1);
  assert.equal(rachaMaxima(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-03']), 3);
  assert.equal(rachaMaxima(['2026-03-01', '2026-03-02', '2026-03-10', '2026-03-11', '2026-03-12', '2026-03-13']), 4);
  assert.equal(rachaMaxima(['2026-03-01', '2026-03-01', '2026-03-02']), 2); // ignora repetidos
  // mismo mes y día + 1, pero otro año u otro mes: no son seguidos
  assert.equal(rachaMaxima(['2025-03-04', '2026-03-05']), 1);
  assert.equal(rachaMaxima(['2026-03-04', '2026-05-05']), 1);
  // cambios de mes, de año y 29 de febrero
  assert.equal(rachaMaxima(['2028-02-28', '2028-02-29', '2028-03-01', '2028-03-02']), 4);
  assert.equal(rachaMaxima(['2027-02-28', '2027-03-01']), 2);
  assert.equal(rachaMaxima(['2026-04-30', '2026-05-01', '2026-06-01']), 2);
});

test('cumplimientoMes no cuenta días futuros ni anteriores al inicio', () => {
  const r = cumplimientoMes(set('2026-11-20', '2026-11-21'), '2026-11-20', 2026, 10, '2026-11-24');
  assert.deepEqual(r, { cumplidos: 2, dias: 5, porcentaje: 40 });
  const vacio = cumplimientoMes(set(), '2026-12-05', 2026, 10, '2026-11-24');
  assert.deepEqual(vacio, { cumplidos: 0, dias: 0, porcentaje: 0 });
});

test('resumir toma como inicio la marca más antigua si es anterior a la creación', () => {
  const r = resumir(['2026-11-01', '2026-11-02'], '2026-11-20', '2026-11-24', 2026, 10);
  assert.equal(r.diasMes, 24);
  assert.equal(r.cumplidosMes, 2);
  assert.equal(r.rachaMaxima, 2);
  assert.equal(r.rachaActual, 0);
});

test('alternarDia no modifica el arreglo original y mantiene el orden', () => {
  const orig = ['2026-11-01', '2026-11-03'];
  const con = alternarDia(orig, '2026-11-02');
  assert.deepEqual(con, ['2026-11-01', '2026-11-02', '2026-11-03']);
  assert.deepEqual(orig, ['2026-11-01', '2026-11-03']);
  assert.deepEqual(alternarDia(con, '2026-11-02'), orig);
});

test('numeroDia avanza de a 1 por día, también en los cambios de hora y años bisiestos', () => {
  assert.equal(numeroDia('1970-01-01'), 0);
  assert.equal(numeroDia('2000-03-01') - numeroDia('2000-02-28'), 2); // 2000 es bisiesto
  assert.equal(numeroDia('2100-03-01') - numeroDia('2100-02-28'), 1); // 2100 no lo es
  let dia = '2025-12-25';
  for (let i = 0; i < 1200; i++) {
    const siguiente = sumarDias(dia, 1);
    assert.equal(numeroDia(siguiente) - numeroDia(dia), 1, `${dia} → ${siguiente}`);
    dia = siguiente;
  }
});

test('las versiones rápidas dan lo mismo que las originales con 2 años de datos', () => {
  const hoyDemo = '2026-11-24';
  const demo = generarDemo(hoyDemo);
  for (const h of demo.habitos) {
    const marcas = demo.marcas[h.id];
    const s = new Set(marcas);
    for (const dia of [hoyDemo, '2026-11-01', '2026-06-15', '2025-12-01', '2025-01-10']) {
      assert.equal(rachaActualOrdenada(marcas, dia), rachaActual(s, dia), `${h.id} racha ${dia}`);
    }
    for (const [anio, mes0] of [[2026, 10], [2026, 1], [2025, 0], [2024, 10], [2026, 11]]) {
      assert.deepEqual(
        cumplimientoMesOrdenado(marcas, h.creado, anio, mes0, hoyDemo),
        cumplimientoMes(s, h.creado, anio, mes0, hoyDemo),
        `${h.id} mes ${anio}-${mes0 + 1}`,
      );
    }
  }
});

test('alternarDia inserta en su lugar en el borde y quita sin dejar huecos', () => {
  assert.deepEqual(alternarDia([], '2026-11-24'), ['2026-11-24']);
  assert.deepEqual(alternarDia(['2026-11-02'], '2026-11-01'), ['2026-11-01', '2026-11-02']);
  assert.deepEqual(alternarDia(['2026-11-01'], '2026-11-02'), ['2026-11-01', '2026-11-02']);
  assert.deepEqual(alternarDia(['2026-11-01', '2026-11-02'], '2026-11-01'), ['2026-11-02']);
});

test('la racha máxima incremental de alternarDia coincide siempre con el recálculo completo', () => {
  const hoyDemo = '2026-11-24';
  const demo = generarDemo(hoyDemo, 120);
  let marcas = demo.marcas['demo-0'];
  let semilla = 7;
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2000; i++) {
    resumir(marcas, demo.habitos[0].creado, hoyDemo, 2026, 10); // deja la máxima en caché
    marcas = alternarDia(marcas, sumarDias(hoyDemo, -Math.floor(azar() * 120)));
    const r = resumir(marcas, demo.habitos[0].creado, hoyDemo, 2026, 10);
    assert.equal(r.rachaMaxima, rachaMaxima(marcas), `toque ${i}`);
    assert.equal(r.rachaActual, rachaActual(new Set(marcas), hoyDemo), `toque ${i}`);
  }
});

test('normalizarMarcas ordena, quita repetidos y descarta claves inválidas', () => {
  const bien = ['2026-11-01', '2026-11-02'];
  assert.equal(normalizarMarcas(bien), bien, 'si ya está bien, devuelve el mismo arreglo');
  assert.deepEqual(
    normalizarMarcas(['2026-11-03', '2026-11-01', '2026-11-03', 42, 'ayer', null, '2026-11-02']),
    ['2026-11-01', '2026-11-02', '2026-11-03'],
  );
});

test('grillaMes parte en lunes y completa semanas', () => {
  const g = grillaMes(2026, 10); // noviembre 2026 empieza en domingo
  assert.equal(g.length % 7, 0);
  assert.equal(g.indexOf('2026-11-01'), 6);
  assert.equal(g.filter(Boolean).length, 30);
});

// 2026-11-24 es martes: su semana va del lunes 23 al domingo 29.
test('diasEnSemana cuenta solo lunes a hoy de la semana en curso', () => {
  assert.equal(diasEnSemana([], '2026-11-24'), 0);
  assert.equal(diasEnSemana(['2026-11-22', '2026-11-23', '2026-11-24'], '2026-11-24'), 2); // el domingo 22 es de la semana anterior
  assert.equal(diasEnSemana(['2026-11-23'], '2026-11-29'), 1); // domingo cuenta en su propia semana
  assert.equal(diasEnSemana(['2026-11-30'], '2026-11-29'), 0); // futuro no cuenta
});

test('rachaSemanal: una semana sin cumplir la meta corta; la semana en curso incompleta no', () => {
  const sem = (lunes: string, n: number) => Array.from({ length: n }, (_, i) => sumarDias(lunes, i));
  // Semanas del 9, 16 y 23 de noviembre, 5 días cada una (meta 5)
  const tres = [...sem('2026-11-09', 5), ...sem('2026-11-16', 5), ...sem('2026-11-23', 2)];
  assert.equal(rachaSemanal(tres, '2026-11-24', 5), 2); // la actual (2 de 5) no corta, pero tampoco suma
  assert.equal(rachaSemanal([...tres, ...sem('2026-11-25', 3)], '2026-11-27', 5), 3); // ya la cumplió
  const hueco = [...sem('2026-11-09', 2), ...sem('2026-11-16', 5)];
  assert.equal(rachaSemanal(hueco, '2026-11-24', 5), 1); // la del 9 no cumplió
  assert.equal(rachaSemanal([], '2026-11-24', 5), 0);
  assert.equal(rachaSemanal(tres, '2026-11-24', 0), 0);
});

test('la racha diaria no cambia por la meta semanal (resumir sigue igual)', () => {
  const m = ['2026-11-22', '2026-11-23', '2026-11-24'];
  const r = resumir(m, '2026-11-01', '2026-11-24', 2026, 10);
  assert.equal(r.rachaActual, 3);
  assert.equal(r.rachaMaxima, 3);
});
