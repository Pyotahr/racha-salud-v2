import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { RECOMENDACION_POR_ID } from '../data/catalogo.ts';
import { borrarPasos, guardarPasos, leerPasos } from '../services/pasosDia.ts';
import { contarPasos, estadoPodometro, pedirPermisoPodometro, type EstadoPodometro } from '../services/podometro.ts';
import type { ClaveDia } from '../types/habito.ts';
import { sumarPasos, type RegistroPasos } from '../utils/pasosDia.ts';
import { useHabitos } from './useHabitos.tsx';

export type { EstadoPodometro };

interface ContextoPasos {
  estado: EstadoPodometro | 'revisando';
  /** true si hay al menos un hábito de pasos en la rutina (si no, el sensor no se toca). */
  hayPasos: boolean;
  registro: RegistroPasos;
  pasosDe: (dia: ClaveDia) => number;
  pedirPermiso: () => void;
}

const Contexto = createContext<ContextoPasos | null>(null);
const ESPERA_GUARDADO = 2000;

/**
 * Podómetro y pasos por día (pedido tras la prueba en el teléfono: ver los pasos de hoy y de cada día).
 * - Escucha el contador de pasos del sistema mientras la app está en primer plano (cualquier pantalla) y hay
 *   un hábito de pasos. En segundo plano no corre nada (regla 4): Android no da el historial del día con
 *   expo-sensors, así que cuenta solo lo caminado con la app abierta. Ver DECISIONES.
 * - watchStepCount entrega el total desde que empezó a escuchar: se suma la diferencia al día de hoy.
 * - El registro se guarda en el teléfono (agrupado cada 2 s y al pasar a segundo plano), no en la nube.
 */
export function PasosProvider({ children }: { children: ReactNode }) {
  const { estado: estadoDatos, datos, hoy } = useHabitos();
  const hayPasos = useMemo(
    () => datos.habitos.some(h => !!h.origen && RECOMENDACION_POR_ID.get(h.origen)?.unidad === 'pasos'),
    [datos.habitos],
  );
  const [estado, setEstado] = useState<EstadoPodometro | 'revisando'>('revisando');
  const [registro, setRegistro] = useState<RegistroPasos>({});
  const [primerPlano, setPrimerPlano] = useState(AppState.currentState === 'active');
  const ultimo = useRef(0);
  const hoyRef = useRef(hoy);
  useEffect(() => { hoyRef.current = hoy; }, [hoy]);
  const pendiente = useRef<RegistroPasos | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let vigente = true;
    leerPasos().then(r => { if (vigente) setRegistro(r); }, () => undefined);
    return () => { vigente = false; };
  }, []);

  // "Borrar mi cuenta y mis datos" deja el perfil en null: también se borran los pasos
  // (ajuste de estado durante el render, el patrón de React para reiniciar al cambiar una prop).
  const sinPerfil = estadoDatos === 'listo' && datos.perfil === null; // no mientras carga (también es null)
  const [sinPerfilAntes, setSinPerfilAntes] = useState(sinPerfil);
  if (sinPerfil !== sinPerfilAntes) {
    setSinPerfilAntes(sinPerfil);
    if (sinPerfil) setRegistro({});
  }
  useEffect(() => {
    if (sinPerfil) borrarPasos().catch(() => undefined);
  }, [sinPerfil]);

  const vaciar = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const r = pendiente.current;
    pendiente.current = null;
    if (r) guardarPasos(r).catch(() => undefined);
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener('change', e => {
      setPrimerPlano(e === 'active');
      if (e !== 'active') vaciar();
    });
    return () => { sub.remove(); vaciar(); };
  }, [vaciar]);

  useEffect(() => {
    if (!hayPasos) return;
    let vigente = true;
    estadoPodometro().then(e => { if (vigente) setEstado(e); }, () => { if (vigente) setEstado('no-disponible'); });
    return () => { vigente = false; };
  }, [hayPasos]);

  useEffect(() => {
    if (!hayPasos || !primerPlano || estado !== 'listo') return;
    ultimo.current = 0;
    const dejar = contarPasos(total => {
      const delta = total - ultimo.current;
      ultimo.current = total;
      setRegistro(r => {
        const n = sumarPasos(r, hoyRef.current, delta);
        if (n !== r) {
          pendiente.current = n;
          if (!timer.current) timer.current = setTimeout(vaciar, ESPERA_GUARDADO);
        }
        return n;
      });
    });
    return dejar;
  }, [hayPasos, primerPlano, estado, vaciar]);

  const pedirPermiso = useCallback(async () => {
    try {
      setEstado((await pedirPermisoPodometro()) ? 'listo' : 'sin-permiso');
    } catch {
      setEstado('no-disponible');
    }
  }, []);

  const pasosDe = useCallback((dia: ClaveDia) => registro[dia] ?? 0, [registro]);
  const valor = useMemo(() => ({ estado, hayPasos, registro, pasosDe, pedirPermiso }), [estado, hayPasos, registro, pasosDe, pedirPermiso]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function usePasos(): ContextoPasos {
  const c = useContext(Contexto);
  if (!c) throw new Error('usePasos debe usarse dentro de PasosProvider');
  return c;
}
