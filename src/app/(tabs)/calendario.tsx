import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../components/Texto.tsx';
import { Aviso } from '../../components/Aviso.tsx';
import { FilaHabito } from '../../components/FilaHabito.tsx';
import { GrillaMes } from '../../components/GrillaMes.tsx';
import { CALENDARIO, COLORES, ESPACIO, MARGEN, RADIO, TIPO, TOQUE_MIN } from '../../constants/tema.ts';
import { RECOMENDACION_POR_ID } from '../../data/catalogo.ts';
import { useHabitos } from '../../hooks/useHabitos.tsx';
import { usePasos } from '../../hooks/usePasos.tsx';
import { useRequierePerfil } from '../../hooks/useRequierePerfil.ts';
import type { ClaveDia } from '../../types/habito.ts';
import { claveDe, desdeClave, diasDelMes, fechaLarga, nombreMes } from '../../utils/fechas.ts';
import { conteoDelDia, inicioHabito, listaDelDia, type FilaDia } from '../../utils/listaDia.ts';
import { rutaDeHabito } from '../../utils/habitoPropio.ts';
import { miles } from '../../utils/textos.ts';

const TEXTO_ESTADO = { hecho: 'hecho', falta: 'no hecho', vacio: 'sin marcar' } as const;

export default function CalendarioScreen() {
  const { estado, error, datos, hoy, alternar, reintentar } = useHabitos();
  const pasos = usePasos();
  const faltaPerfil = useRequierePerfil();
  const f = desdeClave(hoy);
  const [mes, setMes] = useState({ anio: f.getFullYear(), mes0: f.getMonth() });
  const [elegido, setElegido] = useState<ClaveDia>(hoy);
  // Si cambia el día (medianoche o volver otro día), el calendario vuelve a hoy. Se ajusta durante el dibujo,
  // el patrón de React para derivar estado de una prop sin un efecto extra.
  const [hoyVisto, setHoyVisto] = useState(hoy);
  if (hoyVisto !== hoy) {
    setHoyVisto(hoy);
    setMes({ anio: f.getFullYear(), mes0: f.getMonth() });
    setElegido(hoy);
  }

  // Al cambiar de mes, el día elegido pasa a ese mes (hoy si es el mes actual; si no, el día 1).
  // Funciones simples: van a dos Pressable sin memo, no hace falta useCallback.
  const cambiarMes = (delta: number) => {
    const d = new Date(mes.anio, mes.mes0 + delta, 1, 12);
    setMes({ anio: d.getFullYear(), mes0: d.getMonth() });
    setElegido(hoy.slice(0, 7) === claveDe(d).slice(0, 7) ? hoy : claveDe(d));
  };
  const anterior = () => cambiarMes(-1);
  const siguiente = () => cambiarMes(1);

  // Derivados (useMemo): conteo de cada día del mes y la lista de tareas del día elegido.
  // Solo hábitos y marcas: comprar, cambiar de tema o la confianza de la mascota no los recalculan.
  const { habitos, marcas } = datos;
  const conteos = useMemo(() => {
    const r: Record<ClaveDia, { hechos: number; total: number }> = {};
    for (const d of diasDelMes(mes.anio, mes.mes0)) r[d] = conteoDelDia({ habitos, marcas }, d);
    return r;
  }, [habitos, marcas, mes]);
  const lista = useMemo(() => listaDelDia({ habitos, marcas }, elegido, hoy), [habitos, marcas, elegido, hoy]);

  const onAlternar = useCallback((id: string) => { alternar(id, elegido); }, [alternar, elegido]);
  const onAbrir = useCallback((id: string) => {
    const h = datos.habitos.find(x => x.id === id);
    if (h) router.push(rutaDeHabito(h));
  }, [datos.habitos]);

  const dia = Number(elegido.slice(8));
  const renderItem = useCallback(({ item }: { item: FilaDia }) => {
    const h = item.habito;
    const antes = elegido < inicioHabito(h, datos.marcas[h.id] ?? []);
    const meta = antes
      ? `Lo agregaste el ${Number(h.creado.slice(8))} de ${nombreMes(Number(h.creado.slice(0, 4)), Number(h.creado.slice(5, 7)) - 1).split(' ')[0]}`
      : (h.origen ? RECOMENDACION_POR_ID.get(h.origen)?.meta ?? '' : 'Hábito propio');
    const etiqueta = item.editable
      ? `${h.nombre}, ${TEXTO_ESTADO[item.estado]} el ${dia}. Toca para ${item.estado === 'hecho' ? 'desmarcar' : 'marcar hecho'}`
      : `${h.nombre}, ${antes ? 'aún no estaba en tu rutina' : 'día futuro'}`;
    return (
      <FilaHabito id={h.id} nombre={h.nombre} meta={meta} estado={item.estado} editable={item.editable}
        etiqueta={etiqueta} onAlternar={onAlternar} onAbrir={onAbrir} />
    );
  }, [elegido, dia, datos.marcas, onAlternar, onAbrir]);

  if (estado === 'cargando') return <Aviso cargando titulo="Recuperando tu calendario…" />;
  if (estado === 'error') {
    return <Aviso tono="error" titulo="No pudimos leer tus datos" texto={error ?? undefined} accion="Reintentar" onAccion={reintentar} />;
  }
  if (faltaPerfil) return <Aviso cargando titulo="Preparando tu inicio…" />;

  const titulo = nombreMes(mes.anio, mes.mes0);
  const pasosDia = pasos.pasosDe(elegido);

  return (
    <FlatList
      data={lista}
      keyExtractor={x => x.habito.id}
      renderItem={renderItem}
      contentContainerStyle={s.lista}
      ListHeaderComponent={
        <View style={s.cabecera}>
          <Text style={s.titulo} accessibilityRole="header">Calendario</Text>
          <View style={s.tarjeta}>
            {/* Flechas de 48 dp fijas y título con flex: 1 que envuelve (lección 4 de la v1). */}
            <View style={s.mes}>
              <Pressable onPress={anterior} accessibilityRole="button" accessibilityLabel="Mes anterior" style={s.flecha}>
                <Text style={s.textoFlecha} maxFontSizeMultiplier={1.4}>‹</Text>
              </Pressable>
              <Text style={s.nombreMes} accessibilityRole="header">{titulo.charAt(0).toUpperCase() + titulo.slice(1)}</Text>
              <Pressable onPress={siguiente} accessibilityRole="button" accessibilityLabel="Mes siguiente" style={s.flecha}>
                <Text style={s.textoFlecha} maxFontSizeMultiplier={1.4}>›</Text>
              </Pressable>
            </View>
            <GrillaMes anio={mes.anio} mes0={mes.mes0} hoy={hoy} elegido={elegido} conteos={conteos} onElegir={setElegido} />
            <View style={s.leyenda} accessible accessibilityLabel="Punto lleno: todos los hábitos. Punto con borde: algunos.">
              <View style={[s.punto, s.lleno]} /><Text style={s.textoLeyenda}>todos</Text>
              <View style={[s.punto, s.parcial]} /><Text style={s.textoLeyenda}>algunos</Text>
            </View>
          </View>
          <Text style={s.subtitulo} accessibilityRole="header">{fechaLarga(elegido)}{elegido === hoy ? ' · hoy' : ''}</Text>
          {pasos.hayPasos || pasosDia > 0 ? (
            <Text style={s.pasos}>
              {pasosDia > 0 ? `${miles(pasosDia)} pasos ${elegido === hoy ? 'hoy' : 'ese día'}` : elegido > hoy ? '' : 'Sin pasos contados ese día'}
            </Text>
          ) : null}
        </View>
      }
      ListEmptyComponent={<Text style={s.textoLeyenda}>Todavía no tienes hábitos.</Text>}
    />
  );
}

