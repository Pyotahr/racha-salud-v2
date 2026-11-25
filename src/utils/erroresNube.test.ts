import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mensajeDeError, validarCredenciales } from './erroresNube.ts';

test('los errores de Firebase se traducen a un mensaje claro en español', () => {
  assert.equal(mensajeDeError({ code: 'auth/invalid-credential' }), 'El correo o la contraseña no coinciden.');
  assert.match(mensajeDeError({ code: 'unavailable' }), /Sin conexión/);
  assert.match(mensajeDeError(new Error('x')), /siguen en el teléfono/);
  assert.match(mensajeDeError(null), /siguen en el teléfono/);
});

test('validación previa sin red', () => {
  assert.match(validarCredenciales('ana', '123456') ?? '', /correo/);
  assert.match(validarCredenciales('ana@correo.cl', '123') ?? '', /6 caracteres/);
  assert.equal(validarCredenciales(' ana@correo.cl ', '123456'), null);
});
