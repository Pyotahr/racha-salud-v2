import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BotonAtras } from '../components/BotonAtras.tsx';
import { BotonPrincipal } from '../components/BotonPrincipal.tsx';
import { Campo } from '../components/Campo.tsx';
import { Text } from '../components/Texto.tsx';
import { BORDE, COLORES, ESPACIO, MARGEN, RADIO, TIPO, TOQUE_MIN } from '../constants/tema.ts';
import { AVISO_MEDICO, DIAS_SEMANA_POR_DEFECTO } from '../data/catalogo.ts';
import { useHabitos } from '../hooks/useHabitos.tsx';
import { useTema } from '../hooks/useTema.tsx';
import { errorNombre, NOMBRE_MAX } from '../utils/habitoPropio.ts';
import { METAS } from '../utils/migracion.ts';

/**
 * Crear un hábito propio (pedido tras la prueba en el teléfono). Solo nombre y días a la semana:
 * no trae estudio ni "cómo se logra", y su ficha lo dice. Al guardar abre su ficha para el recordatorio.
 */
export default function NuevoHabitoScreen() {
  const { datos, crearPropio } = useHabitos();
  const insets = useSafeAreaInsets();
  const p = useTema();
  const [nombre, setNombre] = useState('');
  const [meta, setMeta] = useState(datos.perfil?.metaSemanal ?? DIAS_SEMANA_POR_DEFECTO);
  const [intento, setIntento] = useState(false);
  const error = errorNombre(nombre, datos.habitos);

  const elegirMeta = useCallback((id: string) => setMeta(Number(id)), []);
  const guardar = () => {
    setIntento(true);
    if (error) return;
    const id = crearPropio(nombre, meta);
    router.replace(`/habito/${id}`);
  };

  return (
    <View style={s.pantalla}>
      <ScrollView contentContainerStyle={[s.contenido, { paddingTop: insets.top + ESPACIO.s, paddingBottom: insets.bottom + ESPACIO.xxl }]} keyboardShouldPersistTaps="handled">
        <BotonAtras />
        <Text style={s.titulo} accessibilityRole="header">Crea tu propio hábito</Text>
        <Text style={s.etiqueta} nativeID="et-habito">¿Qué quieres hacer?</Text>
        <Campo value={nombre} onChangeText={setNombre} accessibilityLabelledBy="et-habito" accessibilityLabel="Nombre del hábito"
          maxLength={NOMBRE_MAX} placeholder="Por ejemplo: leer 10 minutos" returnKeyType="done" onSubmitEditing={guardar} />
        {intento && error ? <Text style={s.error} accessibilityLiveRegion="polite">{error}</Text> : null}
        <Text style={s.etiqueta}>¿Cuántos días a la semana?</Text>
        {/* Una fila de 5 opciones y el botón dentro del contenido: con el teclado abierto se siguen viendo
            (QA en el teléfono, hallazgo 7: el botón fijo abajo quedaba tapado). */}
        <View style={s.dias} accessibilityRole="radiogroup">
          {METAS.map(n => (
            <Pressable key={n} onPress={() => elegirMeta(String(n))} accessibilityRole="radio" accessibilityState={{ selected: meta === n }}
              accessibilityLabel={`${n} días a la semana`}
              style={[s.dia, meta === n && { backgroundColor: p.seleccion, borderColor: p.acento }]}>
              <Text style={s.numDia}>{n}</Text>
            </Pressable>
          ))}
        </View>
        <BotonPrincipal texto="Guardar hábito" onPress={guardar} />
        <Text style={s.leyenda}>Un hábito propio no tiene un estudio detrás. {AVISO_MEDICO}</Text>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: COLORES.fondo },
  contenido: { padding: MARGEN, gap: ESPACIO.l, maxWidth: 560, width: '100%', alignSelf: 'center' },
  titulo: { ...TIPO.titulo, color: COLORES.texto },
  etiqueta: { ...TIPO.cuerpoFuerte, color: COLORES.texto, marginBottom: -ESPACIO.s },
  dias: { flexDirection: 'row', gap: ESPACIO.s },
  dia: { flex: 1, minHeight: TOQUE_MIN + 8, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORES.tarjeta,
    borderRadius: RADIO.tarjeta, borderWidth: BORDE.seleccion, borderColor: COLORES.bordeFuerte },
  numDia: { ...TIPO.subtitulo, color: COLORES.texto },
  leyenda: { ...TIPO.leyenda, color: COLORES.atenuado },
  error: { ...TIPO.secundario, color: COLORES.error },
});
