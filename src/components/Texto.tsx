import { StyleSheet, Text as TextoNativo, type TextProps } from 'react-native';
import { useLetra } from '../hooks/useLetra.tsx';
import { escalarFuente, TOPE_SISTEMA } from '../utils/letra.ts';

/**
 * Text de la app: aplica el tamaño de letra elegido (onboarding o Perfil) y topa la letra del sistema
 * en 1,5 para que la interfaz no se rompa. Todas las pantallas importan este Text, no el de react-native
 * (lo revisa accesibilidad.test.ts). Un tope propio más bajo (botones de un símbolo) se respeta.
 */
export function Text({ style, maxFontSizeMultiplier, escalar = true, ...resto }: TextProps & { escalar?: boolean }) {
  const { factor: elegido } = useLetra();
  // escalar = false: textos de alto fijo (etiquetas de la barra de pestañas) no siguen la escala de la app.
  const factor = escalar ? elegido : 1;
  const escalado = factor === 1 ? null : escalarFuente(StyleSheet.flatten(style) ?? undefined, factor);
  return (
    <TextoNativo {...resto} maxFontSizeMultiplier={Math.min(maxFontSizeMultiplier ?? TOPE_SISTEMA, TOPE_SISTEMA)}
      style={escalado ? [style, escalado] : style} />
  );
}
