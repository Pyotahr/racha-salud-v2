import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORES, ESPACIO, RADIO, TIPO } from '../constants/tema.ts';
import type { EstadoPodometro } from '../hooks/usePasos.tsx';
import { BotonPrincipal } from './BotonPrincipal.tsx';
import { Text } from './Texto.tsx';

interface Props {
  estado: EstadoPodometro | 'revisando';
  pedirPermiso: () => void;
}

/** Explica para qué sirve el permiso de pasos antes de pedirlo (Hoy y la ficha de un hábito de pasos). */
function TarjetaPasosBase({ estado, pedirPermiso }: Props) {
  if (estado === 'listo' || estado === 'revisando') return null;
  return (
    <View style={s.tarjeta} accessibilityLiveRegion="polite">
      <Text style={s.titulo}>Contar tus pasos</Text>
      {estado === 'sin-preguntar' ? (
        <>
          <Text style={s.texto}>Con tu permiso, el contador de pasos del teléfono suma tus pasos de cada día mientras la app está abierta. No usa el GPS ni corre en segundo plano.</Text>
          <BotonPrincipal texto="Permitir contar pasos" onPress={pedirPermiso} />
        </>
      ) : (
        <Text style={s.texto}>
          {estado === 'sin-permiso'
            ? 'Sin permiso para contar pasos. Puedes activarlo en los ajustes del teléfono o marcar el hábito a mano.'
            : 'Este teléfono no tiene contador de pasos. Marca el hábito a mano.'}
        </Text>
      )}
    </View>
  );
}

export const TarjetaPasos = memo(TarjetaPasosBase);

const s = StyleSheet.create({
  tarjeta: { backgroundColor: COLORES.tarjeta, borderRadius: RADIO.tarjeta, padding: ESPACIO.l, gap: ESPACIO.s,
    borderWidth: 1.5, borderColor: COLORES.bordeFuerte },
  titulo: { ...TIPO.cuerpoFuerte, color: COLORES.texto },
  texto: { ...TIPO.secundario, color: COLORES.secundario },
});
