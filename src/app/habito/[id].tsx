import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Aviso } from '../../components/Aviso.tsx';
import { BotonAtras, volver } from '../../components/BotonAtras.tsx';
import { BotonPrincipal } from '../../components/BotonPrincipal.tsx';
import { EstadisticasHabito } from '../../components/EstadisticasHabito.tsx';
import { Recordatorio } from '../../components/Recordatorio.tsx';
import { Text } from '../../components/Texto.tsx';
import { COLORES, ESPACIO, MARGEN, RADIO, TIPO, TOQUE_MIN } from '../../constants/tema.ts';
import { AVISO_MEDICO } from '../../data/catalogo.ts';
import { useHabitos } from '../../hooks/useHabitos.tsx';
import { useTema } from '../../hooks/useTema.tsx';
import { metaDe } from '../../utils/puntos.ts';

/** Ficha de un hábito propio: racha, recordatorio y quitarlo. Sin los apartados del estudio (no tiene). */
export default function HabitoPropioScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { datos, hoy, eliminar } = useHabitos();
  const p = useTema();
  const insets = useSafeAreaInsets();
  const [quitando, setQuitando] = useState(false);
  const habito = datos.habitos.find(h => h.id === id);

  if (!habito) return <Aviso titulo="No encontramos ese hábito" accion="Volver" onAccion={volver} />;
  const meta = habito.metaSemanal ?? datos.perfil?.metaSemanal;

  return (
    <View style={s.pantalla}>
      <ScrollView contentContainerStyle={[s.contenido, { paddingTop: insets.top + ESPACIO.s, paddingBottom: insets.bottom + ESPACIO.l }]}>
        <BotonAtras />
        <Text style={s.chip}>Hábito propio</Text>
        <Text style={s.titulo} accessibilityRole="header">{habito.nombre}</Text>
        {meta ? <Text style={s.secundario}>Meta: {meta} de 7 días</Text> : null}
        <View style={s.tarjeta}>
          <Text style={[s.etiqueta, { color: p.acento }]} accessibilityRole="header">Tu avance</Text>
          <EstadisticasHabito marcas={datos.marcas[habito.id] ?? []} creado={habito.creado} hoy={hoy} meta={metaDe(habito, datos)} />
        </View>
        <View style={s.tarjeta}>
          <Text style={[s.etiqueta, { color: p.acento }]}>Recordatorio</Text>
          <Recordatorio habito={habito} />
        </View>
        <Text style={s.leyenda}>Lo creaste tú: no tiene un estudio detrás. {AVISO_MEDICO}</Text>
        {!quitando ? (
          <Pressable onPress={() => setQuitando(true)} accessibilityRole="button" style={s.enlace}>
            <Text style={[s.textoEnlace, { color: COLORES.secundario }]}>Quitar de mi rutina</Text>
          </Pressable>
        ) : (
          <View style={s.tarjeta} accessibilityLiveRegion="polite">
            <Text style={s.cuerpo}>Se borran los días que marcaste en este hábito y los puntos que te dieron. No se puede deshacer.</Text>
            <BotonPrincipal texto="Sí, quitarlo" onPress={() => { eliminar(habito.id); volver(); }} />
            <BotonPrincipal texto="Cancelar" secundario onPress={() => setQuitando(false)} />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: COLORES.fondo },
  contenido: { padding: MARGEN, gap: ESPACIO.m, maxWidth: 720, width: '100%', alignSelf: 'center' },
  chip: { ...TIPO.leyenda, color: COLORES.secundario },
  titulo: { ...TIPO.titulo, color: COLORES.texto },
  cuerpo: { ...TIPO.cuerpo, color: COLORES.texto },
  secundario: { ...TIPO.secundario, color: COLORES.secundario },
  leyenda: { ...TIPO.leyenda, color: COLORES.atenuado },
  tarjeta: { backgroundColor: COLORES.tarjeta, borderRadius: RADIO.tarjeta, padding: ESPACIO.l, gap: ESPACIO.s },
  etiqueta: { ...TIPO.cuerpoFuerte },
  enlace: { minHeight: TOQUE_MIN, justifyContent: 'center' },
  textoEnlace: { ...TIPO.cuerpoFuerte, textDecorationLine: 'underline' },
});
