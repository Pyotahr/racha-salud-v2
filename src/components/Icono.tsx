import { memo } from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type NombreIcono = 'hoy' | 'calendario' | 'tienda' | 'perfil' | 'visto' | 'equis';

/** Íconos de trazo (los de los bocetos de la F2). Siempre decorativos: ocultos para TalkBack. */
function IconoBase({ nombre, color, tam = 24 }: { nombre: NombreIcono; color: string; tam?: number }) {
  const trazo = { stroke: color, strokeWidth: nombre === 'visto' ? 2.8 : nombre === 'equis' ? 2.2 : 1.8, fill: 'none',
    strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={tam} height={tam} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {nombre === 'hoy' ? <><Circle cx={12} cy={12} r={8} {...trazo} /><Path d="M12 7v5l3 2" {...trazo} /></> : null}
      {nombre === 'calendario' ? <><Rect x={4} y={5} width={16} height={15} rx={3} {...trazo} /><Path d="M4 10h16M9 3v4M15 3v4" {...trazo} /></> : null}
      {nombre === 'tienda' ? <><Path d="M5 9h14l-1 11H6z" {...trazo} /><Path d="M9 9V7a3 3 0 0 1 6 0v2" {...trazo} /></> : null}
      {nombre === 'perfil' ? <><Circle cx={12} cy={9} r={4} {...trazo} /><Path d="M5 20c1-4 4-5 7-5s6 1 7 5" {...trazo} /></> : null}
      {nombre === 'visto' ? <Path d="M5 12.5l4.5 4.5L19 7.5" {...trazo} /> : null}
      {nombre === 'equis' ? <Path d="M7 7l10 10M17 7L7 17" {...trazo} /> : null}
    </Svg>
  );
}

export const Icono = memo(IconoBase);
