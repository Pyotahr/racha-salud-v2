import { useCallback, useEffect, useState } from 'react';
import { pedirPermisoNotificaciones, permisoNotificaciones, type EstadoPermiso } from '../services/notificaciones.ts';
import type { Habito } from '../types/habito.ts';
import { useHabitos } from './useHabitos.tsx';

/**
 * Recordatorio de un hábito: pide el permiso (la primera vez, después de explicar para qué sirve) y guarda la hora.
 * La notificación la programa o cancela el reconciliador de useHabitos, el único que toca notificaciones.ts.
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
      const ok = permiso === 'concedido' || (await pedirPermisoNotificaciones());
      setPermiso(ok ? 'concedido' : 'negado');
      if (!ok) {
        setError('Sin permiso para avisos. Puedes activarlo en los ajustes del teléfono.');
        return;
      }
      cambiarHabito(habito.id, { recordatorio: hora });
    } catch {
      setError('No se pudo pedir el permiso de avisos. Prueba de nuevo.');
    }
  }, [permiso, habito.id, cambiarHabito]);

  const quitar = useCallback(() => cambiarHabito(habito.id, { recordatorio: undefined }), [habito.id, cambiarHabito]);

  return { permiso, error, activar, quitar };
}
