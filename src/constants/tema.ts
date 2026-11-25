import type { TextStyle } from 'react-native';

/**
 * Tokens de diseño de Racha Salud v2 (Fase 2, ver docs/estado/F2_diseno.md y docs/diseno/bocetos.html).
 *
 * Fondo negro real en todos los temas: en OLED los píxeles negros se apagan (batería y calor).
 * Un tema cambia solo el acento (y su relleno de selección); el resto de la paleta es fija.
 * El texto principal no es blanco puro (#F2F3F5) para evitar el halo sobre negro.
 * Contraste WCAG sobre la tarjeta (#17181B), medido en `tema.test.ts`:
 * texto 16:1, secundario 7,4:1, atenuado 5,6:1; acentos Brasa 10,1, Océano 8,1, Bosque 9,8, Lavanda 8,4.
 * Todo el texto cumple AA (≥ 4,5:1). La ✗ apagada es gráfica, no texto: 3,5:1 (WCAG 1.4.11 pide ≥ 3:1).
 * Fuente del sistema (Roboto en Android): no se carga ninguna fuente externa.
 */

export const COLORES_BASE = {
  /** Negro real: píxeles apagados en OLED. */
  fondo: '#000000',
  tarjeta: '#17181B',
  /** Tarjeta sobre tarjeta, hoja inferior, tarjeta flotante. */
  elevada: '#1F2125',
  borde: '#2A2C31',
  bordeFuerte: '#3A3D44',
  texto: '#F2F3F5',
  secundario: '#A3A7AF',
  atenuado: '#8C9099',
  /** Días y hábitos cumplidos (✓) y la racha. Fija en todos los temas. */
  brasa: '#FFB547',
  /** Texto o ícono sobre `brasa` (10,5:1). */
  sobreBrasa: '#1A1205',
  /** ✗ de un día pasado no cumplido: gris apagado, nunca rojo (decisión del usuario frente a Fang 2026). */
  faltaApagada: '#6B6F78',
  exito: '#5BD69A',
  error: '#FF7A8A',
  botonPrincipal: '#F2F3F5',
  sobreBotonPrincipal: '#111214',
  botonDeshabilitado: '#2A2C31',
  sobreBotonDeshabilitado: '#8C9099',
} as const;

export type TemaId = 'brasa' | 'oceano' | 'bosque' | 'lavanda';

export interface Tema {
  id: TemaId;
  nombre: string;
  /** Precio en puntos; 0 = gratis desde el inicio. */
  precio: number;
  /** Interacción: enlaces, selección, foco, anillo de progreso, pañuelo de la mascota. */
  acento: string;
  /** Relleno de una opción seleccionada (con borde `acento`); el texto encima es `texto`. */
  seleccion: string;
  /** Texto o ícono sobre un relleno `acento`. */
  sobreAcento: string;
}

/**
 * Precios: con 3 hábitos cumplidos 5 días a la semana se ganan unos 180 puntos semanales
 * (10 × 15 marcas + 30 por la meta). Un tema cuesta 2 a 3 semanas de constancia. Ver DECISIONES.
 */
export const TEMAS: Readonly<Record<TemaId, Tema>> = {
  brasa: { id: 'brasa', nombre: 'Brasa', precio: 0, acento: '#FFB547', seleccion: '#3A2A12', sobreAcento: '#1A1205' },
  oceano: { id: 'oceano', nombre: 'Océano', precio: 300, acento: '#7EB0FF', seleccion: '#16284A', sobreAcento: '#0B1424' },
  bosque: { id: 'bosque', nombre: 'Bosque', precio: 300, acento: '#5BD69A', seleccion: '#12301F', sobreAcento: '#06170E' },
  lavanda: { id: 'lavanda', nombre: 'Lavanda', precio: 450, acento: '#C4A1FF', seleccion: '#2A2045', sobreAcento: '#160F26' },
};

export const TEMA_POR_DEFECTO: TemaId = 'brasa';
export const ORDEN_TEMAS: readonly TemaId[] = ['brasa', 'oceano', 'bosque', 'lavanda'];

