import { useFocusEffect } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Campo } from '../../components/Campo.tsx';
import { SelectorLetra } from '../../components/SelectorLetra.tsx';
import { Text } from '../../components/Texto.tsx';
import { Aviso } from '../../components/Aviso.tsx';
import { BotonPrincipal } from '../../components/BotonPrincipal.tsx';
import { FormularioCuenta } from '../../components/FormularioCuenta.tsx';
import { ListaCondiciones } from '../../components/ListaCondiciones.tsx';
import { TarjetaOpcion } from '../../components/TarjetaOpcion.tsx';
import { COLORES, ESPACIO, MARGEN, RADIO, TIPO, TOQUE_MIN } from '../../constants/tema.ts';
import { AVISO_MEDICO } from '../../data/catalogo.ts';
import { useCuenta, type EstadoNube } from '../../hooks/useCuenta.tsx';
import { useHabitos } from '../../hooks/useHabitos.tsx';
import { useRequierePerfil } from '../../hooks/useRequierePerfil.ts';
import { useTema } from '../../hooks/useTema.tsx';
import type { CondicionId } from '../../types/catalogo.ts';
import { formatearMs } from '../../utils/medicion.ts';
import { METAS } from '../../utils/migracion.ts';

const TEXTO_NUBE: Record<EstadoNube, string> = {
  'sin-cuenta': 'Sin cuenta: todo queda en este teléfono.',
  sincronizando: 'Sincronizando…',
  'al-dia': 'Respaldo al día.',
  pendiente: 'Cambios por subir.',
  error: 'No se pudo sincronizar.',
};

