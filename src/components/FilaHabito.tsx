import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Texto.tsx';
import { COLORES, ESPACIO, RADIO, TIPO, TOQUE_MIN } from '../constants/tema.ts';
import type { EstadoDia } from '../utils/listaDia.ts';
import { Icono } from './Icono.tsx';
import { MasDiez } from './MasDiez.tsx';

interface Props {
  id: string;
  nombre: string;
  meta: string;
  estado: EstadoDia;
  /** Lo que lee TalkBack en el círculo (estado y qué hace el toque). */
  etiqueta: string;
  editable: boolean;
  onAlternar: (id: string) => void;
  /** Abre la ficha. Sin función, el texto no es tocable (hábito propio sin ficha). */
  onAbrir?: (id: string) => void;
  /** Líneas grises bajo la meta (avance semanal, pasos del podómetro). */
  detalle?: string;
  /** Si viene, muestra el "+10" (el número es la key: cada marca nueva lo monta otra vez). */
  masDiez?: number;
}

/**
 * Fila de hábito (reglas de la F2): círculo de marca de 48 dp a la izquierda y texto con flex: 1 que envuelve.
 * Sin otros botones en la fila. ✓ brasa relleno · ✗ gris sin relleno · vacío con borde claro de 2,5 dp
 * (antes punteado y gris oscuro: en el teléfono no se veía que era un botón; ahora 7,4:1 sobre la tarjeta).
 * Ninguna medida fija el alto: con letra 2,0 el texto baja de línea y la fila crece.
 * memo: todas las props son primitivas o manejadores estables (useCallback), así al marcar un hábito
 * solo se dibuja de nuevo su fila.
 */
function FilaHabitoBase({ id, nombre, meta, estado, etiqueta, editable, onAlternar, onAbrir, detalle, masDiez }: Props) {
  return (
    <View style={s.fila}>
      <Pressable
        onPress={() => onAlternar(id)}
        disabled={!editable}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: estado === 'hecho', disabled: !editable }}
        accessibilityLabel={etiqueta}
        hitSlop={4}
        style={({ pressed }) => [s.marca, pressed && { opacity: 0.7 }]}>
        {/* No editable (día futuro o antes de agregar el hábito): apagado, para que no parezca tocable (QA, hallazgo 8). */}
        <View style={[s.circulo, estado === 'hecho' ? s.hecho : estado === 'falta' ? s.falta : s.vacio, !editable && s.apagado]}>
          {estado === 'hecho' ? <Icono nombre="visto" color={COLORES.sobreBrasa} tam={22} /> : null}
          {estado === 'falta' ? <Icono nombre="equis" color={COLORES.faltaApagada} tam={18} /> : null}
        </View>
      </Pressable>
      <Pressable
        onPress={onAbrir ? () => onAbrir(id) : undefined}
        disabled={!onAbrir}
        accessibilityRole={onAbrir ? 'button' : 'text'}
        accessibilityLabel={onAbrir ? `${nombre}. ${meta}. Abrir ficha` : `${nombre}. ${meta}`}
        style={({ pressed }) => [s.texto, pressed && onAbrir && { opacity: 0.7 }]}>
        <Text style={s.nombre}>{nombre}</Text>
        {meta ? <Text style={s.meta}>{meta}</Text> : null}
        {detalle ? <Text style={s.detalle}>{detalle}</Text> : null}
      </Pressable>
      {masDiez !== undefined ? <MasDiez key={masDiez} /> : null}
    </View>
  );
}

export const FilaHabito = memo(FilaHabitoBase);

const CIRCULO = 36;
const s = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'flex-start', gap: ESPACIO.xs, backgroundColor: COLORES.tarjeta,
    borderRadius: RADIO.tarjeta, paddingVertical: ESPACIO.xs, paddingLeft: ESPACIO.xs, paddingRight: ESPACIO.m },
  marca: { width: TOQUE_MIN, height: TOQUE_MIN, alignItems: 'center', justifyContent: 'center' },
  circulo: { width: CIRCULO, height: CIRCULO, borderRadius: CIRCULO / 2, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  hecho: { backgroundColor: COLORES.brasa, borderColor: COLORES.brasa },
  falta: { borderColor: COLORES.faltaApagada },
  vacio: { borderColor: COLORES.secundario, borderWidth: 2.5 },
  apagado: { borderColor: COLORES.borde, borderStyle: 'dashed', borderWidth: 2 },
  texto: { flex: 1, minHeight: TOQUE_MIN, justifyContent: 'center', paddingVertical: ESPACIO.s, gap: 2 },
  nombre: { ...TIPO.cuerpoFuerte, color: COLORES.texto },
  meta: { ...TIPO.secundario, color: COLORES.secundario },
  detalle: { ...TIPO.leyenda, color: COLORES.atenuado },
});
