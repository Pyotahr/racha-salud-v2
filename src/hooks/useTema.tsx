import { createContext, useContext, type ReactNode } from 'react';
import { COLORES, paletaDeTema, type Paleta } from '../constants/tema.ts';
import { useHabitos } from './useHabitos.tsx';

/**
 * Contexto aparte para el tema: su valor es la paleta, un objeto estable por tema (paletaDeTema).
 * Así, marcar un hábito no redibuja las filas y celdas memoizadas que solo leen el color de acento:
 * este contexto cambia solo cuando se elige otro tema.
 */
const Contexto = createContext<Paleta>(COLORES);

export function TemaProvider({ children }: { children: ReactNode }) {
  const { datos } = useHabitos();
  return <Contexto.Provider value={paletaDeTema(datos.tema)}>{children}</Contexto.Provider>;
}

export function useTema(): Paleta {
  return useContext(Contexto);
}
