import type { CondicionId } from './catalogo.ts';

/** Día en hora local de Chile, con formato "AAAA-MM-DD". */
export type ClaveDia = string;

export interface Habito {
  id: string;
  nombre: string;
  color: string;
  creado: ClaveDia;
  /** Id de la recomendación del catálogo de la que viene, si viene de una. */
  origen?: string;
  /** Meta semanal flexible (días de 7). Si falta, se usa la del perfil. */
  metaSemanal?: number;
}

/** Lo único que se pide de la persona: condiciones (dato sensible, queda en el teléfono) y meta semanal. */
export interface Perfil {
  condiciones: CondicionId[];
  /** Días a la semana, de 3 a 7. */
  metaSemanal: number;
}

/** Lo único que se guarda. Rachas y porcentajes se derivan, nunca se guardan. */
export interface DatosHabitos {
  version: 2;
  /** null = todavía no hizo el onboarding. */
  perfil: Perfil | null;
  habitos: Habito[];
  /** Días cumplidos por hábito, ordenados y sin repetir. */
  marcas: Record<string, ClaveDia[]>;
}

export interface ResumenHabito {
  rachaActual: number;
  rachaMaxima: number;
  cumplidosMes: number;
  diasMes: number;
  porcentajeMes: number;
}
