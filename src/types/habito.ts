import type { CondicionId } from './catalogo.ts';
import type { TemaId } from '../constants/tema.ts';
import type { MascotaId } from '../data/mascotas.ts';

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
  /** Recordatorio local diario, "HH:MM". */
  recordatorio?: string;
  /** Meta de pasos del día. Sin uso desde la 1.0.4 (se quitó el podómetro); se conserva para leer datos viejos. */
  pasos?: number;
  /** Última edición (ms desde 1970). Al sincronizar gana la más reciente por hábito. */
  actualizado: number;
}

/**
 * Lo mínimo que se pide (minimización, Ley 21.719): apodo, condiciones, meta y el consentimiento.
 * Nada de peso, edad, sexo ni ubicación. El correo vive en Firebase Auth, no aquí.
 */
export interface Perfil {
  /** Nombre o apodo; puede quedar vacío. */
  nombre: string;
  condiciones: CondicionId[];
  /** Días a la semana, de 3 a 7. */
  metaSemanal: number;
  /** Aceptó que su condición (dato sensible) se use para elegir recomendaciones. */
  consentimientoSalud: boolean;
  /** false: la condición queda solo en el teléfono y no sube a la nube. */
  subirCondicion: boolean;
  creado: ClaveDia;
}

/** Compra en la tienda. `item` es "tema:<id>" o "mascota:<id>". Los puntos se derivan, no se guardan. */
export interface Compra {
  item: string;
  costo: number;
  fecha: ClaveDia;
}

export interface EstadoMascota {
  activa: MascotaId | null;
  /** Días cumplidos con cada mascota activa. Solo sube (la mascota nunca se va ni se entristece). */
  confianza: Partial<Record<MascotaId, number>>;
  /** Último día que ya sumó confianza a cada mascota: un día cuenta una sola vez. */
  ultimo: Partial<Record<MascotaId, ClaveDia>>;
}

/** Lo único que se guarda. Rachas, puntos y la lista del día se derivan, nunca se guardan. */
export interface DatosHabitos {
  version: 3;
  /** null = todavía no hizo el onboarding. */
  perfil: Perfil | null;
  habitos: Habito[];
  /** Días cumplidos por hábito, ordenados y sin repetir. */
  marcas: Record<string, ClaveDia[]>;
  compras: Compra[];
  mascota: EstadoMascota;
  tema: TemaId;
  /** Hábitos borrados (id → ms): evita que la unión con otro teléfono los reviva. */
  eliminados: Record<string, number>;
  /** Último cambio del perfil, la mascota o el tema (ms). Al sincronizar gana el más reciente. */
  actualizado: number;
}

export interface ResumenHabito {
  rachaActual: number;
  rachaMaxima: number;
  cumplidosMes: number;
  diasMes: number;
  porcentajeMes: number;
}
