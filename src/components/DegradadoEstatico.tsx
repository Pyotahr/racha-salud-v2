import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { DEGRADADO } from '../constants/tema.ts';

const BANDAS = [0.9, 0.7, 0.5, 0.35, 0.2, 0.1];

/**
 * Degradado estático del tope (azul tenue a negro) con bandas de opacidad decreciente:
 * evita sumar `expo-linear-gradient` (una dependencia más) y no anima nada.
 */
function DegradadoEstaticoBase() {
  return (
    <View style={s.caja} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no">
      {BANDAS.map(o => <View key={o} style={[s.banda, { opacity: o }]} />)}
    </View>
  );
}

export const DegradadoEstatico = memo(DegradadoEstaticoBase);

const s = StyleSheet.create({
  caja: { position: 'absolute', top: 0, left: 0, right: 0, height: 240, flexDirection: 'column' },
  banda: { flex: 1, backgroundColor: DEGRADADO.colores[0] },
});