export default function PerfilScreen() {
  const { estado, error, datos, msCarga, cambiarPerfil, leerToques, cargarDemo, reintentar } = useHabitos();
  const { sesion, estadoNube, mensajeNube, cerrarSesion, borrarCuentaYDatos, sincronizarAhora, leerSincronizaciones } = useCuenta();
  const p = useTema();
  const faltaPerfil = useRequierePerfil();
  const [medicion, setMedicion] = useState(() => ({ toques: leerToques(), sync: leerSincronizaciones() }));
  const [borrando, setBorrando] = useState(false);
  const [demo, setDemo] = useState(false);
  const [clave, setClave] = useState('');
  const [mensaje, setMensaje] = useState<string | null>(null);

  // Las mediciones viven en referencias (no redibujan al medir): se leen al enfocar Perfil.
  useFocusEffect(useCallback(() => {
    setMedicion({ toques: leerToques(), sync: leerSincronizaciones() });
  }, [leerToques, leerSincronizaciones]));

  const perfil = datos.perfil;
  const cambiarCondiciones = useCallback((condiciones: CondicionId[]) => cambiarPerfil({ condiciones }), [cambiarPerfil]);
  const elegirMeta = useCallback((id: string) => cambiarPerfil({ metaSemanal: Number(id) }), [cambiarPerfil]);

  const salir = useCallback(async () => {
    const e = await cerrarSesion();
    setMensaje(e ?? 'Sesión cerrada. Tus datos siguen en este teléfono.');
  }, [cerrarSesion]);

  const borrarTodo = useCallback(async () => {
    const e = await borrarCuentaYDatos(sesion ? clave : undefined);
    if (e) { setMensaje(e); return; }
    setBorrando(false);
    setClave('');
  }, [borrarCuentaYDatos, sesion, clave]);

  if (estado === 'error') {
    return <Aviso tono="error" titulo="No pudimos leer tus datos" texto={error ?? undefined} accion="Reintentar" onAccion={reintentar} />;
  }
  if (estado !== 'listo' || faltaPerfil || !perfil) return <Aviso cargando titulo="Cargando tu perfil…" />;

  const t = medicion.toques;
  const sync = medicion.sync;

  return (
    <ScrollView contentContainerStyle={s.contenido} keyboardShouldPersistTaps="handled">
      <Text style={s.titulo} accessibilityRole="header">Perfil</Text>

      <Seccion titulo="Tu nombre o apodo">
        <Campo defaultValue={perfil.nombre} onEndEditing={e => cambiarPerfil({ nombre: e.nativeEvent.text.trim().slice(0, 40) })}
          accessibilityLabel="Tu nombre o apodo" maxLength={40} />
      </Seccion>

      <Seccion titulo="Tamaño de letra">
        <Text style={s.secundario}>Se suma a la letra del teléfono, con un tope para que nada se corte.</Text>
        <SelectorLetra />
      </Seccion>

      <Seccion titulo="Cuenta y respaldo">
        {sesion ? (
          <>
            <Text style={s.cuerpo}>{sesion.correo}</Text>
            <Text style={s.secundario} accessibilityLiveRegion="polite">{TEXTO_NUBE[estadoNube]}{mensajeNube ? ` ${mensajeNube}` : ''}</Text>
            {/* Siempre visible: si aparecía y desaparecía con el estado, la pantalla saltaba y el siguiente
                toque caía en otra opción (QA en el teléfono, hallazgo 6). */}
            <BotonPrincipal texto="Sincronizar ahora" secundario onPress={sincronizarAhora} />
            <BotonPrincipal texto="Cerrar sesión" secundario onPress={salir} />
          </>
        ) : (
          <>
            <Text style={s.secundario}>{TEXTO_NUBE['sin-cuenta']} Crea una cuenta para respaldar y pasar tus hábitos a otro teléfono: se sube lo que ya tienes.</Text>
            <FormularioCuenta />
          </>
        )}
      </Seccion>

      <Seccion titulo="Tu condición (dato sensible)">
        <Text style={s.secundario}>Se usa solo para elegir recomendaciones. Se guarda en este teléfono{perfil.subirCondicion ? ' y en Firebase (Google Cloud)' : ''}.</Text>
        <TarjetaOpcion id="consentimiento" texto="Acepto que se use para elegir mis recomendaciones" seleccionada={perfil.consentimientoSalud}
          // Retirar el consentimiento borra las condiciones sensibles y deja de subirlas (normalizarPerfil, en el hook).
          onPress={() => cambiarPerfil({ consentimientoSalud: !perfil.consentimientoSalud })} />
        <TarjetaOpcion id="subir" texto="También guardarla en la nube" etiqueta="Si no, queda solo en este teléfono"
          seleccionada={perfil.subirCondicion} onPress={() => { if (perfil.consentimientoSalud) cambiarPerfil({ subirCondicion: !perfil.subirCondicion }); }} />
        {perfil.consentimientoSalud
          ? <ListaCondiciones seleccion={perfil.condiciones} onCambiar={cambiarCondiciones} />
          : <Text style={s.secundario}>Para elegir tu condición, primero acepta su uso arriba. Mientras tanto ves recomendaciones generales.</Text>}
      </Seccion>

      <Seccion titulo="Meta semanal">
        <Text style={s.secundario}>Es la meta de tus hábitos propios y la sugerencia al crearlos. Los hábitos recomendados siguen la frecuencia de su estudio (la ves en su ficha).</Text>
        <View style={s.lista}>
          {METAS.map(n => (
            <TarjetaOpcion key={n} id={String(n)} rol="radio" texto={`${n} días`} seleccionada={perfil.metaSemanal === n} onPress={elegirMeta} />
          ))}
        </View>
      </Seccion>

      <Seccion titulo="Datos y medición">
        <Text style={s.secundario}>Lógica de cada toque (marcar y recalcular rachas y puntos), sin contar el dibujo en pantalla.</Text>
        <Dato etiqueta="Lectura al abrir" valor={msCarga === null ? '—' : formatearMs(msCarga)} />
        <Dato etiqueta="Último toque" valor={t.ultimo === null ? '—' : formatearMs(t.ultimo)} />
        <Dato etiqueta={`Mediana (${t.n} toques)`} valor={t.n ? formatearMs(t.mediana) : '—'} />
        <Dato etiqueta="p95" valor={t.n ? formatearMs(t.p95) : '—'} />
        <Dato etiqueta={`Subida a la nube (mediana de ${sync.n})`} valor={sync.n ? formatearMs(sync.mediana) : '—'} />
        <Dato etiqueta="Marcas guardadas" valor={String(Object.values(datos.marcas).reduce((n, m) => n + m.length, 0))} />
        {sesion ? (
          <Text style={s.leyenda}>Los datos de prueba solo se ofrecen sin cuenta, para no mezclarlos con tu respaldo.</Text>
        ) : demo ? (
          <>
            <Text style={s.cuerpo}>Se reemplazan tus hábitos y sus marcas por 5 de prueba con 730 días. No se puede deshacer.</Text>
            <BotonPrincipal texto="Sí, cargar datos de prueba" onPress={() => { cargarDemo(); setDemo(false); }} />
            <BotonPrincipal texto="Cancelar" secundario onPress={() => setDemo(false)} />
          </>
        ) : (
          <>
            <BotonPrincipal texto="Cargar 2 años de datos de prueba" secundario onPress={() => setDemo(true)} />
            <Text style={s.leyenda}>Para medir con volumen real (unas 2.500 marcas).</Text>
          </>
        )}
      </Seccion>

      <Seccion titulo="Borrar mi cuenta y mis datos">
        {borrando ? (
          <>
            <Text style={s.cuerpo}>Se borran tus hábitos, marcas, puntos y compras de este teléfono{sesion ? ', tu documento en la nube y tu cuenta' : ''}. No se puede deshacer.</Text>
            {sesion ? (
              <Campo value={clave} onChangeText={setClave} secureTextEntry accessibilityLabel="Tu contraseña, para confirmar"
                placeholder="Tu contraseña, para confirmar" />
            ) : null}
            <BotonPrincipal texto="Sí, borrar todo" onPress={borrarTodo} deshabilitado={!!sesion && clave.length < 6} />
            <BotonPrincipal texto="Cancelar" secundario onPress={() => setBorrando(false)} />
          </>
        ) : (
          <Pressable onPress={() => setBorrando(true)} accessibilityRole="button" style={s.enlace}>
            <Text style={[s.textoEnlace, { color: COLORES.error }]}>Borrar mi cuenta y mis datos</Text>
          </Pressable>
        )}
      </Seccion>

      {mensaje ? <Text style={[s.secundario, { color: p.acento }]} accessibilityLiveRegion="polite">{mensaje}</Text> : null}
      <Text style={s.leyenda}>{AVISO_MEDICO}</Text>
    </ScrollView>
  );
}

