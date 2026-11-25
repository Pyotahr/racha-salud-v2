import { memo, useEffect, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { COLORES, TIPO } from '../constants/tema.ts';
import { PUNTOS_MARCA } from '../utils/puntos.ts';

/**
 * "+10" al marcar: un salto corto (180 ms) con native driver, una sola vez. Nada en bucle.
 * Se monta al marcar (key nueva), aparece arriba a la derecha de la fila sin cambiar su alto (QA, hallazgo 12)
 * y se desvanece a los 1,5 s. TalkBack lo anuncia una vez.
 */
function MasDiezBase() {
  const [avance] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const anim = Animated.sequence([
      Animated.timing(avance, { toValue: 1, duration: 180, useNativeDriver: true }),
      Animated.delay(1500),
      Animated.timing(avance, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [avance]);
  const translateY = avance.interpolate({ inputRange: [0, 1], outputRange: [6, 0] });
  return (
    <Animated.Text style={[s.texto, { opacity: avance, transform: [{ translateY }] }]} accessibilityLiveRegion="polite">
      +{PUNTOS_MARCA} puntos
    </Animated.Text>
  );
}

export const MasDiez = memo(MasDiezBase);

const s = StyleSheet.create({
  texto: { ...TIPO.leyenda, color: COLORES.brasa, fontWeight: '700', position: 'absolute', top: 6, right: 12 },
});
