import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ALTO_OPCION, BORDE, COLORES, ESPACIO, RADIO, TIPO } from '../constants/tema.ts';
import { useTema } from '../hooks/useTema.tsx';

interface Props {
  /** Se pasa de vuelta a `onPress`, así el padre usa un solo manejador estable (useCallback). */
  id: string;
  texto: string;
  /** Texto gris a la derecha (p. ej. "Sugerido"). */
  etiqueta?: string;
  seleccionada: boolean;
  onPress: (id: string) => void;
  /** "checkbox" para selección múltiple, "radio" para única. */
  rol?: 'checkbox' | 'radio';
}

function TarjetaOpcionBase({ id, texto, etiqueta, seleccionada, onPress, rol = 'checkbox' }: Props) {
  const p = useTema();
  return (
    <Pressable
      onPress={() => onPress(id)}
      accessibilityRole={rol}
      accessibilityState={rol === 'radio' ? { selected: seleccionada } : { checked: seleccionada }}
      accessibilityLabel={etiqueta ? `${texto}, ${etiqueta}` : texto}
      style={({ pressed }) => [s.tarjeta, seleccionada && { backgroundColor: p.seleccion, borderColor: p.acento }, pressed && { opacity: 0.8 }]}>
      {/* Etiqueta bajo el título: en la misma fila, una etiqueta larga dejaba el título en 0 px
          y estiraba la tarjeta (encontrado con scripts/perfiles_emulador.py). */}
      <View style={s.cuerpo}>
        <Text style={s.texto}>{texto}</Text>
        {etiqueta ? <Text style={s.etiqueta}>{etiqueta}</Text> : null}
      </View>
      <View style={s.marca}>{seleccionada ? <Text style={[s.visto, { color: p.acento }]}>✓</Text> : null}</View>
    </Pressable>
  );
}

/** memo: al elegir una opción, las otras no se dibujan de nuevo. */
export const TarjetaOpcion = memo(TarjetaOpcionBase);

const s = StyleSheet.create({
  tarjeta: { minHeight: ALTO_OPCION, flexDirection: 'row', alignItems: 'center', gap: ESPACIO.m,
    backgroundColor: COLORES.tarjeta, borderRadius: RADIO.tarjeta, borderWidth: BORDE.seleccion,
    borderColor: COLORES.tarjeta, paddingVertical: ESPACIO.m, paddingHorizontal: ESPACIO.l },
  cuerpo: { flex: 1, gap: 2 },
  texto: { ...TIPO.cuerpo, color: COLORES.texto },
  etiqueta: { ...TIPO.secundario, color: COLORES.secundario },
  marca: { width: 24, alignItems: 'center' },
  visto: { ...TIPO.cuerpoFuerte },
});
