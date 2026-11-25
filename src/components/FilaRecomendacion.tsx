import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Texto.tsx';
import { COLORES, ESPACIO, RADIO, TIPO, TOQUE_MIN } from '../constants/tema.ts';
import type { HabitoRecomendado } from '../types/catalogo.ts';

interface Props {
  rec: HabitoRecomendado;
  /** Ya está en la rutina de la persona. */
  enRutina: boolean;
  onAbrir: (id: string) => void;
}

function FilaRecomendacionBase({ rec, enRutina, onAbrir }: Props) {
  const conversar = rec.tipo === 'conversar';
  const tipo = rec.evidencia[0]?.tipoEstudio;
  return (
    <Pressable
      onPress={() => onAbrir(rec.id)}
      accessibilityRole="button"
      accessibilityLabel={`${rec.nombre}. ${rec.meta}.${enRutina ? ' Ya está en tu rutina.' : ''} Abrir ficha del estudio`}
      style={({ pressed }) => [s.fila, pressed && { opacity: 0.8 }]}>
      <View style={s.texto}>
        <Text style={s.nombre}>{rec.nombre}</Text>
        <Text style={[s.meta, conversar && { color: COLORES.brasa }]}>{rec.meta}</Text>
        {tipo ? <Text style={s.tipo}>{tipo}</Text> : null}
      </View>
      {enRutina ? <Text style={s.visto}>✓ En tu rutina</Text> : <Text style={s.flecha}>›</Text>}
    </Pressable>
  );
}

/** memo: la lista no vuelve a dibujar filas cuyo dato no cambió. */
export const FilaRecomendacion = memo(FilaRecomendacionBase);

const s = StyleSheet.create({
  fila: { minHeight: TOQUE_MIN, flexDirection: 'row', alignItems: 'center', gap: ESPACIO.m,
    backgroundColor: COLORES.tarjeta, borderRadius: RADIO.tarjeta, padding: ESPACIO.l },
  texto: { flex: 1, gap: ESPACIO.xs },
  nombre: { ...TIPO.cuerpoFuerte, color: COLORES.texto },
  meta: { ...TIPO.secundario, color: COLORES.secundario },
  tipo: { ...TIPO.leyenda, color: COLORES.atenuado },
  visto: { ...TIPO.leyenda, color: COLORES.exito },
  flecha: { ...TIPO.subtitulo, color: COLORES.atenuado },
});