const s = StyleSheet.create({
  lista: { padding: MARGEN, gap: ESPACIO.s, maxWidth: 720, width: '100%', alignSelf: 'center' },
  cabecera: { gap: ESPACIO.m, marginBottom: ESPACIO.xs },
  titulo: { ...TIPO.titular, color: COLORES.texto },
  // Margen de 12 a cada lado: 7 × 48 = 336 dp caben en 360 dp.
  tarjeta: { backgroundColor: COLORES.tarjeta, borderRadius: RADIO.destacada, paddingVertical: ESPACIO.m,
    marginHorizontal: CALENDARIO.margen - MARGEN, gap: ESPACIO.s },
  mes: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: ESPACIO.xs },
  flecha: { width: TOQUE_MIN, height: TOQUE_MIN, alignItems: 'center', justifyContent: 'center' },
  textoFlecha: { ...TIPO.titulo, color: COLORES.texto },
  nombreMes: { ...TIPO.subtitulo, color: COLORES.texto, flex: 1, textAlign: 'center' },
  leyenda: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: ESPACIO.xs },
  punto: { width: 8, height: 8, borderRadius: 4 },
  lleno: { backgroundColor: COLORES.brasa },
  parcial: { borderWidth: 1.5, borderColor: COLORES.brasa, marginLeft: ESPACIO.s },
  textoLeyenda: { ...TIPO.leyenda, color: COLORES.secundario },
  pasos: { ...TIPO.cuerpo, color: COLORES.secundario, marginTop: -ESPACIO.s },
  subtitulo: { ...TIPO.subtitulo, color: COLORES.texto, marginTop: ESPACIO.s },
});
