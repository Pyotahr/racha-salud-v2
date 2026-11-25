import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { COLORES_HABITO } from '../constants/tema.ts';
import { RECOMENDACION_POR_ID } from '../data/catalogo.ts';
import type { MascotaId } from '../data/mascotas.ts';
import { borrarDatos, cargarDatos, DATOS_VACIOS, guardarDatos } from '../services/almacen.ts';
import { cancelarRecordatorio, permisoNotificaciones, programarRecordatorio } from '../services/notificaciones.ts';
import { normalizarPerfil } from '../utils/perfil.ts';
import type { ClaveDia, DatosHabitos, Habito, Perfil } from '../types/habito.ts';
import { generarDemo } from '../utils/demo.ts';
import { textoRecordatorio } from '../utils/textos.ts';
import { claveDe, desdeClave } from '../utils/fechas.ts';
import { estaMarcado } from '../utils/listaDia.ts';
import { podarEliminados } from '../utils/sincronizacion.ts';
import { limpiarNombre } from '../utils/habitoPropio.ts';
import { agregarMuestra, estadisticas, type Estadisticas } from '../utils/medicion.ts';
import { alternarDiaConPuntos, puntos as calcularPuntos } from '../utils/puntos.ts';
import { resumir } from '../utils/rachas.ts';
import { comprar as comprarItem, itemMascota, posee, sumarConfianza, usar } from '../utils/tienda.ts';

type Estado = 'cargando' | 'error' | 'listo';

export interface ContextoHabitos {
  estado: Estado;
  error: string | null;
  datos: DatosHabitos;
  hoy: ClaveDia;
  /** Puntos derivados (useMemo): nunca se guardan. */
  puntos: number;
  /** Tiempo de lectura y conversión de los datos al abrir, en ms. */
  msCarga: number | null;
  agregar: (origen: string) => void;
  /** Hábito propio (sin estudio). El nombre ya viene validado (errorNombre). Devuelve su id. */
  crearPropio: (nombre: string, metaSemanal: number) => string;
  completarOnboarding: (perfil: Perfil, idsRecomendados: readonly string[], mascota: MascotaId) => void;
  cambiarPerfil: (cambios: Partial<Perfil>) => void;
  cambiarHabito: (id: string, cambios: Partial<Pick<Habito, 'metaSemanal' | 'recordatorio' | 'pasos' | 'nombre'>>) => void;
  eliminar: (id: string) => void;
  /** Devuelve true si el toque marcó el día (false si lo desmarcó). */
  alternar: (id: string, dia: ClaveDia) => boolean;
  /** Pone en uso un tema o mascota; si no es suyo, lo compra y lo pone en uso. null si salió bien, o el motivo. */
  obtener: (item: string) => string | null;
  leerToques: () => Estadisticas & { ultimo: number | null };
  cargarDemo: () => void;
  /** Borra los datos del teléfono (la nube la borra useCuenta). */
  borrarLocal: () => Promise<void>;
  /** Reemplaza los datos (al unir con la nube). */
  reemplazar: (d: DatosHabitos) => void;
  reintentar: () => void;
}

const Contexto = createContext<ContextoHabitos | null>(null);
const ESPERA_GUARDADO = 400;

/** Agrega un hábito con su lista de marcas vacía. */
const conHabito = (d: DatosHabitos, h: Habito): DatosHabitos => ({ ...d, habitos: [...d.habitos, h], marcas: { ...d.marcas, [h.id]: [] } });

const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/** Clave del día que se actualiza al volver a la app y al pasar la medianoche. */
function useHoy(): ClaveDia {
  const [dia, setDia] = useState(() => claveDe(new Date()));
  useEffect(() => {
    const revisar = () => setDia(claveDe(new Date()));
    const ahora = new Date();
    const medianoche = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1, 0, 0, 5);
    const timer = setTimeout(revisar, medianoche.getTime() - ahora.getTime());
    const sub = AppState.addEventListener('change', e => { if (e === 'active') revisar(); });
    return () => { clearTimeout(timer); sub.remove(); };
  }, [dia]);
  return dia;
}

