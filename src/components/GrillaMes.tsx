import { memo, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Texto.tsx';
import { BORDE, CALENDARIO, COLORES, TIPO } from '../constants/tema.ts';
import { useTema } from '../hooks/useTema.tsx';
import type { ClaveDia } from '../types/habito.ts';
import { grillaMes, INICIALES_SEMANA } from '../utils/fechas.ts';

const NOMBRE_DIA = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

interface Props {
  anio: number;
  mes0: number;
  hoy: ClaveDia;
  elegido: ClaveDia;
  /** Hechos y total por día del mes (derivado con useMemo en la pantalla). */
  conteos: Readonly<Record<ClaveDia, { hechos: number; total: number }>>;
  onElegir: (dia: ClaveDia) => void;
}

/**
 * Grilla del mes con `map`, no FlatList: son a lo más 42 celdas fijas, siempre a la vista.
 * Key = la fecha "AAAA-MM-DD" (estable); las celdas vacías usan su posición (no tienen dato y no se reordenan).
 * Celdas de 48 dp sin `gap` (en la v1 el gap las dejaba en 37 dp). Bajo el número, un punto:
 * lleno = todos los hábitos del día; contorno = algunos. Tocar un día lo elige (la lista va debajo).
 */
function GrillaMesBase({ anio, mes0, hoy, elegido, conteos, onElegir }: Props) {
  const p = useTema();
  // La forma del mes solo depende del mes: elegir un día o marcar no la rehace.
  const semanas = useMemo(() => {
    const celdas = grillaMes(anio, mes0);
    const r: (ClaveDia | null)[][] = [];
    for (let i = 0; i < celdas.length; i += 7) r.push(celdas.slice(i, i + 7));
    return r;
  }, [anio, mes0]);

  return (
    <View style={s.grilla}>
      <View style={s.semana} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {INICIALES_SEMANA.map(d => <Text key={d} style={s.encabezado} maxFontSizeMultiplier={1.5}>{d}</Text>)}
      </View>
      {semanas.map(semana => (
        // collapsable={false}: sin esto Android aplana la fila y TalkBack lee los días mezclados (v1).
        <View key={semana.find(Boolean) ?? 'x'} style={s.semana} collapsable={false}>
          {semana.map((dia, i) => {
            if (!dia) return <View key={`vacia-${i}`} style={s.celda} />;
            const c = conteos[dia];
            const n = Number(dia.slice(8));
            const esHoy = dia === hoy;
            const esElegido = dia === elegido;
            const futuro = dia > hoy;
            const resumen = futuro || !c || c.total === 0 ? '' : `, ${c.hechos} de ${c.total} hábitos`;
            return (
              <Pressable
                key={dia}
                onPress={() => onElegir(dia)}
                accessibilityRole="button"
                accessibilityState={{ selected: esElegido }}
                accessibilityLabel={`${NOMBRE_DIA[i]} ${n}${esHoy ? ', hoy' : ''}${resumen}`}
                style={({ pressed }) => [s.celda, pressed && { opacity: 0.7 }]}>
                <View style={[s.circulo, esHoy && s.hoy, esElegido && { backgroundColor: p.seleccion, borderColor: p.acento, borderWidth: 2 }]}>
                  <Text style={[s.numero, futuro && { color: COLORES.atenuado }]} maxFontSizeMultiplier={1.4}>{n}</Text>
                </View>
                <View style={[s.punto, c && !futuro && c.hechos > 0 && (c.hechos >= c.total ? s.lleno : s.parcial)]} />
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

/** memo: al marcar en la lista, la grilla se dibuja de nuevo solo si cambian sus conteos o el día elegido. */
export const GrillaMes = memo(GrillaMesBase);

const PUNTO = 6;
const s = StyleSheet.create({
  grilla: { alignSelf: 'center', width: CALENDARIO.celda * 7 },
  semana: { flexDirection: 'row' },
  encabezado: { ...TIPO.leyenda, width: CALENDARIO.celda, textAlign: 'center', color: COLORES.secundario, paddingBottom: 4 },
  celda: { width: CALENDARIO.celda, height: CALENDARIO.celda, alignItems: 'center', justifyContent: 'center' },
  circulo: { width: CALENDARIO.circulo - 4, height: CALENDARIO.circulo - 4, borderRadius: CALENDARIO.circulo,
    alignItems: 'center', justifyContent: 'center' },
  hoy: { borderWidth: BORDE.seleccion, borderColor: COLORES.bordeFuerte },
  numero: { ...TIPO.secundario, color: COLORES.texto, fontVariant: ['tabular-nums'] },
  punto: { width: PUNTO, height: PUNTO, borderRadius: PUNTO / 2, marginTop: 1 },
  lleno: { backgroundColor: COLORES.brasa },
  parcial: { borderWidth: 1.5, borderColor: COLORES.brasa },
});
