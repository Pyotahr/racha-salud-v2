import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Aviso } from '../../components/Aviso.tsx';
import { BarraProgreso } from '../../components/BarraProgreso.tsx';
import { DibujoMascota } from '../../components/DibujoMascota.tsx';
import { FilaHabito } from '../../components/FilaHabito.tsx';
import { COLORES, ESPACIO, MARGEN, RADIO, TIPO, TOQUE_MIN } from '../../constants/tema.ts';
import { RECOMENDACION_POR_ID } from '../../data/catalogo.ts';
import { MASCOTAS, NIVEL_MAX, nivelDeConfianza, TEXTO_POSE, poseDeNivel } from '../../data/mascotas.ts';
import { useHabitos } from '../../hooks/useHabitos.tsx';
import { usePasos } from '../../hooks/usePasos.ts';
import { useRequierePerfil } from '../../hooks/useRequierePerfil.ts';
import { useResumenes } from '../../hooks/useResumenes.ts';
import { useSemana } from '../../hooks/useSemana.ts';
import { useTema } from '../../hooks/useTema.tsx';
import type { Habito } from '../../types/habito.ts';
import { fechaLarga } from '../../utils/fechas.ts';
import { conteoDelDia, estaMarcado } from '../../utils/listaDia.ts';
import { miles } from '../../utils/textos.ts';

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

  const hayPasos = useMemo(() => datos.habitos.some(esDePasos), [datos.habitos]);
  const podometro = usePasos(hayPasos);

  // Sin datos.marcas en las dependencias: el manejador queda estable y React.memo deja quietas las otras filas.
  const onAlternar = useCallback((id: string) => {
    const marco = alternar(id, hoy);
    setRecien(r => (marco ? { id, n: (r?.n ?? 0) + 1 } : null));
  }, [alternar, hoy]);
  const onAbrir = useCallback((id: string) => {
    const origen = datos.habitos.find(h => h.id === id)?.origen;
    if (origen) router.push(`/ficha/${origen}`);
  }, [datos.habitos]);
  const irAExplorar = useCallback(() => router.push('/explorar'), []);

  // Derivados del estado: no se guardan.
  const { habitos, marcas } = datos;
  const hechos = useMemo(() => conteoDelDia({ habitos, marcas }, hoy).hechos, [habitos, marcas, hoy]);
  const mejorRacha = useMemo(
    () => datos.habitos.reduce((m, h) => Math.max(m, resumenes[h.id]?.rachaActual ?? 0), 0),
    [datos.habitos, resumenes],
  );
  const activa = datos.mascota.activa;
  const nivel = activa ? nivelDeConfianza(datos.mascota.confianza[activa] ?? 0) : 0;

  const renderItem = useCallback(({ item }: { item: Habito }) => {
    const hecho = estaMarcado(datos.marcas[item.id] ?? [], hoy);
    const sem = semanas[item.id];
    const meta = item.origen ? RECOMENDACION_POR_ID.get(item.origen)?.meta ?? '' : '';
    const lineas = [sem ? `${sem.hechos} de ${sem.meta} esta semana` : '',
      esDePasos(item) && podometro.estado === 'listo' ? `${miles(podometro.pasos)} pasos desde que abriste Hoy` : ''];
    return (
      <FilaHabito id={item.id} nombre={item.nombre} meta={meta} estado={hecho ? 'hecho' : 'vacio'} editable
        etiqueta={`${item.nombre}, ${hecho ? 'hecho hoy. Toca para desmarcar' : 'pendiente. Toca para marcar hecho'}`}
        onAlternar={onAlternar} onAbrir={item.origen ? onAbrir : undefined}
        detalle={lineas.filter(Boolean).join(SALTO)} masDiez={recien?.id === item.id && hecho ? recien.n : undefined} />
    );
  }, [datos.marcas, hoy, semanas, podometro.estado, podometro.pasos, recien, onAlternar, onAbrir]);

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
            <View style={s.heroeDatos} accessible accessibilityLabel={`${mejorRacha} ${mejorRacha === 1 ? 'día seguido' : 'días seguidos'}. ${puntos} puntos`}>
              <Text style={s.cifra}>{mejorRacha}</Text>
              <Text style={s.cifraEt}>{mejorRacha === 1 ? 'día seguido' : 'días seguidos'}</Text>
              <Text style={s.puntos}><Text style={s.tabular}>{miles(puntos)}</Text> puntos</Text>
            </View>
          </View>
          {activa ? (
            <Text style={s.secundario}>
              Tu {MASCOTAS[activa].nombre.toLowerCase()} está {TEXTO_POSE[poseDeNivel(nivel)]} · confianza {nivel} de {NIVEL_MAX}
            </Text>
          ) : null}
          {total > 0 ? (
            <View style={s.progreso}>
              <BarraProgreso valor={hechos / total} color={COLORES.brasa} etiqueta="Hábitos de hoy" />
              <Text style={s.secundario}>{hechos === total ? 'Todo cumplido hoy' : `${hechos} de ${total} hábitos hoy`}</Text>
            </View>
          ) : null}
          {hayPasos && (podometro.estado === 'sin-preguntar' || podometro.estado === 'sin-permiso' || podometro.estado === 'no-disponible') ? (
            <View style={s.tarjeta}>
              <Text style={s.cuerpoFuerte}>Contar tus pasos</Text>
              {podometro.estado === 'sin-preguntar' ? (
                <>
                  <Text style={s.secundario}>Con tu permiso, el contador de pasos del teléfono suma tus pasos mientras miras esta pantalla. No usa el GPS ni corre en segundo plano.</Text>
                  <Pressable onPress={podometro.pedirPermiso} accessibilityRole="button" style={s.enlace}>
                    <Text style={[s.textoEnlace, { color: p.acento }]}>Permitir contar pasos</Text>
                  </Pressable>
                </>
              ) : (
                <Text style={s.secundario}>
                  {podometro.estado === 'sin-permiso'
                    ? 'Sin permiso para contar pasos. Puedes activarlo en los ajustes del teléfono o marcar el hábito a mano.'
                    : 'Este teléfono no tiene contador de pasos. Marca el hábito a mano.'}
                </Text>
              )}
            </View>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        <Aviso titulo="Todavía no tienes hábitos" texto="Elige uno y márcalo cada día que lo cumplas." accion="Elegir un hábito" onAccion={irAExplorar} />
      }
      ListFooterComponent={total > 0 ? (
        <Pressable onPress={irAExplorar} accessibilityRole="button" style={s.enlace}>
          <Text style={[s.textoEnlace, { color: p.acento }]}>Agregar otro hábito</Text>
        </Pressable>
      ) : undefined}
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
  cuerpoFuerte: { ...TIPO.cuerpoFuerte, color: COLORES.texto },
  tarjeta: { backgroundColor: COLORES.tarjeta, borderRadius: RADIO.tarjeta, padding: ESPACIO.l, gap: ESPACIO.s },
  enlace: { minHeight: TOQUE_MIN, justifyContent: 'center' },
  textoEnlace: { ...TIPO.cuerpoFuerte, textDecorationLine: 'underline' },
});
