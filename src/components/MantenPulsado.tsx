import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORES, ESPACIO, TIPO, TOQUE_MIN } from '../constants/tema.ts';
import { useTema } from '../hooks/useTema.tsx';

const DURACION = 1200;

interface Props {
  onCompletar: () => void;
}

/**
 * Compromiso amable: mantener pulsado 1,2 s. El relleno es una transición corta con native driver
 * (escala), no una animación continua. La alternativa de toque (para quien no puede mantener pulsado)
 * llega al mismo resultado.
 */
export function MantenPulsado({ onCompletar }: Props) {
  const p = useTema();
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
        accessibilityLabel="Mantén pulsado para empezar" accessibilityHint="Mantén el dedo apoyado un segundo"
        style={s.boton}>
        <Animated.View style={[s.relleno, { transform: [{ scale: avance }] }]} />
        <Text style={s.icono} accessibilityElementsHidden importantForAccessibility="no">◉</Text>
      </Pressable>
      <Text style={s.ayuda}>Mantén pulsado para empezar</Text>
      <Pressable onPress={onCompletar} accessibilityRole="button" style={s.alternativa}>
        <Text style={[s.enlace, { color: p.acento }]}>o toca aquí para continuar</Text>
      </Pressable>
    </View>
  );
}

const TAM = 96;
const s = StyleSheet.create({
  caja: { alignItems: 'center', gap: ESPACIO.m },
  boton: { width: TAM, height: TAM, borderRadius: TAM / 2, borderWidth: 2, borderColor: COLORES.brasa,
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  relleno: { position: 'absolute', width: TAM, height: TAM, borderRadius: TAM / 2, backgroundColor: COLORES.brasa, opacity: 0.35 },
  icono: { fontSize: 36, color: COLORES.brasa },
  ayuda: { ...TIPO.secundario, color: COLORES.secundario },
  alternativa: { minHeight: TOQUE_MIN, justifyContent: 'center', paddingHorizontal: ESPACIO.l },
  enlace: { ...TIPO.secundario, textDecorationLine: 'underline' },
});
