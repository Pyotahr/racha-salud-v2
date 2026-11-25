import type { TextStyle } from 'react-native';

/**
 * Tokens de diseño de Racha Salud (Fase 2, ver docs/estado/F2_diseno.md).
 *
 * Tema oscuro con fondo negro real: en pantallas OLED los píxeles negros se apagan, lo que ahorra batería
 * y calor. El texto principal no es blanco puro (#F2F3F5) para evitar el halo sobre negro.
 * Contraste WCAG medido sobre la tarjeta (#17181B): texto 16:1, secundario 7,4:1, atenuado 5,6:1,
 * acento 8,1:1, brasa 10,1:1. Todo el texto cumple AA (≥ 4,5:1).
 * Fuente del sistema (San Francisco / Roboto): no se carga ninguna fuente externa.
 */

export const COLORES = {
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
  /** Interacción: enlaces, selección, foco, anillo de progreso. */
  acento: '#7EB0FF',
  /** Relleno de una opción seleccionada (con borde `acento`). */
  seleccion: '#16284A',
  /** Lo único cálido de la app: días cumplidos y la racha. */
  brasa: '#FFB547',
  /** Texto sobre `brasa` (10,5:1). */
  sobreBrasa: '#1A1205',
  exito: '#5BD69A',
  error: '#FF7A8A',
  botonPrincipal: '#F2F3F5',
  sobreBotonPrincipal: '#111214',
  botonDeshabilitado: '#2A2C31',
  sobreBotonDeshabilitado: '#8C9099',
} as const;

/** Degradado estático de la parte superior (expo-linear-gradient o una vista con opacidad). Nunca animado. */
export const DEGRADADO = {
  colores: ['#1A2433', '#000000'] as const,
  /** Alto relativo a la pantalla donde ya es negro. */
  hasta: 0.3,
};

/**
 * Escala tipográfica (pt). Se respeta el tamaño de letra del sistema: nunca allowFontScaling={false}.
 * Los números de racha y porcentajes usan cifras tabulares para que no salten al cambiar.
 */
export const TIPO = {
  titular: { fontSize: 32, lineHeight: 38, fontWeight: '700' },
  titulo: { fontSize: 26, lineHeight: 32, fontWeight: '700' },
  subtitulo: { fontSize: 20, lineHeight: 26, fontWeight: '600' },
  cuerpo: { fontSize: 17, lineHeight: 24, fontWeight: '400' },
  cuerpoFuerte: { fontSize: 17, lineHeight: 24, fontWeight: '600' },
  secundario: { fontSize: 15, lineHeight: 21, fontWeight: '400' },
  leyenda: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  boton: { fontSize: 17, lineHeight: 22, fontWeight: '600' },
  cifra: { fontSize: 44, lineHeight: 48, fontWeight: '700', fontVariant: ['tabular-nums'] },
} satisfies Record<string, TextStyle>;

/** Espaciado en una grilla de 4 pt. */
export const ESPACIO = { xs: 4, s: 8, m: 12, l: 16, xl: 20, xxl: 24, xxxl: 32, enorme: 40 } as const;

/** Margen lateral de la pantalla; el botón principal usa `margenBoton`. */
export const MARGEN = 16;
export const MARGEN_BOTON = 20;

/** La jerarquía se nota en el radio: más importante, más redondeado. */
export const RADIO = { chico: 8, medio: 12, tarjeta: 16, destacada: 20, pildora: 999 } as const;

export const BORDE = { fino: 1, seleccion: 1.5 } as const;

/** Área táctil mínima recomendada (44 pt en iOS, 48 dp en Android). */
export const TOQUE_MIN = 48;
/** Alto del botón principal y de las tarjetas de opción. */
export const ALTO_BOTON = 52;
export const ALTO_OPCION = 56;

/** Colores asignables a un hábito: todos claros, legibles sobre la tarjeta oscura (≥ 7:1). */
export const COLORES_HABITO = ['#7EB0FF', '#5BD69A', '#FFB547', '#FF7A8A', '#C4A1FF', '#4FD1C5'];
