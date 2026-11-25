import { memo, useCallback, useState } from 'react';
import { PUNTOS_HITO } from '../../utils/hitos.ts';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../components/Texto.tsx';
import { Aviso } from '../../components/Aviso.tsx';
import { DibujoMascota } from '../../components/DibujoMascota.tsx';
import { BORDE, COLORES, ESPACIO, MARGEN, ORDEN_TEMAS, RADIO, TEMAS, TIPO, type TemaId } from '../../constants/tema.ts';
import { MASCOTAS, NIVEL_MAX, ORDEN_MASCOTAS, nivelDeConfianza, type MascotaId } from '../../data/mascotas.ts';
import { useHabitos } from '../../hooks/useHabitos.tsx';
import { useRequierePerfil } from '../../hooks/useRequierePerfil.ts';
import { useTema } from '../../hooks/useTema.tsx';
import { PUNTOS_MARCA, PUNTOS_SEMANA } from '../../utils/puntos.ts';
import { miles } from '../../utils/textos.ts';
import { itemMascota, itemTema, posee } from '../../utils/tienda.ts';

/**
 * Tienda (sección 5.4): temas de color y mascotas, con puntos derivados. Sin rankings ni comparación con otras
 * personas, sin castigos; la app funciona igual si la persona nunca entra aquí (Yfantidou 2021: premios con cautela).
 */
export default function TiendaScreen() {
  const { estado, error, datos, puntos, obtener, reintentar } = useHabitos();
  const p = useTema();
  const faltaPerfil = useRequierePerfil();
  const [mensaje, setMensaje] = useState<string | null>(null);

  // Un solo camino: si es suyo lo usa; si no, lo compra y lo usa (en una sola actualización del estado).
  const tocar = useCallback((item: string, enUso: string, comprado: string) => {
    const yaEra = posee(datos, item);
    const motivo = obtener(item);
    setMensaje(motivo ?? (yaEra ? enUso : comprado));
  }, [datos, obtener]);
  const tocarTema = useCallback((id: TemaId) =>
    tocar(itemTema(id), `Tema ${TEMAS[id].nombre} en uso.`, `Compraste el tema ${TEMAS[id].nombre}.`), [tocar]);
  const tocarMascota = useCallback((id: MascotaId) =>
    tocar(itemMascota(id), `${MASCOTAS[id].nombre} te acompaña en Hoy.`, `¡${MASCOTAS[id].nombre} llegó! Te acompaña en Hoy.`), [tocar]);

  if (estado === 'error') {
    return <Aviso tono="error" titulo="No pudimos leer tus datos" texto={error ?? undefined} accion="Reintentar" onAccion={reintentar} />;
  }
  if (estado !== 'listo' || faltaPerfil) return <Aviso cargando titulo="Abriendo la tienda…" />;

  return (
    <ScrollView contentContainerStyle={s.contenido}>
      <Text style={s.titulo} accessibilityRole="header">Tienda</Text>
      <View style={s.saldo} accessible accessibilityLabel={`${puntos} puntos para canjear`}>
        <Text style={s.cifra}>{miles(puntos)}</Text>
        <Text style={s.cuerpo}>puntos para canjear</Text>
      </View>
      <Text style={s.secundario}>
        Ganas {PUNTOS_MARCA} por cada hábito cumplido, {PUNTOS_SEMANA} por cada semana que llegas a tu meta y {PUNTOS_HITO} por cada hito de 7, 14 y 30 días seguidos. Nunca los pierdes por fallar un día.
      </Text>
      {mensaje ? <Text style={[s.cuerpo, { color: p.acento }]} accessibilityLiveRegion="polite">{mensaje}</Text> : null}

      <Text style={s.subtitulo} accessibilityRole="header">Temas de color</Text>
      <View style={s.rejilla}>
        {ORDEN_TEMAS.map(id => (
          <ItemTema key={id} id={id} enUso={datos.tema === id} tuyo={posee(datos, itemTema(id))} puntos={puntos} onPress={tocarTema} />
        ))}
      </View>

      <Text style={s.subtitulo} accessibilityRole="header">Mascotas</Text>
      <View style={s.rejilla}>
        {ORDEN_MASCOTAS.map(id => (
          <ItemMascota key={id} id={id} activa={datos.mascota.activa === id} tuya={posee(datos, itemMascota(id))}
            nivel={nivelDeConfianza(datos.mascota.confianza[id] ?? 0)} puntos={puntos} acento={p.acento} onPress={tocarMascota} />
        ))}
        <View style={[s.item, s.pronto]} accessible accessibilityRole="image" accessibilityLabel="Pronto saldrán más mascotas">
          <Text style={s.interroga}>?</Text>
          <Text style={s.nombre}>Pronto saldrán más</Text>
        </View>
      </View>
    </ScrollView>
  );
}

