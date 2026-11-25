import { StyleSheet, Text as TextoNativo, type TextProps } from 'react-native';
import { useLetra } from '../hooks/useLetra.tsx';
import { escalarFuente, TOPE_SISTEMA } from '../utils/letra.ts';

/**
 * Text de la app: aplica el tamaño de letra elegido (onboarding o Perfil) y topa la letra del sistema
 * en 1,5 para que la interfaz no se rompa. Todas las pantallas importan este Text, no el de react-native
 * (lo revisa accesibilidad.test.ts). Un tope propio más bajo (botones de un símbolo) se respeta.
 */
export function Text({ style, maxFontSizeMultiplier, ...resto }: TextProps) {
  const { factor } = useLetra();
  const escalado = factor === 1 ? null : escalarFuente(StyleSheet.flatten(style) ?? undefined, factor);
  return (
    <TextoNativo {...resto} maxFontSizeMultiplier={Math.min(maxFontSizeMultiplier ?? TOPE_SISTEMA, TOPE_SISTEMA)}
      style={escalado ? [style, escalado] : style} />
  );
}
