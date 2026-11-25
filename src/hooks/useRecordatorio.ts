import { useCallback, useEffect, useState } from 'react';
import {
  cancelarRecordatorio, pedirPermisoNotificaciones, permisoNotificaciones, programarRecordatorio, type EstadoPermiso,
} from '../services/notificaciones.ts';
import type { Habito } from '../types/habito.ts';
import { useHabitos } from './useHabitos.tsx';

/** Texto amable y sin culpa, uno solo por hábito (Ghose 2021: los avisos insistentes bajaron la adherencia). */
export const textoRecordatorio = (nombre: string) => `¿Te acomoda ahora «${nombre}»? Si hoy no se puede, mañana sigue.`;

/**
 * Recordatorio de un hábito. Las pantallas usan este hook; solo él toca `notificaciones.ts` (capas).
 * El permiso se pide la primera vez que se activa un recordatorio, después de explicar para qué sirve.
 */
export function useRecordatorio(habito: Habito) {
  const { cambiarHabito } = useHabitos();
  const [permiso, setPermiso] = useState<EstadoPermiso | 'revisando'>('revisando');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;
    permisoNotificaciones().then(
      e => { if (vigente) setPermiso(e); },
      () => { if (vigente) setPermiso('negado'); },
    );
    return () => { vigente = false; };
  }, []);

  const activar = useCallback(async (hora: string) => {
    setError(null);
    try {
      let ok = permiso === 'concedido';
      if (!ok) {
        ok = await pedirPermisoNotificaciones();
        setPermiso(ok ? 'concedido' : 'negado');
      }
      if (!ok) {
        setError('Sin permiso para avisos. Puedes activarlo en los ajustes del teléfono.');
        return;
      }
      await programarRecordatorio(habito.id, hora, textoRecordatorio(habito.nombre));
      cambiarHabito(habito.id, { recordatorio: hora });
    } catch {
      setError('No se pudo programar el recordatorio. Prueba de nuevo.');
    }
  }, [permiso, habito.id, habito.nombre, cambiarHabito]);

  const quitar = useCallback(async () => {
    setError(null);
    try {
      await cancelarRecordatorio(habito.id);
      cambiarHabito(habito.id, { recordatorio: undefined });
    } catch {
      setError('No se pudo quitar el recordatorio. Prueba de nuevo.');
    }
  }, [habito.id, cambiarHabito]);

  return { permiso, error, activar, quitar };
}
