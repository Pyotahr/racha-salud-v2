import AsyncStorage from '@react-native-async-storage/async-storage';
import { normalizarEscala, type EscalaLetra } from '../utils/letra.ts';

/*
 * Preferencias de este teléfono (no van a la nube): el tamaño de letra depende de la vista de quien
 * usa el teléfono, no de la cuenta. Clave aparte de los datos de hábitos.
 */
const CLAVE_LETRA = 'racha:letra';

export async function leerEscalaLetra(): Promise<EscalaLetra> {
  return normalizarEscala(await AsyncStorage.getItem(CLAVE_LETRA));
}

export async function guardarEscalaLetra(e: EscalaLetra): Promise<void> {
  await AsyncStorage.setItem(CLAVE_LETRA, e);
}

export async function borrarPreferencias(): Promise<void> {
  await AsyncStorage.removeItem(CLAVE_LETRA);
}
