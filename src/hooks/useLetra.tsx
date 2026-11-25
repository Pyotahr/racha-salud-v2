import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { guardarEscalaLetra, leerEscalaLetra } from '../services/preferencias.ts';
import { factorDe, type EscalaLetra } from '../utils/letra.ts';

interface ContextoLetra {
  escala: EscalaLetra;
  factor: number;
  cambiarEscala: (e: EscalaLetra) => void;
}

const Contexto = createContext<ContextoLetra>({ escala: 'normal', factor: 1, cambiarEscala: () => undefined });

/**
 * Tamaño de letra de la app. No dibuja nada hasta leer la preferencia (unos ms) para que el texto
 * no cambie de tamaño al abrir. Si la lectura falla, sigue con "normal".
 */
export function LetraProvider({ children }: { children: ReactNode }) {
  const [escala, setEscala] = useState<EscalaLetra | null>(null);

  useEffect(() => {
    let vigente = true;
    leerEscalaLetra().then(
      e => { if (vigente) setEscala(e); },
      () => { if (vigente) setEscala('normal'); },
    );
    return () => { vigente = false; };
  }, []);

  const cambiarEscala = useCallback((e: EscalaLetra) => {
    setEscala(e);
    guardarEscalaLetra(e).catch(() => undefined); // si no se guarda, vale para esta sesión
  }, []);

  const valor = useMemo(() => ({ escala: escala ?? 'normal', factor: factorDe(escala ?? 'normal'), cambiarEscala }), [escala, cambiarEscala]);
  if (escala === null) return null;
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export const useLetra = () => useContext(Contexto);
