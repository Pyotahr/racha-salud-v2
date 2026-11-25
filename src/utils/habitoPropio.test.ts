import assert from 'node:assert/strict';
import { test } from 'node:test';
import { errorNombre, limpiarNombre, NOMBRE_MAX, rutaDeHabito } from './habitoPropio.ts';

test('el nombre se limpia y se corta en el máximo', () => {
  assert.equal(limpiarNombre('  Leer   10 minutos '), 'Leer 10 minutos');
  assert.equal(limpiarNombre('x'.repeat(60)).length, NOMBRE_MAX);
});

test('no se aceptan nombres vacíos ni repetidos (sin importar mayúsculas ni tildes)', () => {
  const habitos = [{ nombre: 'Caminar después de comer' }];
  assert.match(errorNombre('  ', habitos) ?? '', /al menos 2/);
  assert.match(errorNombre('caminar despues de comer', habitos) ?? '', /Ya tienes/);
  assert.equal(errorNombre('Leer 10 minutos', habitos), null);
});

test('la ficha de un hábito propio es otra ruta que la del catálogo', () => {
  assert.equal(rutaDeHabito({ id: 'a1', origen: 'mas-pasos' }), '/ficha/mas-pasos');
  assert.equal(rutaDeHabito({ id: 'a1' }), '/habito/a1');
});
