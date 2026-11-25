import AsyncStorage from '@react-native-async-storage/async-storage';
import { normalizarRegistro, type RegistroPasos } from '../utils/pasosDia.ts';

/* Pasos por día: dato de este teléfono (el podómetro es del teléfono). No sube a la nube. */
const CLAVE = 'racha:pasos';

export async function leerPasos(): Promise<RegistroPasos> {
  const t = await AsyncStorage.getItem(CLAVE);
  return t ? normalizarRegistro(JSON.parse(t)) : {};
}

export async function guardarPasos(r: RegistroPasos): Promise<void> {
  await AsyncStorage.setItem(CLAVE, JSON.stringify(r));
}

export async function borrarPasos(): Promise<void> {
  await AsyncStorage.removeItem(CLAVE);
}
