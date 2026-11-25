/**
 * Mascotas de Racha Salud: arte original (F2), dibujado como datos de formas SVG simples.
 * La misma fuente se dibuja en la app (react-native-svg, F3d) y en los bocetos (scripts/bocetos.ts).
 * Pocas formas, colores planos, 3 poses estáticas, sin animación en bucle.
 * La mascota nunca se enferma, no se pone triste ni se va: la confianza solo sube.
 */

export type MascotaId = 'pastor' | 'perrito' | 'oso';
export type Pose = 'tranquilo' | 'atento' | 'contento';

export type Forma =
  | { t: 'circle'; cx: number; cy: number; r: number; fill: string }
  | { t: 'ellipse'; cx: number; cy: number; rx: number; ry: number; fill: string }
  | { t: 'path'; d: string; fill?: string; stroke?: string; sw?: number }
  | { t: 'g'; transform: string; hijos: readonly Forma[] };

export interface Mascota {
  id: MascotaId;
  nombre: string;
  /** Precio en puntos. La primera se elige gratis en el onboarding (sin importar cuál). */
  precio: number;
  /** Descripción para TalkBack, sin la pose. */
  descripcion: string;
  /** Accesorio del nivel 5, con el color del tema. */
  accesorio: string;
}

/** Cajón de dibujo de todas las mascotas. */
export const VIEWBOX = '0 0 120 120';

export const MASCOTAS: Readonly<Record<MascotaId, Mascota>> = {
  pastor: { id: 'pastor', nombre: 'Pastor alemán', precio: 600, descripcion: 'Pastor alemán café y negro, de orejas paradas', accesorio: 'pañuelo' },
  perrito: { id: 'perrito', nombre: 'Perrito blanco', precio: 600, descripcion: 'Perrito pequeño blanco y peludo', accesorio: 'moño' },
  oso: { id: 'oso', nombre: 'Oso', precio: 600, descripcion: 'Oso café de cara redonda', accesorio: 'bufanda' },
};

export const ORDEN_MASCOTAS: readonly MascotaId[] = ['pastor', 'perrito', 'oso'];

export const NIVEL_MAX = 5;
/** Días cumplidos (con la mascota activa) que hacen falta para cada nivel, del 0 al 5. */
export const UMBRALES_CONFIANZA: readonly number[] = [0, 3, 7, 14, 21, 30];

/** Nivel de confianza 0..5 según los días cumplidos con la mascota activa. O(1): son 6 umbrales. */
export function nivelDeConfianza(diasCumplidos: number): number {
  let nivel = 0;
  for (let i = 1; i < UMBRALES_CONFIANZA.length; i++) if (diasCumplidos >= UMBRALES_CONFIANZA[i]) nivel = i;
  return nivel;
}

/** Días cumplidos que faltan para el siguiente nivel; null si ya está en el máximo. */
export function diasParaSiguiente(diasCumplidos: number): number | null {
  const siguiente = UMBRALES_CONFIANZA.find(u => u > diasCumplidos);
  return siguiente === undefined ? null : siguiente - diasCumplidos;
}

/** Nivel 0-1: tranquilo · 2-3: atento · 4-5: contento. El nivel 5 suma el accesorio. */
export function poseDeNivel(nivel: number): Pose {
  if (nivel >= 4) return 'contento';
  if (nivel >= 2) return 'atento';
  return 'tranquilo';
}

export const TEXTO_POSE: Readonly<Record<Pose, string>> = {
  tranquilo: 'tranquilo',
  atento: 'atento y curioso',
  contento: 'contento',
};

/** Etiqueta para TalkBack: la mascota es una imagen con nombre, nunca un botón mudo. */
export function etiquetaMascota(id: MascotaId, nivel: number): string {
  return `${MASCOTAS[id].descripcion}, ${TEXTO_POSE[poseDeNivel(nivel)]}. Confianza ${nivel} de ${NIVEL_MAX}.`;
}

// ── Dibujo ────────────────────────────────────────────────────────────────

const OSCURO = '#1A1412';
const LENGUA = '#E86A7A';
const SOMBRA = '#0D0E10';

const sombraPiso: Forma = { t: 'ellipse', cx: 60, cy: 112, rx: 34, ry: 4, fill: SOMBRA };

