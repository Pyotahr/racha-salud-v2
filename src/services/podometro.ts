import { Pedometer } from 'expo-sensors';

/*
 * Podómetro del sistema (sensor de pasos de bajo consumo, no el acelerómetro crudo). Sección 5.7.
 * En Android no existe el historial (getStepCountAsync es solo de iOS): se cuentan los pasos
 * desde que se abre Hoy. Docs: docs.expo.dev/versions/v58.0.0/sdk/pedometer.
 */

export type EstadoPodometro = 'no-disponible' | 'sin-permiso' | 'sin-preguntar' | 'listo';

export async function estadoPodometro(): Promise<EstadoPodometro> {
  if (!(await Pedometer.isAvailableAsync())) return 'no-disponible';
  const p = await Pedometer.getPermissionsAsync();
  if (p.granted) return 'listo';
  return p.canAskAgain ? 'sin-preguntar' : 'sin-permiso';
}

/** Permiso de reconocimiento de actividad, pedido en contexto (al tocar "Contar mis pasos"). */
export async function pedirPermisoPodometro(): Promise<boolean> {
  return (await Pedometer.requestPermissionsAsync()).granted;
}

/** Empieza a contar. Devuelve la función que deja de escuchar (va en el return del efecto). */
export function contarPasos(cb: (pasos: number) => void): () => void {
  const sub = Pedometer.watchStepCount(r => cb(r.steps));
  return () => sub.remove();
}