function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <View style={s.tarjeta}>
      <Text style={s.subtitulo} accessibilityRole="header">{titulo}</Text>
      {children}
    </View>
  );
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <View style={s.dato} accessible accessibilityLabel={`${etiqueta}: ${valor}`}>
      <Text style={[s.secundario, { flex: 1 }]}>{etiqueta}</Text>
      <Text style={s.valor}>{valor}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  contenido: { padding: MARGEN, gap: ESPACIO.m, maxWidth: 720, width: '100%', alignSelf: 'center' },
  titulo: { ...TIPO.titular, color: COLORES.texto },
  subtitulo: { ...TIPO.subtitulo, color: COLORES.texto },
  cuerpo: { ...TIPO.cuerpo, color: COLORES.texto },
  secundario: { ...TIPO.secundario, color: COLORES.secundario },
  leyenda: { ...TIPO.leyenda, color: COLORES.atenuado },
  tarjeta: { backgroundColor: COLORES.tarjeta, borderRadius: RADIO.tarjeta, padding: ESPACIO.l, gap: ESPACIO.s },
  lista: { gap: ESPACIO.s },
  dato: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: ESPACIO.s, minHeight: 32 },
  valor: { ...TIPO.cuerpoFuerte, color: COLORES.texto, fontVariant: ['tabular-nums'] },
  enlace: { minHeight: TOQUE_MIN, justifyContent: 'center' },
  textoEnlace: { ...TIPO.cuerpoFuerte, textDecorationLine: 'underline' },
});
