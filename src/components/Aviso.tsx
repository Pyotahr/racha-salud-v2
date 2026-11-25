import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Text } from './Texto.tsx';
import { COLORES, ESPACIO, TIPO, TOQUE_MIN } from '../constants/tema.ts';
import { BotonPrincipal } from './BotonPrincipal.tsx';
import { useTema } from '../hooks/useTema.tsx';

interface Props {
  titulo: string;
  texto?: string;
  accion?: string;
  onAccion?: () => void;
  cargando?: boolean;
  tono?: 'normal' | 'error';
}

/** Pantalla completa para los estados cargando, error y vacío. */
export function Aviso({ titulo, texto, accion, onAccion, cargando, tono = 'normal' }: Props) {
  const p = useTema();
  return (
    <View style={s.caja} accessibilityLiveRegion="polite">
      {cargando && <ActivityIndicator size="large" color={p.acento} />}
      <Text style={[s.titulo, tono === 'error' && { color: COLORES.error }]}>{titulo}</Text>
      {texto ? <Text style={s.texto}>{texto}</Text> : null}
      {accion && onAccion ? (
        <View style={s.boton}><BotonPrincipal texto={accion} onPress={onAccion} /></View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  caja: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: ESPACIO.xxxl, gap: ESPACIO.m, backgroundColor: COLORES.fondo },
  titulo: { ...TIPO.subtitulo, color: COLORES.texto, textAlign: 'center' },
  texto: { ...TIPO.cuerpo, color: COLORES.secundario, textAlign: 'center', maxWidth: 420 },
  boton: { marginTop: ESPACIO.s, minHeight: TOQUE_MIN, alignSelf: 'stretch', maxWidth: 360 },
});
