/**
 * Pruebas de firestore.rules contra el emulador local (no toca el proyecto real ni pide iniciar sesión).
 * Se corre con: npm run test:reglas  (necesita Java 11+; firebase-tools descarga el emulador la primera vez).
 */
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { readFileSync } from 'node:fs';
import { after, before, beforeEach, test } from 'node:test';
import { deleteDoc, doc, getDoc, getDocs, collection, setDoc } from 'firebase/firestore';

let env: RulesTestEnvironment;

const valido = {
  version: 3,
  perfil: { nombre: 'Ana', condiciones: ['dm2'], metaSemanal: 5, consentimientoSalud: true, subirCondicion: true, creado: '2026-11-01' },
  habitos: [{ id: 'a', nombre: 'Agua', color: '#fff', creado: '2026-11-01', actualizado: 1 }],
  marcas: { a: ['2026-11-02'] },
  compras: [],
  mascota: { activa: 'oso', confianza: {}, ultimo: {} },
  tema: 'brasa',
  eliminados: {},
  actualizado: 1,
};

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-racha-salud',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
  });
});
beforeEach(() => env.clearFirestore());
after(() => env.cleanup());

const db = (uid?: string) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).firestore();

test('cada persona lee y escribe su propio documento', async () => {
  await assertSucceeds(setDoc(doc(db('ana'), 'usuarios/ana'), valido));
  await assertSucceeds(getDoc(doc(db('ana'), 'usuarios/ana')));
});

test('nadie lee ni escribe el documento de otra persona', async () => {
  await env.withSecurityRulesDisabled(c => setDoc(doc(c.firestore(), 'usuarios/ana'), valido));
  await assertFails(getDoc(doc(db('beto'), 'usuarios/ana')));
  await assertFails(setDoc(doc(db('beto'), 'usuarios/ana'), valido));
  await assertFails(deleteDoc(doc(db('beto'), 'usuarios/ana')));
});

test('sin sesión no se lee ni se escribe nada', async () => {
  await env.withSecurityRulesDisabled(c => setDoc(doc(c.firestore(), 'usuarios/ana'), valido));
  await assertFails(getDoc(doc(db(), 'usuarios/ana')));
  await assertFails(setDoc(doc(db(), 'usuarios/ana'), valido));
});

test('no se puede listar la colección (nada público)', async () => {
  await assertFails(getDocs(collection(db('ana'), 'usuarios')));
});

test('otras colecciones están cerradas', async () => {
  await assertFails(setDoc(doc(db('ana'), 'publico/x'), { a: 1 }));
  await assertFails(getDoc(doc(db('ana'), 'publico/x')));
});

test('forma del documento: claves extra, versión y tamaños', async () => {
  const ana = doc(db('ana'), 'usuarios/ana');
  await assertFails(setDoc(ana, { ...valido, peso: 80 }));
  await assertFails(setDoc(ana, { ...valido, version: 2 }));
  await assertFails(setDoc(ana, { ...valido, habitos: Array.from({ length: 101 }, (_, i) => ({ id: `h${i}` })) }));
  await assertFails(setDoc(ana, { ...valido, perfil: { ...valido.perfil, edad: 40 } }));
  await assertFails(setDoc(ana, { ...valido, perfil: { ...valido.perfil, nombre: 'x'.repeat(41) } }));
  await assertSucceeds(setDoc(ana, { ...valido, perfil: { ...valido.perfil, condiciones: [] } }));
});

test('la persona puede borrar su documento (borrar cuenta y datos)', async () => {
  await env.withSecurityRulesDisabled(c => setDoc(doc(c.firestore(), 'usuarios/ana'), valido));
  await assertSucceeds(deleteDoc(doc(db('ana'), 'usuarios/ana')));
});