interface PropsTema { id: TemaId; enUso: boolean; tuyo: boolean; puntos: number; onPress: (id: TemaId) => void }

const ItemTema = memo(function ItemTema({ id, enUso, tuyo, puntos, onPress }: PropsTema) {
  const t = TEMAS[id];
  const falta = t.precio - puntos;
  const estado = enUso ? 'En uso' : tuyo ? 'Tuyo · tocar para usar' : `${t.precio} puntos`;
  return (
    <Pressable onPress={() => onPress(id)} accessibilityRole="button" accessibilityState={{ selected: enUso }}
      accessibilityLabel={`Tema ${t.nombre}, ${estado}${!tuyo && falta > 0 ? `, te faltan ${falta}` : ''}`}
      style={({ pressed }) => [s.item, enUso && { borderColor: t.acento }, pressed && { opacity: 0.8 }]}>
      <View style={[s.muestra, { backgroundColor: t.acento }]} />
      <Text style={s.nombre}>{t.nombre}</Text>
      <Text style={[s.precio, enUso && { color: t.acento }]}>{estado}</Text>
      {!tuyo && falta > 0 ? <Text style={s.falta}>Te faltan {falta}</Text> : null}
    </Pressable>
  );
});

interface PropsMascota { id: MascotaId; activa: boolean; tuya: boolean; nivel: number; puntos: number; acento: string; onPress: (id: MascotaId) => void }

const ItemMascota = memo(function ItemMascota({ id, activa, tuya, nivel, puntos, acento, onPress }: PropsMascota) {
  const m = MASCOTAS[id];
  const falta = m.precio - puntos;
  const estado = activa ? `Contigo · confianza ${nivel}/${NIVEL_MAX}` : tuya ? `Tuya · confianza ${nivel}/${NIVEL_MAX}` : `${m.precio} puntos`;
  return (
    <Pressable onPress={() => onPress(id)} accessibilityRole="button" accessibilityState={{ selected: activa }}
      accessibilityLabel={`${m.nombre}, ${estado}${!tuya && falta > 0 ? `, te faltan ${falta}` : ''}`}
      style={({ pressed }) => [s.item, activa && { borderColor: acento }, pressed && { opacity: 0.8 }]}>
      <DibujoMascota id={id} nivel={tuya ? nivel : 0} acento={acento} tam={88} />
      <Text style={s.nombre}>{m.nombre}</Text>
      <Text style={[s.precio, activa && { color: acento }]}>{estado}</Text>
      {!tuya && falta > 0 ? <Text style={s.falta}>Te faltan {falta}</Text> : null}
    </Pressable>
  );
});

const s = StyleSheet.create({
  contenido: { padding: MARGEN, gap: ESPACIO.m, maxWidth: 720, width: '100%', alignSelf: 'center' },
  titulo: { ...TIPO.titular, color: COLORES.texto },
  subtitulo: { ...TIPO.subtitulo, color: COLORES.texto, marginTop: ESPACIO.s },
  cuerpo: { ...TIPO.cuerpo, color: COLORES.texto },
  secundario: { ...TIPO.secundario, color: COLORES.secundario },
  saldo: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', gap: ESPACIO.s, backgroundColor: COLORES.tarjeta,
    borderRadius: RADIO.destacada, padding: ESPACIO.l },
  cifra: { ...TIPO.cifra, color: COLORES.brasa },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: ESPACIO.s },
  item: { flexGrow: 1, flexBasis: 140, minHeight: 48, alignItems: 'center', gap: ESPACIO.xs, padding: ESPACIO.m,
    backgroundColor: COLORES.tarjeta, borderRadius: RADIO.tarjeta, borderWidth: BORDE.seleccion, borderColor: COLORES.tarjeta },
  muestra: { width: 40, height: 40, borderRadius: 20 },
  nombre: { ...TIPO.cuerpoFuerte, color: COLORES.texto, textAlign: 'center' },
  precio: { ...TIPO.secundario, color: COLORES.secundario, textAlign: 'center' },
  falta: { ...TIPO.leyenda, color: COLORES.atenuado, textAlign: 'center' },
  pronto: { justifyContent: 'center', borderStyle: 'dashed', borderColor: COLORES.borde },
  interroga: { ...TIPO.titular, color: COLORES.atenuado },
});