export function HabitosProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>('cargando');
  const [error, setError] = useState<string | null>(null);
  const [datos, setDatos] = useState<DatosHabitos>(DATOS_VACIOS);
  const [msCarga, setMsCarga] = useState<number | null>(null);
  const [intento, setIntento] = useState(0);
  const hoy = useHoy();

  // Mientras no termine la restauración no se guarda nada: un estado vacío momentáneo nunca pisa lo guardado.
  const restaurado = useRef(false);
  const pendiente = useRef<DatosHabitos | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Restauración con el patrón `vigente`: si el proveedor se desmonta antes de que responda, se ignora.
  useEffect(() => {
    let vigente = true;
    const t0 = performance.now();
    cargarDatos().then(
      d => {
        if (!vigente) return;
        setMsCarga(performance.now() - t0);
        setDatos(d);
        restaurado.current = true;
        setEstado('listo');
      },
      (e: unknown) => {
        if (!vigente) return;
        setError(e instanceof Error ? e.message : 'No se pudieron leer los datos');
        setEstado('error');
      },
    );
    return () => { vigente = false; };
  }, [intento]);

  const reintentar = useCallback(() => {
    setEstado('cargando');
    setError(null);
    setIntento(n => n + 1);
  }, []);

  const vaciarPendiente = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const d = pendiente.current;
    pendiente.current = null;
    if (d) guardarDatos(d).catch(() => setError('No se pudo guardar el último cambio en el teléfono'));
  }, []);

  // Guardado local agrupado (400 ms) e inmediato al pasar a segundo plano.
  useEffect(() => {
    if (!restaurado.current) return;
    pendiente.current = datos;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(vaciarPendiente, ESPERA_GUARDADO);
  }, [datos, vaciarPendiente]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', e => {
      if (e === 'background' || e === 'inactive') vaciarPendiente();
    });
    return () => { sub.remove(); vaciarPendiente(); };
  }, [vaciarPendiente]);

  /** Cambios del perfil, el tema o la mascota: marcan la hora para que gane el más reciente al sincronizar. */
  const tocarDocumento = (d: DatosHabitos, cambios: Partial<DatosHabitos>): DatosHabitos =>
    ({ ...d, ...cambios, actualizado: Date.now() });

  const nuevoHabito = (d: DatosHabitos, origen: string, i: number): Habito | null => {
    const rec = RECOMENDACION_POR_ID.get(origen);
    if (!rec || rec.tipo !== 'habito' || d.habitos.some(h => h.origen === origen)) return null;
    return {
      id: nuevoId() + i, nombre: rec.nombre, creado: claveDe(new Date()), origen, actualizado: Date.now(),
      color: COLORES_HABITO[(d.habitos.length + i) % COLORES_HABITO.length],
      // La frecuencia del estudio (o la sugerencia de la app), como en la v1: p. ej. relajacion-guiada = 1.
      metaSemanal: rec.diasSemana,
    };
  };

  const agregar = useCallback((origen: string) => {
    setDatos(d => {
      const h = nuevoHabito(d, origen, 0);
      return h ? conHabito(d, h) : d;
    });
  }, []);

  const crearPropio = useCallback((nombre: string, metaSemanal: number) => {
    const id = nuevoId();
    setDatos(d => conHabito(d, {
      id, nombre: limpiarNombre(nombre), creado: claveDe(new Date()), actualizado: Date.now(), metaSemanal,
      color: COLORES_HABITO[d.habitos.length % COLORES_HABITO.length],
    }));
    return id;
  }, []);

  const completarOnboarding = useCallback((perfil: Perfil, ids: readonly string[], mascota: MascotaId) => {
    setDatos(d0 => {
      let d = d0;
      ids.forEach((id, i) => {
        const h = nuevoHabito(d, id, i);
        if (h) d = conHabito(d, h);
      });
      // La primera mascota es gratis (costo 0 en la compra).
      const r = comprarItem(d, itemMascota(mascota), claveDe(new Date()), true);
      if (r.ok) d = r.datos;
      return tocarDocumento(d, { perfil: normalizarPerfil(perfil), mascota: { ...d.mascota, activa: mascota } });
    });
  }, []);

  const cambiarPerfil = useCallback((cambios: Partial<Perfil>) => {
    setDatos(d => (d.perfil ? tocarDocumento(d, { perfil: normalizarPerfil({ ...d.perfil, ...cambios }) }) : d));
  }, []);

  const cambiarHabito = useCallback((id: string, cambios: Partial<Pick<Habito, 'metaSemanal' | 'recordatorio' | 'pasos' | 'nombre'>>) => {
    setDatos(d => ({
      ...d,
      // Un campo en undefined (p. ej. quitar el recordatorio) no se guarda: JSON y Firestore (ignoreUndefinedProperties) lo omiten.
      habitos: d.habitos.map(h => (h.id === id ? { ...h, ...cambios, actualizado: Date.now() } : h)),
    }));
  }, []);

  // El recordatorio del hábito lo cancela el reconciliador de más abajo (único dueño de las notificaciones).
  const eliminar = useCallback((id: string) => {
    setDatos(d => {
      const { [id]: _quitado, ...marcas } = d.marcas;
      return { ...d, habitos: d.habitos.filter(h => h.id !== id), marcas, eliminados: podarEliminados({ ...d.eliminados, [id]: Date.now() }) };
    });
  }, []);

  // Mediciones de los toques en una referencia (no en estado): medir no redibuja nada.
  const datosRef = useRef(datos);
  useEffect(() => { datosRef.current = datos; }, [datos]);
  const toques = useRef<number[]>([]);
  const leerToques = useCallback(() => ({ ...estadisticas(toques.current), ultimo: toques.current.at(-1) ?? null }), []);

  const alternar = useCallback((id: string, dia: ClaveDia) => {
    // Mide la lógica pura del toque: alternar el día, el resumen de cada hábito y los puntos.
    // El tiempo hasta que se ve lo limita el refresco (16,7 ms a 60 Hz) y se reporta aparte.
    // Las marcas nuevas se calculan una vez y se reutilizan en el estado; el resumen y los puntos medidos
    // dejan su resultado en las cachés (WeakMap por arreglo), así los useMemo de después solo lo leen.
    const d0 = datosRef.current;
    const t0 = performance.now();
    const previas = d0.marcas[id] ?? [];
    const nuevas = alternarDiaConPuntos(previas, dia);
    const f = desdeClave(hoy);
    for (const h of d0.habitos) resumir(h.id === id ? nuevas : d0.marcas[h.id] ?? [], h.creado, hoy, f.getFullYear(), f.getMonth());
    calcularPuntos({ ...d0, marcas: { ...d0.marcas, [id]: nuevas } });
    toques.current = agregarMuestra(toques.current, performance.now() - t0);
    const marca = !estaMarcado(previas, dia);
    setDatos(d => {
      const actuales = d.marcas[id] ?? [];
      return {
        ...d,
        marcas: { ...d.marcas, [id]: actuales === previas ? nuevas : alternarDiaConPuntos(actuales, dia) },
        // Cumplir hoy le suma un día de confianza a la mascota activa (una vez por día; nunca resta).
        mascota: marca && dia === hoy ? sumarConfianza(d.mascota, hoy) : d.mascota,
      };
    });
    datosRef.current = { ...d0, marcas: { ...d0.marcas, [id]: nuevas } };
    return marca;
  }, [hoy]);

  const obtener = useCallback((item: string): string | null => {
    const paso = (d: DatosHabitos) => {
      if (posee(d, item)) return { ok: true as const, datos: usar(d, item) };
      const r = comprarItem(d, item, claveDe(new Date()));
      return r.ok ? { ok: true as const, datos: usar(r.datos, item) } : r;
    };
    const r = paso(datosRef.current);
    if (!r.ok) return r.motivo;
    // La referencia se adelanta al dibujo: una segunda compra rápida ya ve este gasto y no informa un éxito falso.
    datosRef.current = r.datos;
    setDatos(d => {
      const r2 = paso(d);
      return r2.ok ? tocarDocumento(r2.datos, {}) : d;
    });
    return null;
  }, []);

  // Solo para medir (Perfil lo ofrece sin cuenta). Los hábitos reemplazados quedan con lápida para que no vuelvan.
  const cargarDemo = useCallback(() => setDatos(d => {
    const ahora = Date.now();
    const eliminados = { ...d.eliminados };
    for (const h of d.habitos) eliminados[h.id] = ahora;
    return { ...generarDemo(claveDe(new Date())), perfil: d.perfil, compras: d.compras, mascota: d.mascota, tema: d.tema,
      eliminados: podarEliminados(eliminados), actualizado: d.actualizado };
  }), []);

  const borrarLocal = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    pendiente.current = null;
    restaurado.current = false;
    await borrarDatos();
    setDatos(DATOS_VACIOS);
    restaurado.current = true;
  }, []);

  const reemplazar = useCallback((d: DatosHabitos) => setDatos(d), []);

  const puntos = useMemo(() => calcularPuntos(datos), [datos]);

  // Los recordatorios son del teléfono: al bajar hábitos de la nube (otro teléfono) o al borrar uno allá,
  // se reprograman o cancelan aquí. Solo corre cuando cambia la firma (id, hora y nombre), no en cada toque.
  // Este efecto es el único que programa o cancela (la ficha solo guarda la hora). Solo toca lo que cambió.
  const firma = useMemo(
    () => datos.habitos.filter(h => h.recordatorio).map(h => `${h.id}=${h.recordatorio}=${h.nombre}`).sort().join(';'),
    [datos.habitos],
  );
  const programados = useRef<ReadonlyMap<string, string>>(new Map());
  useEffect(() => {
    if (estado !== 'listo') return;
    let vigente = true;
    const deseados = new Map(datos.habitos.filter(h => h.recordatorio).map(h => [h.id, `${h.recordatorio}=${h.nombre}`]));
    const previos = programados.current;
    (async () => {
      await Promise.all([...previos.keys()].filter(id => !deseados.has(id)).map(cancelarRecordatorio));
      const cambiados = [...deseados].filter(([id, v]) => previos.get(id) !== v);
      const listos = new Map([...previos].filter(([id]) => deseados.has(id)));
      if (cambiados.length && (await permisoNotificaciones()) === 'concedido') {
        await Promise.all(cambiados.map(([id, v]) => {
          const [hora, ...nombre] = v.split('=');
          listos.set(id, v);
          return programarRecordatorio(id, hora, textoRecordatorio(nombre.join('=')));
        }));
      }
      if (vigente) programados.current = listos;
    })().catch(() => { if (vigente) setError('No se pudieron programar los recordatorios'); });
    return () => { vigente = false; };
    // `firma` resume lo que importa de datos.habitos: el efecto no corre en cada toque.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firma, estado]);

  const valor = useMemo<ContextoHabitos>(() => ({
    estado, error, datos, hoy, puntos, msCarga, agregar, crearPropio, completarOnboarding, cambiarPerfil, cambiarHabito, eliminar,
    alternar, obtener, leerToques, cargarDemo, borrarLocal, reemplazar, reintentar,
  }), [estado, error, datos, hoy, puntos, msCarga, agregar, crearPropio, completarOnboarding, cambiarPerfil, cambiarHabito, eliminar,
    alternar, obtener, leerToques, cargarDemo, borrarLocal, reemplazar, reintentar]);

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useHabitos(): ContextoHabitos {
  const c = useContext(Contexto);
  if (!c) throw new Error('useHabitos debe usarse dentro de HabitosProvider');
  return c;
}
