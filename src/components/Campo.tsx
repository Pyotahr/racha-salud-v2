import { StyleSheet, TextInput, type TextInputProps } from 'react-native';
import { COLORES, ESPACIO, RADIO, TIPO } from '../constants/tema.ts';
import { useLetra } from '../hooks/useLetra.tsx';
import { escalarFuente, TOPE_SISTEMA } from '../utils/letra.ts';

/**
 * Campo de texto de la app: borde claro y grueso, 56 dp de alto y letra 18 sp (prueba en el teléfono:
 * "más legibles para personas que usan lentes"). Sigue el tamaño de letra elegido, como Text.
 */
export function Campo({ style, ...resto }: Omit<TextInputProps, 'maxFontSizeMultiplier'>) {
  const { factor } = useLetra();
  const escalado = escalarFuente(TIPO.cuerpo, factor);
  return (
    <TextInput placeholderTextColor={COLORES.atenuado} {...resto} maxFontSizeMultiplier={TOPE_SISTEMA}
      style={[s.campo, escalado, style]} />
  );
}

const s = StyleSheet.create({
  campo: { ...TIPO.cuerpo, color: COLORES.texto, backgroundColor: COLORES.tarjeta, borderRadius: RADIO.medio,
    borderWidth: 2, borderColor: COLORES.secundario, minHeight: 56, paddingHorizontal: ESPACIO.l },
});
