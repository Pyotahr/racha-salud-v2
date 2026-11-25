/// <reference types="node" />
// Integridad del catálogo de evidencia. Ejecutar con: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CATALOGO, CATALOGO_POR_CONDICION, CONDICIONES, META_CONVERSAR, PRINCIPIOS, RECOMENDACION_POR_ID,
} from './catalogo.ts';
import { REFERENCIAS, REFERENCIA_POR_ID } from './referencias.ts';
import { recomendar } from '../utils/recomendaciones.ts';

const evidencias = [...CATALOGO.flatMap(x => x.evidencia), ...PRINCIPIOS.map(p => p.evidencia)];

test('cada hábito tiene al menos una evidencia con hallazgo y tipo de estudio', () => {
  for (const x of CATALOGO) {
    assert.ok(x.evidencia.length >= 1, `${x.id} sin evidencia`);
    for (const e of x.evidencia) {
      assert.ok(e.hallazgo.trim() && e.tipoEstudio.trim() && e.autorAnio.trim(), `${x.id}: evidencia incompleta`);
    }
  }
});

test('cada refId existe en las referencias', () => {
  for (const e of evidencias) assert.ok(REFERENCIA_POR_ID.has(e.refId), `refId desconocido: ${e.refId}`);
});

test('no hay ids repetidos', () => {
  const unicos = (ids: string[]) => assert.equal(new Set(ids).size, ids.length);
  unicos(CATALOGO.map(x => x.id));
  unicos(REFERENCIAS.map(r => r.id));
  unicos(CONDICIONES.map(c => c.id));
  unicos(PRINCIPIOS.map(p => p.id));
  assert.equal(RECOMENDACION_POR_ID.size, CATALOGO.length);
});

test('toda condición recomienda entre 3 y 5 hábitos marcables propios o, con los generales, al menos 3', () => {
  // DM1 tiene solo 2 propios: lo demás de su cuaderno depende de la insulina y va como "conversar".
  for (const c of CONDICIONES) {
    const propios = (CATALOGO_POR_CONDICION.get(c.id) ?? []).filter(x => x.tipo === 'habito');
    const conGenerales = recomendar([c.id]).filter(x => x.tipo === 'habito');
    assert.ok(propios.length >= 2 && propios.length <= 5, `${c.id}: ${propios.length} hábitos propios`);
    assert.ok(conGenerales.length >= 3, `${c.id}: ${conGenerales.length} hábitos con los generales`);
  }
  for (const x of CATALOGO) {
    for (const c of x.condiciones) assert.ok(CONDICIONES.some(k => k.id === c), `${x.id}: condición ${c}`);
  }
});

test('seguridad: todo hábito muestra su precaución y lo clínico va sin meta numérica', () => {
  for (const x of CATALOGO) {
    assert.ok(x.precaucion.trim().length > 0, `${x.id} sin precaución`);
    if (x.tipo === 'conversar') {
      assert.equal(x.meta, META_CONVERSAR);
      assert.equal(x.diasSemana, 0);
    } else {
      assert.ok(x.diasSemana >= 1 && x.diasSemana <= 7, `${x.id}: diasSemana fuera de rango`);
    }
  }
  // Insulina, déficit calórico y proteína nunca son hábitos con meta.
  const clinico = /insulina|déficit|calor[ií]as|prote[ií]na/i;
  for (const x of CATALOGO.filter(k => k.tipo === 'habito')) {
    assert.ok(!clinico.test(x.meta), `${x.id}: meta clínica "${x.meta}"`);
  }
});

test('las referencias coinciden con docs/investigacion/bibliografia.md', () => {
  const bib = readFileSync(new URL('../../docs/investigacion/bibliografia.md', import.meta.url), 'utf8');
  for (const r of REFERENCIAS) {
    assert.ok(bib.includes(r.url), `${r.id}: URL no está en la bibliografía`);
    assert.ok(r.apa.endsWith(r.url) && r.url.startsWith('https://'), `${r.id}: APA o URL mal formados`);
  }
});

test('recomendar: suma general, no repite y devuelve la misma referencia', () => {
  const soloGeneral = recomendar([]);
  assert.deepEqual(soloGeneral.map(x => x.id), CATALOGO_POR_CONDICION.get('general')!.map(x => x.id));

  const mixto = recomendar(['salud-mental', 'dm2']);
  const ids = mixto.map(x => x.id);
  assert.equal(new Set(ids).size, ids.length, 'hay recomendaciones repetidas');
  assert.ok(ids.includes('tres-comidas') && ids.includes('sueno-regular') && ids.includes('movimiento-ratos-cortos'));
  // dm2 va antes que salud mental (orden del catálogo), sin importar el orden en que se eligieron
  assert.ok(ids.indexOf('tres-comidas') < ids.indexOf('aerobico-aire-libre'));
  assert.equal(recomendar(['dm2', 'salud-mental']), mixto, 'debería reutilizar el resultado');
  assert.ok(Object.isFrozen(mixto));
});

test('comoSeLogra: todo hábito tiene 3 a 5 pasos con fuente y página; los "conversar" no tienen', () => {
  let habitos = 0;
  for (const x of CATALOGO) {
    if (x.tipo === 'conversar') {
      assert.equal(x.comoSeLogra, undefined, `${x.id}: un "conversar" no lleva pasos`);
      continue;
    }
    habitos++;
    const c = x.comoSeLogra;
    assert.ok(c, `${x.id}: falta comoSeLogra`);
    assert.ok(c.pasos.length >= 3 && c.pasos.length <= 5, `${x.id}: ${c.pasos.length} pasos`);
    assert.ok(c.pasos.every(p => p.trim().length > 0), `${x.id}: paso vacío`);
    assert.ok(/p\. \d/.test(c.paginas), `${x.id}: falta la página`);
    for (const id of [c.refId, ...(c.otrasRefIds ?? [])]) {
      assert.ok(REFERENCIA_POR_ID.has(id), `${x.id}: referencia ${id} no existe`);
    }
  }
  assert.equal(habitos, 29);
});