/** Paleta completa de un tema. Objeto estable por tema (se crea una vez): sirve como valor de contexto. */
const PALETAS = Object.fromEntries(
  ORDEN_TEMAS.map((id) => [id, { ...COLORES_BASE, acento: TEMAS[id].acento, seleccion: TEMAS[id].seleccion, sobreAcento: TEMAS[id].sobreAcento }]),
) as Record<TemaId, typeof COLORES_BASE & Pick<Tema, 'acento' | 'seleccion' | 'sobreAcento'>>;

export type Paleta = (typeof PALETAS)[TemaId];

export function paletaDeTema(id: TemaId): Paleta {
  return PALETAS[id] ?? PALETAS[TEMA_POR_DEFECTO];
}

/** Paleta del tema por defecto, para pantallas que aún no leen el tema elegido. */
export const COLORES = PALETAS[TEMA_POR_DEFECTO];

/** Degradado estático de la parte superior. Nunca animado. */
export const DEGRADADO = {
  colores: ['#1A1D22', '#000000'] as const,
  /** Alto relativo a la pantalla donde ya es negro. */
  hasta: 0.3,
};

/**
 * Escala tipográfica (sp). Base subida 1 sp tras la prueba en el teléfono (25-11-2026: "más legible para quien usa lentes").
 * La letra del sistema se respeta hasta 1,5 y se suma la escala elegida en la app (components/Texto.tsx, utils/letra.ts).
 * Con letra 2,0 los textos crecen al doble: ninguna fila fija su alto, todo envuelve (lección 4 de la v1).
 * Los números de racha y puntos usan cifras tabulares para que no salten al cambiar.
 */
export const TIPO = {
  titular: { fontSize: 32, lineHeight: 38, fontWeight: '700' },
  titulo: { fontSize: 26, lineHeight: 32, fontWeight: '700' },
  subtitulo: { fontSize: 20, lineHeight: 26, fontWeight: '600' },
  cuerpo: { fontSize: 18, lineHeight: 25, fontWeight: '400' },
  cuerpoFuerte: { fontSize: 18, lineHeight: 25, fontWeight: '600' },
  secundario: { fontSize: 16, lineHeight: 22, fontWeight: '400' },
  leyenda: { fontSize: 14, lineHeight: 19, fontWeight: '400' },
  boton: { fontSize: 17, lineHeight: 22, fontWeight: '600' },
  cifra: { fontSize: 44, lineHeight: 48, fontWeight: '700', fontVariant: ['tabular-nums'] },
} satisfies Record<string, TextStyle>;

/** Espaciado en una grilla de 4 dp. */
export const ESPACIO = { xs: 4, s: 8, m: 12, l: 16, xl: 20, xxl: 24, xxxl: 32, enorme: 40 } as const;

/** Margen lateral de la pantalla; el botón principal usa `margenBoton`. */
export const MARGEN = 16;
export const MARGEN_BOTON = 20;

/** La jerarquía se nota en el radio: más importante, más redondeado. */
export const RADIO = { chico: 8, medio: 12, tarjeta: 16, destacada: 20, pildora: 999 } as const;

export const BORDE = { fino: 1, seleccion: 1.5 } as const;

/** Área táctil mínima (48 dp en Android). Toda fila, celda y botón la cumple. */
export const TOQUE_MIN = 48;
/** Alto mínimo del botón principal y de las tarjetas de opción (crecen con la letra). */
export const ALTO_BOTON = 52;
export const ALTO_OPCION = 56;

/**
 * Grilla del calendario: 7 celdas de 48 dp sin `gap` (en la v1 el gap las dejó en 37 dp).
 * 7 × 48 = 336 dp: cabe en 360 dp con un margen de 12. El círculo del día (40 dp) va dentro de la celda.
 */
export const CALENDARIO = { celda: 48, circulo: 40, margen: 12 } as const;

/** Colores asignables a un hábito: todos claros, legibles sobre la tarjeta oscura (≥ 7:1). */
export const COLORES_HABITO = ['#7EB0FF', '#5BD69A', '#FFB547', '#FF7A8A', '#C4A1FF', '#4FD1C5'];
