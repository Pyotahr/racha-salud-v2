import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORES, RADIO } from '../constants/tema.ts';
import { useTema } from '../hooks/useTema.tsx';

/** Barra estática: `valor` entre 0 y 1. Sin animación (cuida la GPU). */
function BarraProgresoBase({ valor, color, etiqueta }: { valor: number; color?: string; etiqueta?: string }) {
  const p = useTema();
  const parte = Math.max(0, Math.min(1, valor));
  return (
    <View style={s.pista} accessibilityRole="progressbar" accessibilityLabel={etiqueta}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(parte * 100) }}>
      <View style={[s.relleno, { flex: parte, backgroundColor: color ?? p.acento }]} />
      <View style={{ flex: 1 - parte }} />
    </View>
  );
}

export const BarraProgreso = memo(BarraProgresoBase);

const s = StyleSheet.create({
  pista: { width: '100%', flexDirection: 'row', height: 6, borderRadius: RADIO.pildora, backgroundColor: COLORES.borde, overflow: 'hidden' },
  relleno: { borderRadius: RADIO.pildora },
});
