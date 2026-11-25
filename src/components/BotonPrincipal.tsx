import { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Text } from './Texto.tsx';
import { ALTO_BOTON, BORDE, COLORES, RADIO, TIPO } from '../constants/tema.ts';

interface Props {
  texto: string;
  onPress: () => void;
  deshabilitado?: boolean;
  /** Botón secundario: contorno en vez de relleno. */
  secundario?: boolean;
}

/** Píldora de acción principal. Deshabilitada se ve gris y no responde al toque. */
function BotonPrincipalBase({ texto, onPress, deshabilitado, secundario }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!deshabilitado }}
      style={({ pressed }) => [
        s.boton,
        secundario && s.secundario,
        deshabilitado && s.off,
        pressed && { opacity: 0.8 },
      ]}>
      <Text style={[s.texto, secundario && { color: COLORES.texto }, deshabilitado && { color: COLORES.sobreBotonDeshabilitado }]}>
        {texto}
      </Text>
    </Pressable>
  );
}

export const BotonPrincipal = memo(BotonPrincipalBase);

const s = StyleSheet.create({
  boton: { minHeight: ALTO_BOTON, borderRadius: RADIO.pildora, backgroundColor: COLORES.botonPrincipal,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  secundario: { backgroundColor: 'transparent', borderWidth: BORDE.seleccion, borderColor: COLORES.bordeFuerte },
  off: { backgroundColor: COLORES.botonDeshabilitado, borderColor: COLORES.botonDeshabilitado },
  texto: { ...TIPO.boton, color: COLORES.sobreBotonPrincipal, textAlign: 'center' },
});
