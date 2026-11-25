import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Aviso } from '../../components/Aviso.tsx';
import { BotonPrincipal } from '../../components/BotonPrincipal.tsx';
import { Recordatorio } from '../../components/Recordatorio.tsx';
import { COLORES, ESPACIO, MARGEN, RADIO, TIPO, TOQUE_MIN } from '../../constants/tema.ts';
import { AVISO_MEDICO, AVISO_PREPRINT, CONDICION_POR_ID, META_CONVERSAR, RECOMENDACION_POR_ID } from '../../data/catalogo.ts';
import { REFERENCIA_POR_ID } from '../../data/referencias.ts';
import { useHabitos } from '../../hooks/useHabitos.tsx';
import { useTema } from '../../hooks/useTema.tsx';

/**
 * Ficha del hábito con sus 4 apartados (sección 5.5): cómo se logra, dato del estudio, precaución y nota de seguridad.
 * Funciona sin red; el estudio se abre en el navegador solo al tocarlo (regla 2 de eficiencia).
 */
export default function FichaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { datos, agregar, eliminar } = useHabitos();
  const p = useTema();
  const insets = useSafeAreaInsets();
  const [errorEnlace, setErrorEnlace] = useState<string | null>(null);
  const [quitando, setQuitando] = useState(false);
  const rec = RECOMENDACION_POR_ID.get(id ?? '');

  const volver = useCallback(() => (router.canGoBack() ? router.back() : router.navigate('/')), []);
  const abrirEstudio = useCallback((url: string) => {
    setErrorEnlace(null);
    Linking.openURL(url).catch(() => setErrorEnlace('No se pudo abrir el enlace. Revisa que tengas un navegador.'));
  }, []);

  if (!rec) return <Aviso titulo="No encontramos esa ficha" accion="Volver" onAccion={volver} />;

  const habito = datos.habitos.find(h => h.origen === rec.id);
  const conversar = rec.tipo === 'conversar';
  const cond = rec.condiciones.map(c => CONDICION_POR_ID.get(c)?.nombre ?? c).join(' · ');
  const pasos = rec.comoSeLogra;
  const refPasos = pasos ? REFERENCIA_POR_ID.get(pasos.refId) : undefined;

  return (
    <View style={s.pantalla}>
      <ScrollView contentContainerStyle={[s.contenido, { paddingTop: insets.top + ESPACIO.s }]}>
        <Pressable onPress={volver} accessibilityRole="button" accessibilityLabel="Volver" style={s.atras}>
          <Text style={s.flecha} maxFontSizeMultiplier={1.4}>‹</Text>
        </Pressable>
        <Text style={s.chip}>{cond}</Text>
        <Text style={s.titulo} accessibilityRole="header">{rec.nombre}</Text>
        <Text style={[s.cuerpo, conversar && { color: COLORES.brasa }]}>{conversar ? META_CONVERSAR : rec.meta}</Text>
        {!conversar ? (
          <Text style={s.secundario}>
            Sugerido: {rec.diasSemana} de 7 días {rec.semanalDelEstudio ? '(dato del estudio)' : '(sugerencia de la app)'}
          </Text>
        ) : null}
        <Text style={s.secundario}>{rec.descripcion}</Text>

        {!conversar ? (
          habito ? (
            <View style={s.tarjeta}>
              <Text style={[s.etiqueta, { color: p.acento }]}>En tu rutina</Text>
              <Recordatorio habito={habito} />
            </View>
          ) : (
            <BotonPrincipal texto="Agregar a mi rutina" onPress={() => agregar(rec.id)} />
          )
        ) : null}

        {/* 1. Cómo se logra (los "conversar" no llevan pasos). */}
        <View style={s.tarjeta}>
          <Text style={[s.etiqueta, { color: p.acento }]} accessibilityRole="header">Cómo se logra este hábito</Text>
          {pasos ? (
            <>
              {pasos.pasos.map((paso, i) => (
                <View key={paso} style={s.paso}>
                  <Text style={s.numero}>{i + 1}.</Text>
                  <Text style={[s.cuerpo, { flex: 1 }]}>{paso}</Text>
                </View>
              ))}
              <Text style={s.leyenda}>Fuente: {refPasos?.apa.split('.')[0] ?? pasos.refId}, {pasos.paginas}.</Text>
            </>
          ) : (
            <Text style={s.cuerpo}>{META_CONVERSAR}.</Text>
          )}
        </View>

        {/* 2. Dato del estudio. */}
        {rec.evidencia.map(e => {
          const ref = REFERENCIA_POR_ID.get(e.refId);
          return (
            <View key={e.refId} style={s.tarjeta}>
              <Text style={[s.etiqueta, { color: p.acento }]} accessibilityRole="header">Dato del estudio</Text>
              <Text style={s.secundario}>{e.autorAnio} · {e.tipoEstudio}{e.muestra ? ` · ${e.muestra}` : ''}</Text>
              <Text style={s.cuerpo}>{e.hallazgo}</Text>
              {ref && ref.servidor !== 'OMS' ? <Text style={s.leyenda}>{AVISO_PREPRINT}</Text> : null}
              {ref ? (
                <>
                  <Text style={s.apa} selectable>{ref.apa}</Text>
                  <Pressable onPress={() => abrirEstudio(ref.url)} accessibilityRole="link"
                    accessibilityLabel={`Abrir el estudio de ${e.autorAnio} en el navegador`} style={s.enlace}>
                    <Text style={[s.textoEnlace, { color: p.acento }]}>Abrir el estudio</Text>
                  </Pressable>
                </>
              ) : null}
            </View>
          );
        })}
        {errorEnlace ? <Text style={s.error} accessibilityLiveRegion="polite">{errorEnlace}</Text> : null}

        {/* 3. Precaución. */}
        <View style={s.tarjeta}>
          <Text style={[s.etiqueta, { color: p.acento }]} accessibilityRole="header">Precaución</Text>
          <Text style={s.cuerpo}>{rec.precaucion}</Text>
        </View>

        {/* 4. Nota de seguridad. */}
        <View style={[s.tarjeta, s.seguridad]}>
          <Text style={[s.etiqueta, { color: COLORES.brasa }]} accessibilityRole="header">Nota de seguridad</Text>
          <Text style={s.cuerpo}>{rec.notaSeguridad ?? AVISO_MEDICO}</Text>
        </View>

        {habito && !quitando ? (
          <Pressable onPress={() => setQuitando(true)} accessibilityRole="button" style={s.enlace}>
            <Text style={[s.textoEnlace, { color: COLORES.secundario }]}>Quitar de mi rutina</Text>
          </Pressable>
        ) : null}
        {habito && quitando ? (
          <View style={s.tarjeta} accessibilityLiveRegion="polite">
            <Text style={s.cuerpo}>Se borran los días que marcaste en este hábito y los puntos que te dieron. No se puede deshacer.</Text>
            <BotonPrincipal texto="Sí, quitarlo" onPress={() => { eliminar(habito.id); volver(); }} />
            <BotonPrincipal texto="Cancelar" secundario onPress={() => setQuitando(false)} />
          </View>
        ) : null}
        <Text style={[s.leyenda, { paddingBottom: insets.bottom + ESPACIO.l }]}>{AVISO_MEDICO}</Text>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: COLORES.fondo },
  contenido: { padding: MARGEN, gap: ESPACIO.m, maxWidth: 720, width: '100%', alignSelf: 'center' },
  atras: { width: TOQUE_MIN, height: TOQUE_MIN, borderRadius: TOQUE_MIN / 2, backgroundColor: COLORES.tarjeta,
    alignItems: 'center', justifyContent: 'center' },
  flecha: { ...TIPO.titulo, color: COLORES.texto, marginTop: -4 },
  chip: { ...TIPO.leyenda, color: COLORES.secundario },
  titulo: { ...TIPO.titulo, color: COLORES.texto },
  cuerpo: { ...TIPO.cuerpo, color: COLORES.texto },
  secundario: { ...TIPO.secundario, color: COLORES.secundario },
  leyenda: { ...TIPO.leyenda, color: COLORES.atenuado },
  tarjeta: { backgroundColor: COLORES.tarjeta, borderRadius: RADIO.tarjeta, padding: ESPACIO.l, gap: ESPACIO.s },
  seguridad: { borderWidth: 1.5, borderColor: COLORES.brasa },
  etiqueta: { ...TIPO.cuerpoFuerte },
  paso: { flexDirection: 'row', gap: ESPACIO.s },
  numero: { ...TIPO.cuerpoFuerte, color: COLORES.secundario, minWidth: 20 },
  apa: { ...TIPO.leyenda, color: COLORES.secundario },
  enlace: { minHeight: TOQUE_MIN, justifyContent: 'center' },
  textoEnlace: { ...TIPO.cuerpoFuerte, textDecorationLine: 'underline' },
  error: { ...TIPO.secundario, color: COLORES.error },
});
