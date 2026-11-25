import {
  AndroidImportance, cancelAllScheduledNotificationsAsync, cancelScheduledNotificationAsync, getPermissionsAsync,
  requestPermissionsAsync, scheduleNotificationAsync, SchedulableTriggerInputTypes, setNotificationChannelAsync,
  setNotificationHandler,
} from 'expo-notifications';
import { Platform } from 'react-native';

/*
 * Recordatorios locales (sección 5.6): notificaciones programadas por el sistema, sin servidor ni push.
 * Nada corre en segundo plano: Android las dispara solo. Disparo "bestEffort" (inexacto), así que no hace
 * falta el permiso de alarma exacta (Android 12+). Docs: docs.expo.dev/versions/v58.0.0/sdk/notifications.
 * Un recordatorio por hábito, con el id del hábito como identificador: reprogramar lo reemplaza y borrar lo cancela.
 */

const CANAL = 'recordatorios';

// Si llega con la app abierta, se muestra igual pero sin sonido.
setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true,
  }),
});

let canalListo: Promise<unknown> | null = null;

/** Android 13+ no muestra el aviso de permiso si no existe al menos un canal. */
function asegurarCanal(): Promise<unknown> {
  if (Platform.OS !== 'android') return Promise.resolve();
  canalListo ??= setNotificationChannelAsync(CANAL, {
    name: 'Recordatorios de hábitos',
    importance: AndroidImportance.DEFAULT,
  });
  return canalListo;
}

export type EstadoPermiso = 'concedido' | 'negado' | 'sin-preguntar';

export async function permisoNotificaciones(): Promise<EstadoPermiso> {
  const p = await getPermissionsAsync();
  if (p.granted) return 'concedido';
  return p.canAskAgain ? 'sin-preguntar' : 'negado';
}

/** Se llama solo desde la pantalla que explica para qué sirve (permiso en contexto). */
export async function pedirPermisoNotificaciones(): Promise<boolean> {
  await asegurarCanal();
  const p = await requestPermissionsAsync();
  return p.granted;
}

/** Programa (o reprograma) el recordatorio diario del hábito a la hora "HH:MM". */
export async function programarRecordatorio(idHabito: string, hora: string, texto: string): Promise<void> {
  await asegurarCanal();
  const [h, m] = hora.split(':').map(Number);
  await cancelarRecordatorio(idHabito);
  await scheduleNotificationAsync({
    identifier: idHabito,
    content: { title: 'Racha Salud', body: texto },
    trigger: { type: SchedulableTriggerInputTypes.DAILY, hour: h, minute: m, channelId: CANAL },
  });
}

export async function cancelarRecordatorio(idHabito: string): Promise<void> {
  await cancelScheduledNotificationAsync(idHabito);
}

/** Al borrar la cuenta o todos los datos. */
export async function cancelarTodos(): Promise<void> {
  await cancelAllScheduledNotificationsAsync();
}
