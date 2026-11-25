import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contraste } from '../utils/contraste.ts';
import { COLORES_BASE, ORDEN_TEMAS, TEMAS, paletaDeTema } from './tema.ts';

const AA_TEXTO = 4.5;
const AA_GRAFICO = 3;

test('cada acento cumple AA sobre la tarjeta y el fondo', () => {
  for (const id of ORDEN_TEMAS) {
    const t = TEMAS[id];
    assert.ok(contraste(t.acento, COLORES_BASE.tarjeta) >= AA_TEXTO, `${id} sobre tarjeta`);
    assert.ok(contraste(t.acento, COLORES_BASE.fondo) >= AA_TEXTO, `${id} sobre fondo`);
    assert.ok(contraste(t.sobreAcento, t.acento) >= AA_TEXTO, `texto sobre ${id}`);
    assert.ok(contraste(COLORES_BASE.texto, t.seleccion) >= AA_TEXTO, `texto sobre la selección de ${id}`);
  }
});

test('texto, ✓ y ✗ apagada cumplen AA sobre la tarjeta', () => {
  const { tarjeta } = COLORES_BASE;
  for (const c of [COLORES_BASE.texto, COLORES_BASE.secundario, COLORES_BASE.atenuado, COLORES_BASE.brasa]) {
    assert.ok(contraste(c, tarjeta) >= AA_TEXTO, c);
  }
  assert.ok(contraste(COLORES_BASE.sobreBrasa, COLORES_BASE.brasa) >= AA_TEXTO);
  const falta = contraste(COLORES_BASE.faltaApagada, tarjeta);
  assert.ok(falta >= AA_GRAFICO, 'la ✗ se ve');
  assert.ok(falta < contraste(COLORES_BASE.brasa, tarjeta) / 2, 'la ✗ queda claramente más apagada que el ✓');
});

test('el fondo es negro real en todos los temas y solo Brasa es gratis', () => {
  for (const id of ORDEN_TEMAS) assert.equal(paletaDeTema(id).fondo, '#000000');
  assert.deepEqual(ORDEN_TEMAS.filter((id) => TEMAS[id].precio === 0), ['brasa']);
});
