import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BORDE, COLORES, ESPACIO, RADIO, TOQUE_MIN } from '../constants/tema.ts';
import { useLetra } from '../hooks/useLetra.tsx';
import { useTema } from '../hooks/useTema.tsx';
import { ESCALAS_LETRA } from '../utils/letra.ts';
import { Text } from './Texto.tsx';

/** Elegir el tamaño de letra (al comenzar y en Perfil). La "Aa" de cada opción se ve del tamaño que deja. */
function SelectorLetraBase() {
  const { escala, factor, cambiarEscala } = useLetra();
  const p = useTema();
  return (
    <View style={s.fila} accessibilityRole="radiogroup" accessibilityLabel="Tamaño de letra">
      {ESCALAS_LETRA.map(e => {
        const elegida = e.id === escala;
        return (
          <Pressable key={e.id} onPress={() => cambiarEscala(e.id)} accessibilityRole="radio"
            accessibilityState={{ selected: elegida }} accessibilityLabel={`Letra ${e.nombre.toLowerCase()}`}
            style={({ pressed }) => [s.opcion, elegida && { backgroundColor: p.seleccion, borderColor: p.acento }, pressed && { opacity: 0.8 }]}>
            {/* La muestra se divide por la escala actual (Text la vuelve a multiplicar): cada "Aa" queda de su tamaño. */}
            <Text style={[s.muestra, { fontSize: (20 * e.factor) / factor, lineHeight: (26 * e.factor) / factor }]}
              maxFontSizeMultiplier={1.4}>Aa</Text>
            <Text style={s.nombre} maxFontSizeMultiplier={1.4}>{e.nombre}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export const SelectorLetra = memo(SelectorLetraBase);

const s = StyleSheet.create({
  fila: { flexDirection: 'row', gap: ESPACIO.s },
  opcion: { flex: 1, minHeight: TOQUE_MIN * 2, alignItems: 'center', justifyContent: 'center', gap: ESPACIO.xs,
    backgroundColor: COLORES.tarjeta, borderRadius: RADIO.tarjeta, borderWidth: BORDE.seleccion, borderColor: COLORES.bordeFuerte,
    paddingVertical: ESPACIO.s, paddingHorizontal: ESPACIO.xs },
  muestra: { color: COLORES.texto, fontWeight: '700' },
  nombre: { fontSize: 14, lineHeight: 19, color: COLORES.secundario, textAlign: 'center' },
});
