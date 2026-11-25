import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import * as nube from '../services/nube.ts';
import { cancelarTodos } from '../services/notificaciones.ts';
import { mensajeDeError, validarCredenciales } from '../utils/erroresNube.ts';
import { agregarMuestra, estadisticas, type Estadisticas } from '../utils/medicion.ts';
import { unirDatos } from '../utils/sincronizacion.ts';
import { useHabitos } from './useHabitos.tsx';

export type EstadoNube = 'sin-cuenta' | 'sincronizando' | 'al-dia' | 'pendiente' | 'error';

interface ContextoCuenta {
  sesion: nube.Sesion | null;
  /** true mientras Firebase todavía no dice si hay sesión guardada. */
  revisandoSesion: boolean;
  estadoNube: EstadoNube;
  mensajeNube: string | null;
  /** Devuelven null si salió bien, o el mensaje de error en español. */
  crearCuenta: (correo: string, clave: string) => Promise<string | null>;
  iniciarSesion: (correo: string, clave: string) => Promise<string | null>;
  recuperarClave: (correo: string) => Promise<string | null>;
  cerrarSesion: () => Promise<string | null>;
  /** Borra la nube (si hay cuenta), el teléfono y los recordatorios. Pide la contraseña si hay cuenta. */
  borrarCuentaYDatos: (clave?: string) => Promise<string | null>;
  sincronizarAhora: () => void;
  leerSincronizaciones: () => Estadisticas;
}

const Contexto = createContext<ContextoCuenta | null>(null);
/** A lo más una subida cada 60 s, y solo si hubo cambios (regla 2 de eficiencia). */
const INTERVALO_SUBIDA = 60_000;

/** Valida sin red y luego llama a Firebase. Funciones de módulo: referencias estables sin useCallback. */
async function conCredenciales(correo: string, clave: string, accion: typeof nube.crearCuenta): Promise<string | null> {
  const invalido = validarCredenciales(correo, clave);
  if (invalido) return invalido;
  try {
    await accion(correo, clave);
    return null;
  } catch (e) {
    return mensajeDeError(e);
  }
}
const crearCuenta = (c: string, k: string) => conCredenciales(c, k, nube.crearCuenta);
const iniciarSesion = (c: string, k: string) => conCredenciales(c, k, nube.iniciarSesion);
async function recuperarClave(correo: string): Promise<string | null> {
  try {
    await nube.recuperarClave(correo);
    return null;
  } catch (e) {
    return mensajeDeError(e);
  }
}

/**
 * Sincronización agrupada (sección 4.1). La red se usa solo:
 * 1. al abrir (o al iniciar sesión): baja el documento, lo une con lo local y sube el resultado;
 * 2. al pasar a segundo plano, si hubo cambios;
 * 3. a lo más cada 60 s, si hubo cambios.
 * Nunca en el camino del toque: el toque solo cambia el estado local.
 */
