import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Perfil } from '../types/habito.ts';
import { normalizarPerfil } from './perfil.ts';

const p: Perfil = { nombre: '', condiciones: ['general', 'dm2'], metaSemanal: 5, consentimientoSalud: true, subirCondicion: true, creado: '2026-11-01' };

test('sin consentimiento no quedan condiciones sensibles ni se suben', () => {
  assert.deepEqual(normalizarPerfil({ ...p, consentimientoSalud: false }), { ...p, consentimientoSalud: false, condiciones: ['general'], subirCondicion: false });
  assert.equal(normalizarPerfil(p), p, 'con consentimiento no cambia');
});
