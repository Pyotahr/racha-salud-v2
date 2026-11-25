import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { Platform } from 'react-native';
import {
  browserLocalPersistence, createUserWithEmailAndPassword, deleteUser, EmailAuthProvider, getReactNativePersistence, initializeAuth,
  onAuthStateChanged, reauthenticateWithCredential, sendPasswordResetEmail, signInWithEmailAndPassword, signOut,
  type Auth,
} from 'firebase/auth';
import { deleteDoc, doc, getDoc, initializeFirestore, setDoc, type Firestore } from 'firebase/firestore';
import type { DatosHabitos } from '../types/habito.ts';
import { migrar } from '../utils/migracion.ts';
import { datosParaNube } from '../utils/sincronizacion.ts';
import { FIREBASE_CONFIG } from './firebaseConfig.ts';

/*
 * Única puerta a Firebase (capas: las pantallas no importan nada de aquí directamente).
 * - Auth con correo y contraseña; la sesión persiste en AsyncStorage con getReactNativePersistence
 *   (la forma que indica el propio SDK 13.4 para React Native; tipos en src/types/firebase-rn.d.ts).
 * - Firestore: un documento por persona, `usuarios/{uid}`. Sin caché offline de Firestore
 *   (necesita IndexedDB, que React Native no tiene): la caché local es AsyncStorage (almacen.ts).
 * - Se inicializa a pedido: quien usa la app sin cuenta nunca abre la radio.
 */

let auth: Auth | null = null;
let db: Firestore | null = null;

function servicios(): { auth: Auth; db: Firestore } {
  if (!auth || !db) {
    const app = getApps().length ? getApp() : initializeApp(FIREBASE_CONFIG);
    // En la vista web (solo para revisar pantallas) Metro elige la versión de navegador, que no trae getReactNativePersistence.
    const persistence = Platform.OS === 'web' ? browserLocalPersistence : getReactNativePersistence(AsyncStorage);
    auth = initializeAuth(app, { persistence });
    // ignoreUndefinedProperties: los campos opcionales ausentes no hacen fallar la escritura.
    db = initializeFirestore(app, { ignoreUndefinedProperties: true });
  }
  return { auth, db };
}

export interface Sesion {
  uid: string;
  correo: string | null;
}

/** Avisa cada vez que cambia la sesión. Devuelve la función para dejar de escuchar (va en el return del efecto). */
export function escucharSesion(cb: (s: Sesion | null) => void): () => void {
  return onAuthStateChanged(servicios().auth, u => cb(u ? { uid: u.uid, correo: u.email } : null));
}

export async function crearCuenta(correo: string, clave: string): Promise<void> {
  await createUserWithEmailAndPassword(servicios().auth, correo.trim(), clave);
}

export async function iniciarSesion(correo: string, clave: string): Promise<void> {
  await signInWithEmailAndPassword(servicios().auth, correo.trim(), clave);
}

export async function recuperarClave(correo: string): Promise<void> {
  await sendPasswordResetEmail(servicios().auth, correo.trim());
}

export async function cerrarSesion(): Promise<void> {
  await signOut(servicios().auth);
}

const refUsuario = (uid: string) => doc(servicios().db, 'usuarios', uid);

/**
 * Baja el documento de la persona (una lectura). null si todavía no existe.
 * Si existe pero no se puede leer, lanza un error: subir encima borraría la historia de la cuenta.
 */
export async function bajarDatos(uid: string): Promise<DatosHabitos | null> {
  const snap = await getDoc(refUsuario(uid));
  if (!snap.exists()) return null;
  const datos = migrar(snap.data());
  if (!datos) throw Object.assign(new Error('Documento de la nube ilegible'), { code: 'documento-ilegible' });
  return datos;
}

/** Sube el documento completo (una escritura). La condición va solo si la persona lo permitió. */
export async function subirDatos(uid: string, datos: DatosHabitos): Promise<void> {
  await setDoc(refUsuario(uid), datosParaNube(datos));
}

/**
 * Borrar la cuenta y todos sus datos de la nube (Ley 21.719). Firebase exige un inicio de sesión
 * reciente para borrar el usuario: se reautentica con la contraseña, se borra el documento y luego el usuario.
 * Los datos del teléfono los borra almacen.ts (lo coordina el hook).
 */
export async function borrarCuenta(clave: string): Promise<void> {
  const { auth: a } = servicios();
  const u = a.currentUser;
  if (!u || !u.email) throw new Error('No hay una sesión abierta');
  await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, clave));
  await deleteDoc(refUsuario(u.uid));
  await deleteUser(u);
}
