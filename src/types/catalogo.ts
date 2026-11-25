/**
 * Tipos del catálogo de evidencia. El catálogo es un módulo estático (src/data/catalogo.ts):
 * no se lee del disco ni de la red, y nunca se guarda en el teléfono.
 */

/** Condición de salud que la persona puede elegir en el onboarding. "general" es "ninguna de las anteriores". */
export type CondicionId =
  | 'general'
  | 'dm1'
  | 'dm2'
  | 'hipertension'
  | 'movilidad'
  | 'adultos-mayores'
  | 'obesidad'
  | 'epoc'
  | 'salud-mental';

export interface Condicion {
  id: CondicionId;
  nombre: string;
  descripcion: string;
}

/** Referencia bibliográfica en APA 7, copiada de docs/investigacion/bibliografia.md. */
export interface Referencia {
  id: string;
  apa: string;
  url: string;
  /** Los estudios son preprints sin revisión de pares; "OMS" es una guía oficial (solo en comoSeLogra). */
  servidor: 'medRxiv' | 'arXiv' | 'OMS';
}

/** Lo que dice un estudio sobre el hábito. Las cifras son "dato del estudio" y están en VERIFICAR.md. */
export interface Evidencia {
  refId: string;
  autorAnio: string;
  tipoEstudio: string;
  /** Tamaño de la muestra, si el estudio lo reporta. */
  muestra?: string;
  hallazgo: string;
}

/**
 * - "habito": se puede agregar a la rutina y marcar cada día.
 * - "conversar": depende de una indicación profesional (insulina, déficit calórico, proteína).
 *   No tiene meta numérica ni se puede agregar a la rutina.
 */
export type TipoRecomendacion = 'habito' | 'conversar';

export type Unidad = 'min' | 'pasos' | 'veces' | 'porciones' | 'mediciones' | 'comidas';

export interface HabitoRecomendado {
  id: string;
  tipo: TipoRecomendacion;
  condiciones: readonly CondicionId[];
  /** Nombre corto que se usa también al agregarlo a la rutina. */
  nombre: string;
  /** Meta diaria en palabras, tal como la reporta el estudio. */
  meta: string;
  unidad?: Unidad;
  /**
   * Meta semanal flexible sugerida (días de 7). Si el estudio fija una frecuencia, es esa;
   * si no, 5 de 7 por diseño (rachas flexibles, conclusión transversal 1). Ver `semanalDelEstudio`.
   */
  diasSemana: number;
  /** true si `diasSemana` sale del estudio; false si es la sugerencia de diseño de la app. */
  semanalDelEstudio: boolean;
  descripcion: string;
  /** Precaución que reporta la fuente. Siempre visible en la ficha. */
  precaucion: string;
  /** Nota de seguridad propia de la app (no viene del estudio), cuando el cambio puede chocar con un tratamiento. */
  notaSeguridad?: string;
  evidencia: readonly Evidencia[];
  /** "Cómo se logra este hábito": solo en tipo "habito". Los "conversar" no llevan pasos. */
  comoSeLogra?: ComoSeLogra;
}

/** Pasos sacados del protocolo de la intervención (o de una guía oficial), con su página. Ver VERIFICAR.md. */
export interface ComoSeLogra {
  /** De 3 a 5 pasos concretos y seguros. */
  pasos: readonly string[];
  /** Id de `referencias.ts` (paper o guía oficial). */
  refId: string;
  /** Otras fuentes citadas en `paginas` (ids de `referencias.ts`). */
  otrasRefIds?: readonly string[];
  /** Página(s) del PDF o de la guía, p. ej. "p. 5-6". */
  paginas: string;
}

/** Principio de diseño de la app respaldado por el cuaderno 10. */
export interface PrincipioDiseno {
  id: string;
  nombre: string;
  /** Cómo se aplica en Racha Salud. */
  aplicacion: string;
  evidencia: Evidencia;
  precaucion: string;
}
