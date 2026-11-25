import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../components/Texto.tsx';
import { Aviso } from '../../components/Aviso.tsx';
import { BarraProgreso } from '../../components/BarraProgreso.tsx';
import { DibujoMascota } from '../../components/DibujoMascota.tsx';
import { FilaHabito } from '../../components/FilaHabito.tsx';
import { TarjetaPasos } from '../../components/TarjetaPasos.tsx';
import { COLORES, ESPACIO, MARGEN, RADIO, TIPO, TOQUE_MIN } from '../../constants/tema.ts';
import { RECOMENDACION_POR_ID } from '../../data/catalogo.ts';
import { diasParaSiguiente, MASCOTAS, NIVEL_MAX, nivelDeConfianza, TEXTO_POSE, poseDeNivel } from '../../data/mascotas.ts';
import { useHabitos } from '../../hooks/useHabitos.tsx';
import { usePasos } from '../../hooks/usePasos.tsx';
import { useRequierePerfil } from '../../hooks/useRequierePerfil.ts';
import { useResumenes } from '../../hooks/useResumenes.ts';
import { useSemana } from '../../hooks/useSemana.ts';
import { useTema } from '../../hooks/useTema.tsx';
import type { Habito } from '../../types/habito.ts';
import { fechaLarga } from '../../utils/fechas.ts';
import { conteoDelDia, estaMarcado } from '../../utils/listaDia.ts';
import { miles } from '../../utils/textos.ts';
import { rutaDeHabito } from '../../utils/habitoPropio.ts';
import { hitoAlMarcar, PUNTOS_HITO } from '../../utils/hitos.ts';
import { rachaActualOrdenada } from '../../utils/rachas.ts';

const esDePasos = (h: Habito) => !!h.origen && RECOMENDACION_POR_ID.get(h.origen)?.unidad === 'pasos';
const SALTO = String.fromCharCode(10);

