import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BotonAtras } from '../components/BotonAtras.tsx';
import { BotonPrincipal } from '../components/BotonPrincipal.tsx';
import { Campo } from '../components/Campo.tsx';
import { TarjetaOpcion } from '../components/TarjetaOpcion.tsx';
import { Text } from '../components/Texto.tsx';
import { COLORES, ESPACIO, MARGEN, MARGEN_BOTON, TIPO } from '../constants/tema.ts';
import { AVISO_MEDICO, DIAS_SEMANA_POR_DEFECTO } from '../data/catalogo.ts';
import { useHabitos } from '../hooks/useHabitos.tsx';
import { errorNombre, NOMBRE_MAX } from '../utils/habitoPropio.ts';
import { METAS } from '../utils/migracion.ts';

/**
 * Crear un hábito propio (pedido tras la prueba en el teléfono). Solo nombre y días a la semana:
 * no trae estudio ni "cómo se logra", y su ficha lo dice. Al guardar abre su ficha para el recordatorio.
 */
export default function NuevoHabitoScreen() {
  const { datos, crearPropio } = useHabitos();
  const insets = useSafeAreaInsets();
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
      <ScrollView contentContainerStyle={[s.contenido, { paddingTop: insets.top + ESPACIO.s }]} keyboardShouldPersistTaps="handled">
        <BotonAtras />
        <Text style={s.titulo} accessibilityRole="header">Crea tu propio hábito</Text>
        <Text style={s.etiqueta} nativeID="et-habito">¿Qué quieres hacer?</Text>
        <Campo value={nombre} onChangeText={setNombre} accessibilityLabelledBy="et-habito" accessibilityLabel="Nombre del hábito"
          maxLength={NOMBRE_MAX} placeholder="Por ejemplo: leer 10 minutos" returnKeyType="done" onSubmitEditing={guardar} />
        {intento && error ? <Text style={s.error} accessibilityLiveRegion="polite">{error}</Text> : null}
        <Text style={s.etiqueta}>¿Cuántos días a la semana?</Text>
        <View style={s.lista} accessibilityRole="radiogroup">
          {METAS.map(n => (
            <TarjetaOpcion key={n} id={String(n)} rol="radio" texto={`${n} días`} seleccionada={meta === n} onPress={elegirMeta} />
          ))}
        </View>
        <Text style={s.leyenda}>Un hábito propio no tiene un estudio detrás. {AVISO_MEDICO}</Text>
      </ScrollView>
      <View style={[s.pie, { paddingBottom: Math.max(insets.bottom, ESPACIO.s) + MARGEN_BOTON }]}>
        <BotonPrincipal texto="Guardar hábito" onPress={guardar} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: COLORES.fondo },
  contenido: { padding: MARGEN, gap: ESPACIO.l, maxWidth: 560, width: '100%', alignSelf: 'center' },
  titulo: { ...TIPO.titulo, color: COLORES.texto },
  etiqueta: { ...TIPO.cuerpoFuerte, color: COLORES.texto, marginBottom: -ESPACIO.s },
  lista: { gap: ESPACIO.s },
  leyenda: { ...TIPO.leyenda, color: COLORES.atenuado },
  error: { ...TIPO.secundario, color: COLORES.error },
  pie: { paddingHorizontal: MARGEN_BOTON, paddingTop: ESPACIO.s, maxWidth: 560, width: '100%', alignSelf: 'center' },
});
