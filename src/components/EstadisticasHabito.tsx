import { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORES, ESPACIO, RADIO, TIPO } from '../constants/tema.ts';
import type { ClaveDia } from '../types/habito.ts';
import { grillaSemanas, semanasSeguidas, SEMANAS_GRILLA } from '../utils/estadisticas.ts';
import { HITOS } from '../utils/hitos.ts';
import { rachaActualOrdenada, rachaMaxima } from '../utils/rachas.ts';
import { Text } from './Texto.tsx';

interface Props {
  marcas: readonly ClaveDia[];
  creado: ClaveDia;
  hoy: ClaveDia;
  meta: number;
}

/**
 * Racha actual y máxima, semanas seguidas con la meta, próximo hito y las últimas 12 semanas
 * (como el historial de Loop y Habitify). Todo derivado de las marcas en un useMemo; la grilla usa map con key AAAA-MM-DD.
 */
function EstadisticasHabitoBase({ marcas, creado, hoy, meta }: Props) {
  const e = useMemo(() => {
    const actual = rachaActualOrdenada(marcas, hoy);
    const g = grillaSemanas(marcas, creado, hoy);
    return {
      actual, maxima: rachaMaxima(marcas), semanas: semanasSeguidas(marcas, hoy, meta), grilla: g,
      proximo: HITOS.find(h => h > actual) ?? null,
    };
  }, [marcas, creado, hoy, meta]);
  const pct = e.grilla.posibles ? Math.round((e.grilla.hechos / e.grilla.posibles) * 100) : 0;

  return (
    <View style={s.caja}>
      <View style={s.cifras}>
        <Cifra valor={e.actual} etiqueta={e.actual === 1 ? 'día seguido' : 'días seguidos'} brasa />
        <Cifra valor={e.maxima} etiqueta="racha máxima" />
        <Cifra valor={e.semanas} etiqueta={e.semanas === 1 ? 'semana con la meta' : 'semanas con la meta'} />
      </View>
      {e.proximo ? (
        <Text style={s.secundario}>Próximo hito: {e.proximo} días seguidos (te faltan {e.proximo - e.actual}).</Text>
      ) : (
        <Text style={s.secundario}>Pasaste todos los hitos: 7, 14 y 30 días seguidos.</Text>
      )}
      <Text style={s.subtitulo}>Últimas {SEMANAS_GRILLA} semanas</Text>
      {/* Una sola etiqueta para TalkBack: 84 celdas sueltas serían ruido. */}
      <View style={s.grilla} accessible accessibilityLabel={`${e.grilla.hechos} de ${e.grilla.posibles} días cumplidos en las últimas ${SEMANAS_GRILLA} semanas, ${pct} por ciento`}>
        {e.grilla.semanas.map(semana => (
          <View key={semana[0].clave} style={s.columna}>
            {semana.map(c => (
              <View key={c.clave} style={[s.celda, c.estado === 'hecho' ? s.hecho : c.estado === 'vacio' ? s.vacio : s.fuera]} />
            ))}
          </View>
        ))}
      </View>
      <Text style={s.leyenda}>{e.grilla.hechos} de {e.grilla.posibles} días cumplidos ({pct} %). Cuadro relleno: cumplido.</Text>
    </View>
  );
}

function Cifra({ valor, etiqueta, brasa }: { valor: number; etiqueta: string; brasa?: boolean }) {
  return (
    <View style={s.cifra} accessible accessibilityLabel={`${valor} ${etiqueta}`}>
      <Text style={[s.numero, brasa && { color: COLORES.brasa }]}>{valor}</Text>
      <Text style={s.etiqueta}>{etiqueta}</Text>
    </View>
  );
}

export const EstadisticasHabito = memo(EstadisticasHabitoBase);

const s = StyleSheet.create({
  caja: { gap: ESPACIO.s },
  cifras: { flexDirection: 'row', gap: ESPACIO.s },
  cifra: { flex: 1, backgroundColor: COLORES.elevada, borderRadius: RADIO.medio, padding: ESPACIO.s, alignItems: 'center' },
  numero: { ...TIPO.titulo, color: COLORES.texto, fontVariant: ['tabular-nums'] },
  etiqueta: { ...TIPO.leyenda, color: COLORES.secundario, textAlign: 'center' },
  subtitulo: { ...TIPO.cuerpoFuerte, color: COLORES.texto, marginTop: ESPACIO.xs },
  secundario: { ...TIPO.secundario, color: COLORES.secundario },
  leyenda: { ...TIPO.leyenda, color: COLORES.atenuado },
  grilla: { flexDirection: 'row', gap: 4, alignSelf: 'flex-start' },
  columna: { gap: 4 },
  celda: { width: 18, height: 18, borderRadius: 4 },
  hecho: { backgroundColor: COLORES.brasa },
  vacio: { borderWidth: 1.5, borderColor: COLORES.faltaApagada },
  fuera: { backgroundColor: 'transparent' },
});