export default function HoyScreen() {
  const { estado, error, datos, hoy, puntos, alternar, reintentar } = useHabitos();
  const p = useTema();
  const faltaPerfil = useRequierePerfil();
  const resumenes = useResumenes(datos, hoy);
  const semanas = useSemana(datos, hoy);
  // Para el "+10": el último hábito marcado en esta visita (se monta una vez por marca).
  const [recien, setRecien] = useState<{ id: string; n: number } | null>(null);


  const podometro = usePasos();
  const { hayPasos } = podometro;
  const pasosHoy = podometro.pasosDe(hoy);

  // Sin datos.marcas en las dependencias: el manejador queda estable y React.memo deja quietas las otras filas.
  const onAlternar = useCallback((id: string) => {
    const marco = alternar(id, hoy);
    setRecien(r => (marco ? { id, n: (r?.n ?? 0) + 1 } : null));
  }, [alternar, hoy]);
  const onAbrir = useCallback((id: string) => {
    const h = datos.habitos.find(x => x.id === id);
    if (h) router.push(rutaDeHabito(h));
  }, [datos.habitos]);
  const irAExplorar = useCallback(() => router.push('/explorar'), []);
  const irANuevo = useCallback(() => router.push('/nuevo'), []);

  // Derivados del estado: no se guardan.
  const { habitos, marcas } = datos;
  const hechos = useMemo(() => conteoDelDia({ habitos, marcas }, hoy).hechos, [habitos, marcas, hoy]);
  const mejorRacha = useMemo(
    () => datos.habitos.reduce((m, h) => Math.max(m, resumenes[h.id]?.rachaActual ?? 0), 0),
    [datos.habitos, resumenes],
  );
  // Hito recién alcanzado (7, 14 o 30 días seguidos) con el último toque: derivado, no se guarda.
  const hito = useMemo(() => {
    if (!recien) return null;
    const m = marcas[recien.id] ?? [];
    const dias = estaMarcado(m, hoy) ? hitoAlMarcar(rachaActualOrdenada(m, hoy)) : null;
    const nombre = habitos.find(h => h.id === recien.id)?.nombre ?? '';
    return dias ? { nombre, dias } : null;
  }, [recien, marcas, habitos, hoy]);
  const activa = datos.mascota.activa;
  const nivel = activa ? nivelDeConfianza(datos.mascota.confianza[activa] ?? 0) : 0;
  // Cuánto falta para el siguiente nivel (QA, hallazgo 11: "confianza 0 de 5" no decía cuánto faltaba).
  const faltan = activa ? diasParaSiguiente(datos.mascota.confianza[activa] ?? 0) : null;

  const renderItem = useCallback(({ item }: { item: Habito }) => {
    const hecho = estaMarcado(datos.marcas[item.id] ?? [], hoy);
    const sem = semanas[item.id];
    const meta = item.origen ? RECOMENDACION_POR_ID.get(item.origen)?.meta ?? '' : 'Hábito propio';
    const r = resumenes[item.id];
    const lineas = [sem ? `${sem.hechos} de ${sem.meta} esta semana` : '',
      r ? `Racha ${r.rachaActual} · máxima ${r.rachaMaxima}` : '',
      esDePasos(item) && podometro.estado === 'listo' ? `${miles(pasosHoy)} pasos hoy` : ''];
    return (
      <FilaHabito id={item.id} nombre={item.nombre} meta={meta} estado={hecho ? 'hecho' : 'vacio'} editable
        etiqueta={`${item.nombre}, ${hecho ? 'hecho hoy. Toca para desmarcar' : 'pendiente. Toca para marcar hecho'}`}
        onAlternar={onAlternar} onAbrir={onAbrir}
        detalle={lineas.filter(Boolean).join(SALTO)} masDiez={recien?.id === item.id && hecho ? recien.n : undefined} />
    );
  }, [datos.marcas, hoy, semanas, resumenes, podometro.estado, pasosHoy, recien, onAlternar, onAbrir]);

  if (estado === 'cargando') return <Aviso cargando titulo="Recuperando tus hábitos…" />;
  if (estado === 'error') {
    return <Aviso tono="error" titulo="No pudimos leer tus datos" texto={error ?? undefined} accion="Reintentar" onAccion={reintentar} />;
  }
  if (faltaPerfil) return <Aviso cargando titulo="Preparando tu inicio…" />;

  const total = datos.habitos.length;

  return (
    <FlatList
      data={datos.habitos}
      keyExtractor={h => h.id}
      contentContainerStyle={s.lista}
      renderItem={renderItem}
      ListHeaderComponent={
        <View style={s.cabecera}>
          <Text style={s.fecha}>{fechaLarga(hoy)}</Text>
          <Text style={s.titulo} accessibilityRole="header">Hoy</Text>
          {/* La racha (brasa) y la mascota son lo único grande (reglas de la F2). */}
          <View style={s.heroe}>
            {activa ? <DibujoMascota id={activa} nivel={nivel} acento={p.acento} tam={112} /> : null}
            <View style={s.heroeDatos} accessible accessibilityLabel={`${mejorRacha} ${mejorRacha === 1 ? 'día seguido' : 'días seguidos'}. ${puntos} puntos${hayPasos && podometro.estado === 'listo' ? `. ${pasosHoy} pasos hoy` : ''}`}>
              <Text style={s.cifra}>{mejorRacha}</Text>
              <Text style={s.cifraEt}>{mejorRacha === 1 ? 'día seguido' : 'días seguidos'}</Text>
              <Text style={s.puntos}><Text style={s.tabular}>{miles(puntos)}</Text> puntos</Text>
              {hayPasos && podometro.estado === 'listo' ? (
                <Text style={s.puntos}><Text style={s.tabular}>{miles(pasosHoy)}</Text> pasos hoy</Text>
              ) : null}
            </View>
          </View>
          {activa ? (
            <Text style={s.secundario}>
              Tu {MASCOTAS[activa].nombre.toLowerCase()} está {TEXTO_POSE[poseDeNivel(nivel)]} · confianza {nivel} de {NIVEL_MAX}
              {faltan !== null ? ` · ${faltan === 1 ? 'falta 1 día cumplido' : `faltan ${faltan} días cumplidos`} para subir` : ''}
            </Text>
          ) : null}
          {total > 0 ? (
            <View style={s.progreso}>
              <BarraProgreso valor={hechos / total} color={COLORES.brasa} etiqueta="Hábitos de hoy" />
              <Text style={s.secundario}>{hechos === total ? 'Todo cumplido hoy' : `${hechos} de ${total} hábitos hoy`}</Text>
            </View>
          ) : null}
          {hito ? (
            <View style={[s.tarjeta, s.hito]} accessibilityLiveRegion="polite">
              <Text style={s.hitoTitulo}>¡{hito.dias} días seguidos!</Text>
              <Text style={s.cuerpo}>Llevas {hito.dias} días con «{hito.nombre}». Ganaste {PUNTOS_HITO} puntos extra.</Text>
            </View>
          ) : null}
          {total > 0 && hechos === 0 ? (
            <Text style={s.pista}>Toca el círculo de un hábito cuando lo cumplas hoy.</Text>
          ) : null}
          {hayPasos ? <TarjetaPasos estado={podometro.estado} pedirPermiso={podometro.pedirPermiso} /> : null}
        </View>
      }
      ListEmptyComponent={
        <Aviso titulo="Todavía no tienes hábitos" texto="Elige uno y márcalo cada día que lo cumplas." accion="Elegir un hábito" onAccion={irAExplorar} />
      }
      ListFooterComponent={
        <View>
          {total > 0 ? (
            <Pressable onPress={irAExplorar} accessibilityRole="button" style={s.enlace}>
              <Text style={[s.textoEnlace, { color: p.acento }]}>Agregar un hábito recomendado</Text>
            </Pressable>
          ) : null}
          <Pressable onPress={irANuevo} accessibilityRole="button" style={s.enlace}>
            <Text style={[s.textoEnlace, { color: p.acento }]}>Crear mi propio hábito</Text>
          </Pressable>
        </View>
      }
    />
  );
}

