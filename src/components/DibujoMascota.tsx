import { memo, useMemo, type ReactElement } from 'react';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import { dibujoMascota, etiquetaMascota, VIEWBOX, type Forma, type MascotaId } from '../data/mascotas.ts';

/** Traduce los datos de formas (src/data/mascotas.ts, la misma fuente de los bocetos) a react-native-svg. */
function pintar(f: Forma, k: string): ReactElement {
  switch (f.t) {
    case 'circle': return <Circle key={k} cx={f.cx} cy={f.cy} r={f.r} fill={f.fill} />;
    case 'ellipse': return <Ellipse key={k} cx={f.cx} cy={f.cy} rx={f.rx} ry={f.ry} fill={f.fill} />;
    case 'path':
      return <Path key={k} d={f.d} fill={f.fill ?? 'none'} stroke={f.stroke} strokeWidth={f.stroke ? f.sw ?? 2 : undefined} strokeLinecap="round" />;
    case 'g': return <G key={k} transform={f.transform}>{f.hijos.map((h, i) => pintar(h, `${k}-${i}`))}</G>;
  }
}

interface Props {
  id: MascotaId;
  nivel: number;
  /** Acento del tema: color del accesorio del nivel 5. */
  acento: string;
  tam: number;
}

/**
 * Mascota estática (sin animación en bucle). Es una imagen con nombre para TalkBack.
 * memo + useMemo: las formas (≤ 40) se arman solo si cambia la mascota, el nivel o el tema.
 */
function DibujoMascotaBase({ id, nivel, acento, tam }: Props) {
  const formas = useMemo(() => dibujoMascota(id, nivel, acento).map((f, i) => pintar(f, String(i))), [id, nivel, acento]);
  return (
    <Svg width={tam} height={tam} viewBox={VIEWBOX} accessible accessibilityRole="image" accessibilityLabel={etiquetaMascota(id, nivel)}>
      {formas}
    </Svg>
  );
}

export const DibujoMascota = memo(DibujoMascotaBase);
