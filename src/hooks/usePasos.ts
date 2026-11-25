import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { contarPasos, estadoPodometro, pedirPermisoPodometro, type EstadoPodometro } from '../services/podometro.ts';

export type { EstadoPodometro };

/**
 * Permiso del podómetro, sin contar. Lo usa la ficha al agregar un hábito de pasos (el permiso se pide
 * cuando tiene sentido, no al abrir la app) y Hoy. `activo` = false no toca el sensor.
 */
export function usePermisoPasos(activo: boolean) {
  const [estado, setEstado] = useState<EstadoPodometro | 'revisando'>('revisando');

  useEffect(() => {
    if (!activo) return;
    let vigente = true;
    estadoPodometro().then(
      e => { if (vigente) setEstado(e); },
      () => { if (vigente) setEstado('no-disponible'); },
    );
    return () => { vigente = false; };
  }, [activo]);

  /** Se llama desde la tarjeta que explica para qué sirve el permiso (en contexto). */
  const pedirPermiso = useCallback(async () => {
    try {
      setEstado((await pedirPermisoPodometro()) ? 'listo' : 'sin-permiso');
    } catch {
      setEstado('no-disponible');
    }
  }, []);

  return { estado, pedirPermiso };
}

/**
 * Podómetro solo mientras la pantalla tiene el foco y la app está en primer plano (regla 3 de eficiencia).
 * Se suscribe al enfocar Hoy y se cancela en el `return` del efecto, al salir de la pantalla y al pasar a segundo plano.
 */
export function usePasos(activo: boolean) {
  const { estado, pedirPermiso } = usePermisoPasos(activo);
  const [pasos, setPasos] = useState(0);
  const [primerPlano, setPrimerPlano] = useState(AppState.currentState === 'active');

  useEffect(() => {
    const sub = AppState.addEventListener('change', e => setPrimerPlano(e === 'active'));
    return () => sub.remove();
  }, []);

  useFocusEffect(useCallback(() => {
    if (!activo || !primerPlano || estado !== 'listo') return;
    return contarPasos(setPasos);
  }, [activo, primerPlano, estado]));

  return { estado, pasos, pedirPermiso };
}