/** Ojos abiertos (con brillo) o cerrados de alegría, en x = 60 ± dx. */
function ojos(pose: Pose, y: number, dx: number, r = 3): Forma[] {
  if (pose === 'contento') {
    return [-dx, dx].map((o) => ({ t: 'path', d: `M${60 + o - 4} ${y + 1} Q${60 + o} ${y - 4} ${60 + o + 4} ${y + 1}`, stroke: OSCURO, sw: 2.4 }));
  }
  return [-dx, dx].flatMap((o): Forma[] => [
    { t: 'circle', cx: 60 + o, cy: y, r, fill: OSCURO },
    { t: 'circle', cx: 60 + o + 1, cy: y - 1, r: 1, fill: '#FFFFFF' },
  ]);
}

function boca(pose: Pose, y: number, ancho: number): Forma[] {
  const sonrisa: Forma = { t: 'path', d: `M${60 - ancho} ${y} Q60 ${y + 4} ${60 + ancho} ${y}`, stroke: OSCURO, sw: 2 };
  if (pose !== 'contento') return [sonrisa];
  return [{ t: 'path', d: `M57 ${y + 1} Q60 ${y + 9} 63 ${y + 1} Z`, fill: LENGUA }, sonrisa];
}

/** En "atento" la cabeza se inclina un poco: curiosidad, sin movimiento. */
const inclinar = (pose: Pose, hijos: Forma[]): Forma =>
  pose === 'atento' ? { t: 'g', transform: 'rotate(-9 60 50)', hijos } : { t: 'g', transform: 'translate(0 0)', hijos };

function pastor(pose: Pose, accesorio: string | null): Forma[] {
  const cafe = '#C98A4B';
  const claro = '#E8C79A';
  const manto = '#3A2C22';
  const cola: Forma = pose === 'tranquilo'
    ? { t: 'path', d: 'M80 96 Q106 96 102 110 Q94 104 78 104 Z', fill: manto }
    : { t: 'path', d: 'M82 90 Q110 80 104 56 Q100 76 78 84 Z', fill: manto };
  return [
    sombraPiso,
    cola,
    { t: 'ellipse', cx: 60, cy: 88, rx: 26, ry: 22, fill: manto },
    { t: 'ellipse', cx: 60, cy: 92, rx: 18, ry: 18, fill: cafe },
    { t: 'ellipse', cx: 60, cy: 95, rx: 10, ry: 12, fill: claro },
    { t: 'ellipse', cx: 48, cy: 108, rx: 8, ry: 5, fill: claro },
    { t: 'ellipse', cx: 72, cy: 108, rx: 8, ry: 5, fill: claro },
    ...(accesorio ? [{ t: 'path', d: 'M40 64 L80 64 L60 82 Z', fill: accesorio } as Forma] : []),
    inclinar(pose, [
      { t: 'path', d: 'M36 44 L40 12 L56 34 Z', fill: manto },
      { t: 'path', d: 'M41 37 L42 21 L50 33 Z', fill: cafe },
      { t: 'path', d: 'M84 44 L80 12 L64 34 Z', fill: manto },
      { t: 'path', d: 'M79 37 L78 21 L70 33 Z', fill: cafe },
      { t: 'ellipse', cx: 60, cy: 46, rx: 24, ry: 22, fill: cafe },
      { t: 'path', d: 'M37 42 Q60 16 83 42 Q72 35 60 39 Q48 35 37 42 Z', fill: manto },
      { t: 'ellipse', cx: 60, cy: 58, rx: 13, ry: 10, fill: claro },
      ...ojos(pose, 45, 10),
      { t: 'ellipse', cx: 60, cy: 53, rx: 5, ry: 3.5, fill: OSCURO },
      ...boca(pose, 60, 6),
    ]),
  ];
}

