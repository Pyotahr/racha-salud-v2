import { router } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Text } from '../components/Texto.tsx';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BotonAtras } from '../components/BotonAtras.tsx';
import { BotonPrincipal } from '../components/BotonPrincipal.tsx';
import { FilaRecomendacion } from '../components/FilaRecomendacion.tsx';
import { COLORES, ESPACIO, MARGEN, TIPO } from '../constants/tema.ts';
import { CONDICION_POR_ID } from '../data/catalogo.ts';
import { useHabitos } from '../hooks/useHabitos.tsx';
import type { HabitoRecomendado } from '../types/catalogo.ts';
import { recomendar } from '../utils/recomendaciones.ts';

/** Recomendaciones según las condiciones del perfil (FlatList: la lista puede crecer). */
export default function ExplorarScreen() {
  const { datos } = useHabitos();
  const insets = useSafeAreaInsets();
  const condiciones = datos.perfil?.condiciones;
  // Derivados: recomendar() además cachea por combinación de condiciones.
  const lista = useMemo(() => recomendar(condiciones ?? []), [condiciones]);
  const enRutina = useMemo(() => new Set(datos.habitos.map(h => h.origen)), [datos.habitos]);
  const abrir = useCallback((id: string) => router.push(`/ficha/${id}`), []);
  const irANuevo = useCallback(() => router.push('/nuevo'), []);
  const renderItem = useCallback(({ item }: { item: HabitoRecomendado }) => (
    <FilaRecomendacion rec={item} enRutina={enRutina.has(item.id)} onAbrir={abrir} />
  ), [enRutina, abrir]);

  const nombres = (condiciones ?? []).map(c => CONDICION_POR_ID.get(c)?.nombre ?? c).join(', ');

  return (
    <FlatList
      data={lista}
      keyExtractor={r => r.id}
      renderItem={renderItem}
      initialNumToRender={8}
      windowSize={7}
      style={{ backgroundColor: COLORES.fondo }}
      contentContainerStyle={[s.lista, { paddingTop: insets.top + ESPACIO.s, paddingBottom: insets.bottom + ESPACIO.l }]}
      ListHeaderComponent={
        <View style={s.cabecera}>
          <BotonAtras />
          <Text style={s.titulo} accessibilityRole="header">Hábitos para ti</Text>
          <Text style={s.secundario}>Según lo que elegiste: {nombres || 'sin condición'}. Puedes cambiarlo en Perfil.</Text>
          <BotonPrincipal texto="Crear mi propio hábito" secundario onPress={irANuevo} />
        </View>
      }
    />
  );
}

const s = StyleSheet.create({
  lista: { padding: MARGEN, gap: ESPACIO.s, maxWidth: 720, width: '100%', alignSelf: 'center' },
  cabecera: { gap: ESPACIO.s, marginBottom: ESPACIO.s },
  titulo: { ...TIPO.titulo, color: COLORES.texto },
  secundario: { ...TIPO.secundario, color: COLORES.secundario },
});