const s = StyleSheet.create({
  lista: { padding: MARGEN, gap: ESPACIO.s, maxWidth: 720, width: '100%', alignSelf: 'center' },
  cabecera: { gap: ESPACIO.s, marginBottom: ESPACIO.s },
  fecha: { ...TIPO.secundario, color: COLORES.secundario },
  titulo: { ...TIPO.titular, color: COLORES.texto },
  heroe: { flexDirection: 'row', alignItems: 'center', gap: ESPACIO.s, backgroundColor: COLORES.tarjeta,
    borderRadius: RADIO.destacada, paddingVertical: ESPACIO.m, paddingHorizontal: ESPACIO.l },
  heroeDatos: { flex: 1 },
  cifra: { ...TIPO.cifra, color: COLORES.brasa },
  cifraEt: { ...TIPO.cuerpo, color: COLORES.texto },
  puntos: { ...TIPO.secundario, color: COLORES.secundario, marginTop: ESPACIO.s },
  tabular: { fontVariant: ['tabular-nums'], color: COLORES.texto, fontWeight: '600' },
  progreso: { gap: ESPACIO.xs },
  secundario: { ...TIPO.secundario, color: COLORES.secundario },
  pista: { ...TIPO.cuerpo, color: COLORES.texto },
  cuerpoFuerte: { ...TIPO.cuerpoFuerte, color: COLORES.texto },
  cuerpo: { ...TIPO.cuerpo, color: COLORES.texto },
  hito: { borderWidth: 1.5, borderColor: COLORES.brasa },
  hitoTitulo: { ...TIPO.subtitulo, color: COLORES.brasa },
  tarjeta: { backgroundColor: COLORES.tarjeta, borderRadius: RADIO.tarjeta, padding: ESPACIO.l, gap: ESPACIO.s },
  enlace: { minHeight: TOQUE_MIN, justifyContent: 'center' },
  textoEnlace: { ...TIPO.cuerpoFuerte, textDecorationLine: 'underline' },
});
