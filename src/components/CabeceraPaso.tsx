import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Texto.tsx';
import { COLORES, ESPACIO, TIPO, TOQUE_MIN } from '../constants/tema.ts';
import { BarraProgreso } from './BarraProgreso.tsx';

interface Props {
  /** Fracción completada, de 0 a 1. */
  progreso: number;
  onAtras: () => void;
  /** "Paso 2 de 4": lo lee el lector de pantalla. */
  etiqueta: string;
}

/** Atrás circular de 48 pt y barra de progreso en la misma fila. */
function CabeceraPasoBase({ progreso, onAtras, etiqueta }: Props) {
  return (
    <View style={s.fila}>
      <Pressable onPress={onAtras} accessibilityRole="button" accessibilityLabel="Volver al paso anterior"
        style={({ pressed }) => [s.atras, pressed && { opacity: 0.7 }]}>
        <Text style={s.flecha}>‹</Text>
      </Pressable>
      <View style={s.barra} accessible accessibilityLabel={etiqueta}>
        <BarraProgreso valor={progreso} />
      </View>
    </View>
  );
}

export const CabeceraPaso = memo(CabeceraPasoBase);

const s = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', gap: ESPACIO.m },
  atras: { width: TOQUE_MIN, height: TOQUE_MIN, borderRadius: TOQUE_MIN / 2, backgroundColor: COLORES.tarjeta,
    alignItems: 'center', justifyContent: 'center' },
  flecha: { ...TIPO.titulo, color: COLORES.texto, marginTop: -4 },
  barra: { flex: 1, flexDirection: 'row' },
});