export function CuentaProvider({ children }: { children: ReactNode }) {
  const { estado, datos, reemplazar, borrarLocal } = useHabitos();
  const [sesion, setSesion] = useState<nube.Sesion | null>(null);
  const [revisandoSesion, setRevisando] = useState(true);
  const [estadoNube, setEstadoNube] = useState<EstadoNube>('sin-cuenta');
  const [mensajeNube, setMensaje] = useState<string | null>(null);

  const datosRef = useRef(datos);
  useEffect(() => { datosRef.current = datos; }, [datos]);
  /** Lo último que se subió: si `datos` es la misma referencia, no hay nada nuevo. */
  const subido = useRef<typeof datos | null>(null);
  const ocupado = useRef(false);
  /** Mientras se borra la cuenta no se sube nada (si no, podría recrearse el documento). */
  const borrando = useRef(false);
  const tiempos = useRef<number[]>([]);

  // Suscripción de Auth, con limpieza.
  useEffect(() => nube.escucharSesion(s => {
    setSesion(s);
    setRevisando(false);
    if (!s) setEstadoNube('sin-cuenta');
  }), []);

  const subir = useCallback(async (uid: string) => {
    const d = datosRef.current;
    if (ocupado.current || borrando.current || d === subido.current) return;
    ocupado.current = true;
    setEstadoNube('sincronizando');
    const t0 = performance.now();
    try {
      await nube.subirDatos(uid, d);
      subido.current = d;
      tiempos.current = agregarMuestra(tiempos.current, performance.now() - t0);
      setEstadoNube(datosRef.current === d ? 'al-dia' : 'pendiente');
      setMensaje(null);
    } catch (e) {
      setEstadoNube('error');
      setMensaje(mensajeDeError(e));
    } finally {
      ocupado.current = false;
    }
  }, []);

  /** Baja, une y sube. */
  const sincronizar = useCallback(async (uid: string) => {
    if (ocupado.current || borrando.current) return;
    ocupado.current = true;
    setEstadoNube('sincronizando');
    let ok = false;
    try {
      const remoto = await nube.bajarDatos(uid);
      const unido = remoto ? unirDatos(datosRef.current, remoto) : datosRef.current;
      datosRef.current = unido;
      reemplazar(unido);
      ok = true;
    } catch (e) {
      setEstadoNube('error');
      setMensaje(mensajeDeError(e));
    } finally {
      ocupado.current = false;
    }
    if (ok) await subir(uid);
  }, [reemplazar, subir]);

  const uid = sesion?.uid ?? null;
  const listo = estado === 'listo';

  // Al abrir o al iniciar sesión (con los datos del teléfono ya leídos).
  useEffect(() => {
    if (!uid || !listo) return;
    let vigente = true;
    // Se agenda tras el dibujo (no hay setState síncrono dentro del efecto).
    Promise.resolve().then(() => (vigente ? sincronizar(uid) : undefined)).catch(() => { if (vigente) setEstadoNube('error'); });
    return () => { vigente = false; };
  }, [uid, listo, sincronizar]);

  // Cada 60 s si hubo cambios, al pasar a segundo plano y al volver.
  useEffect(() => {
    if (!uid || !listo) return;
    const intervalo = setInterval(() => { subir(uid).catch(() => setEstadoNube('error')); }, INTERVALO_SUBIDA);
    const sub = AppState.addEventListener('change', e => {
      if (e === 'background') subir(uid).catch(() => setEstadoNube('error'));
      else if (e === 'active') sincronizar(uid).catch(() => setEstadoNube('error'));
    });
    return () => { clearInterval(intervalo); sub.remove(); };
  }, [uid, listo, subir, sincronizar]);

  // Marca "pendiente" sin tocar la red.
  useEffect(() => {
    if (uid && subido.current && datos !== subido.current && !ocupado.current) setEstadoNube('pendiente');
  }, [datos, uid]);

  const cerrarSesion = useCallback(async () => {
    try {
      if (uid) await subir(uid);
      await nube.cerrarSesion();
      subido.current = null;
      return null;
    } catch (e) {
      return mensajeDeError(e);
    }
  }, [uid, subir]);

  const borrarCuentaYDatos = useCallback(async (clave?: string) => {
    try {
      if (uid) {
        if (!clave) return 'Escribe tu contraseña para borrar la cuenta.';
        borrando.current = true;
        await nube.borrarCuenta(clave);
      }
      await cancelarTodos();
      await borrarLocal();
      subido.current = null;
      return null;
    } catch (e) {
      return mensajeDeError(e);
    } finally {
      borrando.current = false;
    }
  }, [uid, borrarLocal]);

  const sincronizarAhora = useCallback(() => {
    if (uid) sincronizar(uid).catch(() => setEstadoNube('error'));
  }, [uid, sincronizar]);

  const leerSincronizaciones = useCallback(() => estadisticas(tiempos.current), []);

  const valor = useMemo<ContextoCuenta>(() => ({
    sesion, revisandoSesion, estadoNube, mensajeNube, crearCuenta, iniciarSesion, recuperarClave, cerrarSesion,
    borrarCuentaYDatos, sincronizarAhora, leerSincronizaciones,
  }), [sesion, revisandoSesion, estadoNube, mensajeNube, cerrarSesion, borrarCuentaYDatos, sincronizarAhora, leerSincronizaciones]);

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useCuenta(): ContextoCuenta {
  const c = useContext(Contexto);
  if (!c) throw new Error('useCuenta debe usarse dentro de CuentaProvider');
  return c;
}
