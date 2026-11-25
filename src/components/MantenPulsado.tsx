import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { COLORES, ESPACIO, TIPO } from '../constants/tema.ts';
import { Text } from './Texto.tsx';

const DURACION = 1200;

interface Props {
  onCompletar: () => void;
}

/** Huella estilizada (trazos, sin relleno). Decorativa: el botón lleva la etiqueta para TalkBack. */
function Huella({ color, tam }: { color: string; tam: number }) {
  const t = { stroke: color, strokeWidth: 2.2, fill: 'none', strokeLinecap: 'round' as const };
  return (
    <Svg width={tam} height={tam} viewBox="0 0 48 48" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path d="M10 17c3-6 8-9 14-9s11 3 14 9" {...t} />
      <Path d="M8 26c0-9 7-14 16-14s16 5 16 14c0 3-1 5-3 5" {...t} />
      <Path d="M13 34c-1-3-1-5-1-8 0-7 5-10 12-10s12 3 12 10" {...t} />
      <Path d="M17 38c-1-4-1-8-1-12 0-5 3-7 8-7s8 2 8 7c0 4 0 8-2 12" {...t} />
      <Path d="M21 41c-1-5-1-10-1-15 0-2 2-3 4-3s4 1 4 3c0 6 0 11-3 16" {...t} />
      <Path d="M24 27c0 6 0 11-2 15" {...t} />
    </Svg>
  );
}

/**
 * Firma del compromiso: mantener el dedo 1,2 s sobre la huella (pedido del usuario tras la prueba en el
 * teléfono: "firmar con la huella" muestra que la persona está convencida). No lee la huella real.
 * El relleno es una transición corta con native driver (escala), no una animación continua.
 * Con TalkBack, mantener pulsado no funciona: la acción "activar" (doble toque) firma igual.
 */
export function MantenPulsado({ onCompletar }: Props) {
  const [avance] = useState(() => new Animated.Value(0));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const limpiar = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);
  useEffect(() => limpiar, [limpiar]);

  const empezar = () => {
    limpiar();
    Animated.timing(avance, { toValue: 1, duration: DURACION, useNativeDriver: true }).start();
    timer.current = setTimeout(() => { timer.current = null; onCompletar(); }, DURACION);
  };
  const soltar = () => {
    if (!timer.current) return;
    limpiar();
    Animated.timing(avance, { toValue: 0, duration: 150, useNativeDriver: true }).start();
  };

  return (
    <View style={s.caja}>
      <Pressable onPressIn={empezar} onPressOut={soltar} accessibilityRole="button"
        accessibilityLabel="Firmar mi compromiso con la huella"
        accessibilityHint="Mantén el dedo apoyado un segundo"
        accessibilityActions={[{ name: 'activate', label: 'Firmar' }]}
        onAccessibilityAction={e => { if (e.nativeEvent.actionName === 'activate') onCompletar(); }}
        style={s.boton}>
        <Animated.View style={[s.relleno, { transform: [{ scale: avance }] }]} />
        <Huella color={COLORES.brasa} tam={72} />
      </Pressable>
      <Text style={s.ayuda}>Mantén el dedo sobre la huella para firmar</Text>
    </View>
  );
}

const TAM = 120;
const s = StyleSheet.create({
  caja: { alignItems: 'center', gap: ESPACIO.m },
  boton: { width: TAM, height: TAM, borderRadius: TAM / 2, borderWidth: 2, borderColor: COLORES.brasa,
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  relleno: { position: 'absolute', width: TAM, height: TAM, borderRadius: TAM / 2, backgroundColor: COLORES.brasa, opacity: 0.35 },
  ayuda: { ...TIPO.cuerpo, color: COLORES.secundario, textAlign: 'center' },
});
