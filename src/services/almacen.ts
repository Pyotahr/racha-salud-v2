import AsyncStorage from '@react-native-async-storage/async-storage';
import type { DatosHabitos } from '../types/habito.ts';
import { DATOS_VACIOS, migrar } from '../utils/migracion.ts';

// La versión va en la clave: cambiar el formato no rompe lo guardado. Las claves viejas se leen una vez (migración).
const CLAVE = 'racha:datos:v3';
const CLAVES_VIEJAS = ['racha:datos:v2', 'racha:datos:v1'];

export { DATOS_VACIOS };

/** Lee los datos guardados (migrando v1 o v2 si hace falta). Lanza un error si existen pero están dañados. */
export async function cargarDatos(): Promise<DatosHabitos> {
  let texto = await AsyncStorage.getItem(CLAVE);
  for (const vieja of CLAVES_VIEJAS) {
    if (texto !== null) break;
    texto = await AsyncStorage.getItem(vieja);
  }
  if (texto === null) return DATOS_VACIOS;
  const datos = migrar(JSON.parse(texto));
  if (!datos) throw new Error('Los datos guardados tienen un formato desconocido');
  return datos;
}

let viejasBorradas = false;

export async function guardarDatos(datos: DatosHabitos): Promise<void> {
  await AsyncStorage.setItem(CLAVE, JSON.stringify(datos));
  // Ya está copiado a la v3: las copias viejas sobran. Se borran una vez por sesión, no en cada guardado.
  if (!viejasBorradas) {
    await AsyncStorage.multiRemove(CLAVES_VIEJAS);
    viejasBorradas = true;
  }
}

/** "Borrar todos mis datos" (Ley 21.719): quita todo lo que la app guardó, de cualquier versión. */
export async function borrarDatos(): Promise<void> {
  // racha:pasos: pasos por día de la 1.0.2-1.0.3 (podómetro ya quitado).
  await AsyncStorage.multiRemove([CLAVE, ...CLAVES_VIEJAS, 'racha:pasos']);
}