function perrito(pose: Pose, accesorio: string | null): Forma[] {
  const blanco = '#F3F0EA';
  const sombra = '#D6CFC4';
  const cola: Forma = pose === 'tranquilo'
    ? { t: 'circle', cx: 84, cy: 100, r: 7, fill: blanco }
    : { t: 'circle', cx: 88, cy: 80, r: 8, fill: blanco };
  return [
    sombraPiso,
    cola,
    { t: 'ellipse', cx: 60, cy: 92, rx: 22, ry: 18, fill: blanco },
    { t: 'ellipse', cx: 50, cy: 108, rx: 7, ry: 4.5, fill: sombra },
    { t: 'ellipse', cx: 70, cy: 108, rx: 7, ry: 4.5, fill: sombra },
    inclinar(pose, [
      { t: 'circle', cx: 60, cy: 54, r: 23, fill: blanco },
      { t: 'circle', cx: 47, cy: 36, r: 9, fill: blanco },
      { t: 'circle', cx: 60, cy: 31, r: 10, fill: blanco },
      { t: 'circle', cx: 73, cy: 36, r: 9, fill: blanco },
      { t: 'ellipse', cx: 37, cy: 58, rx: 8, ry: 15, fill: sombra },
      { t: 'ellipse', cx: 83, cy: 58, rx: 8, ry: 15, fill: sombra },
      ...ojos(pose, 53, 9, 3.2),
      { t: 'ellipse', cx: 60, cy: 62, rx: 4, ry: 3, fill: OSCURO },
      ...boca(pose, 66, 5),
      ...(accesorio
        ? ([
          { t: 'path', d: 'M60 24 L47 16 L47 32 Z', fill: accesorio },
          { t: 'path', d: 'M60 24 L73 16 L73 32 Z', fill: accesorio },
          { t: 'circle', cx: 60, cy: 24, r: 3.5, fill: accesorio },
        ] as Forma[])
        : []),
    ]),
  ];
}

function oso(pose: Pose, accesorio: string | null): Forma[] {
  const cafe = '#8B5E3C';
  const claro = '#D2A679';
  const oreja = '#B57E55';
  const brazo = (lado: -1 | 1, arriba: boolean): Forma => {
    const x = 60 + lado * 22;
    const e: Forma = { t: 'ellipse', cx: x, cy: 92, rx: 8, ry: 13, fill: cafe };
    return arriba ? { t: 'g', transform: `rotate(${-lado * 140} ${x} 82)`, hijos: [e] } : e;
  };
  return [
    sombraPiso,
    brazo(-1, pose === 'contento'),
    brazo(1, pose !== 'tranquilo'),
    { t: 'ellipse', cx: 60, cy: 90, rx: 24, ry: 21, fill: cafe },
    { t: 'ellipse', cx: 60, cy: 95, rx: 14, ry: 13, fill: claro },
    { t: 'ellipse', cx: 46, cy: 108, rx: 9, ry: 5, fill: cafe },
    { t: 'ellipse', cx: 74, cy: 108, rx: 9, ry: 5, fill: cafe },
    ...(accesorio
      ? ([
        { t: 'path', d: 'M38 66 Q60 76 82 66 L82 73 Q60 83 38 73 Z', fill: accesorio },
        { t: 'path', d: 'M68 74 L76 90 L66 88 Z', fill: accesorio },
      ] as Forma[])
      : []),
    { t: 'circle', cx: 40, cy: 30, r: 10, fill: cafe },
    { t: 'circle', cx: 40, cy: 30, r: 5, fill: oreja },
    { t: 'circle', cx: 80, cy: 30, r: 10, fill: cafe },
    { t: 'circle', cx: 80, cy: 30, r: 5, fill: oreja },
    { t: 'circle', cx: 60, cy: 48, r: 24, fill: cafe },
    { t: 'ellipse', cx: 60, cy: 58, rx: 11, ry: 8.5, fill: claro },
    ...ojos(pose, 45, 10),
    { t: 'ellipse', cx: 60, cy: 54, rx: 4.5, ry: 3, fill: OSCURO },
    ...boca(pose, 60, 4),
  ];
}

const DIBUJOS: Record<MascotaId, (p: Pose, a: string | null) => Forma[]> = { pastor, perrito, oso };

/** Formas de la mascota en su nivel. `colorAccesorio` es el acento del tema (se ve desde el nivel 5). */
export function dibujoMascota(id: MascotaId, nivel: number, colorAccesorio: string): Forma[] {
  return DIBUJOS[id](poseDeNivel(nivel), nivel >= NIVEL_MAX ? colorAccesorio : null);
}
