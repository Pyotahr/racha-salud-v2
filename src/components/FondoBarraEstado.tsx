import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORES } from '../constants/tema.ts';

/**
 * Franja negra bajo la barra de estado (Android dibuja la app de borde a borde): al desplazar, el texto
 * ya no pasa por debajo de la hora y los íconos (QA en el teléfono, hallazgo 3). No recibe toques.
 */
export function FondoBarraEstado() {
  const { top } = useSafeAreaInsets();
  return <View pointerEvents="none" style={[s.franja, { height: top }]} />;
}

const s = StyleSheet.create({ franja: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: COLORES.fondo } });
