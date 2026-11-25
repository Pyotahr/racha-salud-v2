import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORES, ESPACIO, RADIO, TIPO, TOQUE_MIN } from '../constants/tema.ts';
import { useRecordatorio } from '../hooks/useRecordatorio.ts';
import { useTema } from '../hooks/useTema.tsx';
import type { Habito } from '../types/habito.ts';
import { moverHora } from '../utils/hora.ts';
import { BotonPrincipal } from './BotonPrincipal.tsx';

/**
 * Recordatorio opcional del hábito, con hora "HH:MM" (pasos de 30 min, botones de 48 dp: sin selector externo).
 * Antes de pedir el permiso explica para qué sirve (permiso en contexto, Android 13+ POST_NOTIFICATIONS).
 */
export function Recordatorio({ habito }: { habito: Habito }) {
  const p = useTema();
  const { permiso, error, activar, quitar } = useRecordatorio(habito);
  const [hora, setHora] = useState(habito.recordatorio ?? '19:00');
  const [explicando, setExplicando] = useState(false);
  const activo = !!habito.recordatorio;

  const menos = useCallback(() => setHora(h => moverHora(h, -30)), []);
  const mas = useCallback(() => setHora(h => moverHora(h, 30)), []);
  const confirmar = useCallback(() => { setExplicando(false); activar(hora).catch(() => undefined); }, [activar, hora]);
  const empezar = useCallback(() => (permiso === 'concedido' ? confirmar() : setExplicando(true)), [permiso, confirmar]);

  return (
    <View style={s.caja}>
      <Text style={s.cuerpo}>{activo ? `Recordatorio diario a las ${habito.recordatorio}` : 'Sin recordatorio'}</Text>
      <View style={s.fila}>
        <Pressable onPress={menos} accessibilityRole="button" accessibilityLabel="30 minutos antes" style={s.paso}>
          <Text style={s.textoPaso} maxFontSizeMultiplier={1.4}>−</Text>
        </Pressable>
        <Text style={s.hora} accessibilityLabel={`Hora elegida ${hora}`}>{hora}</Text>
        <Pressable onPress={mas} accessibilityRole="button" accessibilityLabel="30 minutos después" style={s.paso}>
          <Text style={s.textoPaso} maxFontSizeMultiplier={1.4}>+</Text>
        </Pressable>
      </View>
      {explicando ? (
        <View style={s.explicacion} accessibilityLiveRegion="polite">
          <Text style={s.cuerpo}>Te avisaremos una vez al día, a la hora que elijas, con un mensaje amable. Es un aviso del teléfono: no usa internet. Puedes quitarlo cuando quieras.</Text>
          <BotonPrincipal texto="Permitir avisos" onPress={confirmar} />
          <BotonPrincipal texto="Ahora no" secundario onPress={() => setExplicando(false)} />
        </View>
      ) : (
        <BotonPrincipal texto={activo ? 'Cambiar la hora' : 'Activar recordatorio'} secundario onPress={empezar} />
      )}
      {activo ? (
        <Pressable onPress={() => { quitar().catch(() => undefined); }} accessibilityRole="button" style={s.enlace}>
          <Text style={[s.textoEnlace, { color: p.acento }]}>Quitar recordatorio</Text>
        </Pressable>
      ) : null}
      {error ? <Text style={s.error} accessibilityLiveRegion="polite">{error}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  caja: { gap: ESPACIO.s },
  cuerpo: { ...TIPO.cuerpo, color: COLORES.texto },
  fila: { flexDirection: 'row', alignItems: 'center', gap: ESPACIO.m },
  paso: { width: TOQUE_MIN, height: TOQUE_MIN, borderRadius: TOQUE_MIN / 2, backgroundColor: COLORES.elevada,
    alignItems: 'center', justifyContent: 'center' },
  textoPaso: { ...TIPO.titulo, color: COLORES.texto },
  hora: { ...TIPO.subtitulo, color: COLORES.texto, fontVariant: ['tabular-nums'] },
  explicacion: { backgroundColor: COLORES.elevada, borderRadius: RADIO.medio, padding: ESPACIO.l, gap: ESPACIO.s },
  enlace: { minHeight: TOQUE_MIN, justifyContent: 'center' },
  textoEnlace: { ...TIPO.cuerpoFuerte, textDecorationLine: 'underline' },
  error: { ...TIPO.secundario, color: COLORES.error },
});
