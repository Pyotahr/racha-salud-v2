import { router } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Text } from './Texto.tsx';
import { COLORES, TIPO, TOQUE_MIN } from '../constants/tema.ts';

/** Volver a la pantalla anterior, o a Hoy si se llegó directo (por ejemplo desde un enlace). */
export const volver = () => (router.canGoBack() ? router.back() : router.navigate('/'));

/** Botón circular de 48 dp para volver. */
function BotonAtrasBase({ onPress = volver, etiqueta = 'Volver' }: { onPress?: () => void; etiqueta?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={etiqueta}
      style={({ pressed }) => [s.atras, pressed && { opacity: 0.7 }]}>
      <Text style={s.flecha} maxFontSizeMultiplier={1.4}>‹</Text>
    </Pressable>
  );
}

export const BotonAtras = memo(BotonAtrasBase);

const s = StyleSheet.create({
  atras: { width: TOQUE_MIN, height: TOQUE_MIN, borderRadius: TOQUE_MIN / 2, backgroundColor: COLORES.tarjeta,
    alignItems: 'center', justifyContent: 'center' },
  flecha: { ...TIPO.titulo, color: COLORES.texto, marginTop: -4 },
});
