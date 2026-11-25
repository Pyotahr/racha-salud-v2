import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Campo } from '../components/Campo.tsx';
import { Text } from '../components/Texto.tsx';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BotonPrincipal } from '../components/BotonPrincipal.tsx';
import { CabeceraPaso } from '../components/CabeceraPaso.tsx';
import { DegradadoEstatico } from '../components/DegradadoEstatico.tsx';
import { DibujoMascota } from '../components/DibujoMascota.tsx';
import { FormularioCuenta } from '../components/FormularioCuenta.tsx';
import { ListaCondiciones } from '../components/ListaCondiciones.tsx';
import { MantenPulsado } from '../components/MantenPulsado.tsx';
import { SelectorLetra } from '../components/SelectorLetra.tsx';
import { TarjetaOpcion } from '../components/TarjetaOpcion.tsx';
import { BORDE, COLORES, ESPACIO, MARGEN, MARGEN_BOTON, RADIO, TIPO } from '../constants/tema.ts';
import { AVISO_MEDICO, CONDICION_POR_ID, DIAS_SEMANA_POR_DEFECTO } from '../data/catalogo.ts';
import { MASCOTAS, ORDEN_MASCOTAS, type MascotaId } from '../data/mascotas.ts';
import { useCuenta } from '../hooks/useCuenta.tsx';
import { useHabitos } from '../hooks/useHabitos.tsx';
import { useTema } from '../hooks/useTema.tsx';
import type { CondicionId } from '../types/catalogo.ts';
import { claveDe } from '../utils/fechas.ts';
import { METAS } from '../utils/migracion.ts';
import { recomendar } from '../utils/recomendaciones.ts';

const PASOS = 6;
const ETIQUETA_META: Record<number, string> = { 3: 'Para empezar suave', [DIAS_SEMANA_POR_DEFECTO]: 'Sugerido' };
const MAX_PRESELECCION = 3;
const MAX_VISIBLES = 6;

/**
 * Onboarding (sección 5.1): bienvenida con aviso médico → cuenta (o seguir sin cuenta) → condiciones con
 * consentimiento explícito (Ley 21.719) → meta semanal → plan y primera mascota gratis → compromiso.
 * Termina con router.replace('/'): "atrás" no vuelve aquí.
 */
export default function OnboardingScreen() {
  const { datos, completarOnboarding } = useHabitos();
  const { sesion } = useCuenta();
  const p = useTema();
  const insets = useSafeAreaInsets();
  const [paso, setPaso] = useState(0);
  const [nombre, setNombre] = useState('');
  const [condiciones, setCondiciones] = useState<CondicionId[]>([]);
  const [consentimiento, setConsentimiento] = useState(false);
  const [subirCondicion, setSubirCondicion] = useState(false);
  const [meta, setMeta] = useState(DIAS_SEMANA_POR_DEFECTO);
  const [mascota, setMascota] = useState<MascotaId>('pastor');
  const [elegidos, setElegidos] = useState<ReadonlySet<string> | null>(null);
  // Se eligió una condición sensible sin aceptar el consentimiento y se tocó Continuar: se pregunta en el pie.
  const [preguntando, setPreguntando] = useState(false);

  // Al terminar, o si inicia sesión con una cuenta que ya tenía perfil (la sincronización lo trae), sale a Hoy.
  useEffect(() => {
    if (datos.perfil) router.replace('/');
  }, [datos.perfil]);

  const sensibles = condiciones.some(c => c !== 'general');
  const candidatos = useMemo(
    () => recomendar(sensibles && !consentimiento ? [] : condiciones).filter(r => r.tipo === 'habito').slice(0, MAX_VISIBLES),
    [condiciones, consentimiento, sensibles],
  );
  // Los que traen nota de seguridad no se preseleccionan: se eligen después de leer su ficha.
  const seleccion = useMemo(
    () => elegidos ?? new Set(candidatos.filter(r => !r.notaSeguridad).slice(0, MAX_PRESELECCION).map(r => r.id)),
    [elegidos, candidatos],
  );

  const atras = useCallback(() => setPaso(n => Math.max(0, n - 1)), []);
  const siguiente = useCallback(() => setPaso(n => Math.min(PASOS - 1, n + 1)), []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (paso === 0) return false;
      atras();
      return true;
    });
    return () => sub.remove();
  }, [paso, atras]);

  const cambiarCondiciones = useCallback((c: CondicionId[]) => { setCondiciones(c); setElegidos(null); setPreguntando(false); }, []);
  const elegirMeta = useCallback((id: string) => setMeta(Number(id)), []);
  const alternarHabito = useCallback((id: string) => {
    setElegidos(prev => {
      const s = new Set(prev ?? seleccion);
      if (s.has(id)) s.delete(id); else s.add(id);
      return s;
    });
  }, [seleccion]);

  const terminar = useCallback(() => {
    // Sin consentimiento, las condiciones sensibles no se guardan (solo "general").
    const guardadas = consentimiento ? condiciones : condiciones.filter(c => c === 'general');
    completarOnboarding({
      nombre: nombre.trim().slice(0, 40), condiciones: guardadas, metaSemanal: meta,
      consentimientoSalud: consentimiento, subirCondicion: consentimiento && subirCondicion, creado: claveDe(new Date()),
    }, [...seleccion], mascota);
    // La salida la hace el efecto de arriba al aparecer el perfil (un solo router.replace).
  }, [completarOnboarding, nombre, condiciones, consentimiento, subirCondicion, meta, seleccion, mascota]);

  const pie = { paddingBottom: Math.max(insets.bottom, ESPACIO.s) + MARGEN_BOTON };
  const puedeSeguir = !sensibles || consentimiento;
  // Continuar nunca se apaga (prueba en el teléfono: no se entendía por qué el botón dejaba de responder).
  const continuarSobreTi = () => (puedeSeguir ? siguiente() : setPreguntando(true));
  const aceptarYSeguir = () => { setConsentimiento(true); setPreguntando(false); siguiente(); };
  const seguirSinCondicion = () => { cambiarCondiciones(condiciones.filter(c => c === 'general')); siguiente(); };
  const nombresSensibles = condiciones.filter(c => c !== 'general').map(c => CONDICION_POR_ID.get(c)?.nombre ?? c).join(', ');

  return (
    <View style={[s.pantalla, { paddingTop: insets.top + ESPACIO.s }]}>
      {paso === 0 ? <DegradadoEstatico /> : null}
      {paso > 0 ? (
        <View style={s.cabecera}>
          <CabeceraPaso progreso={paso / (PASOS - 1)} onAtras={atras} etiqueta={`Paso ${paso} de ${PASOS - 1}`} />
        </View>
      ) : null}

      {paso === 0 ? (
        <>
          <ScrollView contentContainerStyle={s.contenido}>
            <Text style={s.titular} accessibilityRole="header">Racha Salud</Text>
            <Text style={s.secundario}>Hábitos pequeños, respaldados por estudios, a tu ritmo.</Text>
            <View style={s.tarjeta}>
              <Text style={s.cuerpoFuerte}>Elige el tamaño de letra</Text>
              <Text style={s.secundario}>Puedes cambiarlo después en Perfil.</Text>
              <SelectorLetra />
            </View>
            <View style={s.tarjeta}><Text style={s.cuerpo}>Elige lo que te sirve y márcalo en un toque.</Text></View>
            <View style={s.tarjeta}><Text style={s.cuerpo}>Gana puntos por tu esfuerzo. Nunca los pierdes por fallar un día.</Text></View>
            <View style={[s.tarjeta, s.aviso]}><Text style={s.cuerpo}>{AVISO_MEDICO}</Text></View>
          </ScrollView>
          <View style={[s.pie, pie]}><BotonPrincipal texto="Empezar" onPress={siguiente} /></View>
        </>
      ) : null}

      {paso === 1 ? (
        <>
          <ScrollView contentContainerStyle={s.contenido} keyboardShouldPersistTaps="handled">
            <Text style={s.titulo} accessibilityRole="header">Tu cuenta</Text>
            {sesion ? (
              <Text style={s.cuerpo}>Sesión iniciada como {sesion.correo}. Tus datos se respaldan en la nube.</Text>
            ) : (
              <>
                <Text style={s.secundario}>Con una cuenta, tus hábitos se respaldan y pasan a otro teléfono. También puedes seguir sin cuenta: todo queda en este teléfono y puedes crearla después.</Text>
                <FormularioCuenta />
              </>
            )}
          </ScrollView>
          <View style={[s.pie, pie]}>
            <BotonPrincipal texto={sesion ? 'Continuar' : 'Seguir sin cuenta'} secundario={!sesion} onPress={siguiente} />
          </View>
        </>
      ) : null}

      {paso === 2 ? (
        <>
          <ScrollView contentContainerStyle={s.contenido} keyboardShouldPersistTaps="handled">
            <Text style={s.titulo} accessibilityRole="header">Sobre ti</Text>
            <Text style={s.etiqueta} nativeID="et-nombre">Tu nombre o apodo (opcional)</Text>
            <Campo value={nombre} onChangeText={setNombre} accessibilityLabelledBy="et-nombre" accessibilityLabel="Tu nombre o apodo"
              maxLength={40} autoComplete="nickname" />
            <Text style={s.subtitulo}>¿Para qué quieres recomendaciones?</Text>
            <Text style={s.secundario}>Puedes elegir varias o ninguna.</Text>
            <ListaCondiciones seleccion={condiciones} onCambiar={cambiarCondiciones} />
            {/* Consentimiento explícito (Ley 21.719): finalidad y lugar de guardado, y la opción de no subir la condición. */}
            <View style={[s.tarjeta, sensibles && !consentimiento && { borderWidth: BORDE.seleccion, borderColor: p.acento }]}>
              <Text style={s.cuerpoFuerte}>Tu condición de salud es un dato sensible</Text>
              <Text style={s.secundario}>Se usa solo para elegir recomendaciones. Se guarda en este teléfono y, si lo permites y tienes cuenta, en Firebase (Google Cloud). Puedes verla, cambiarla o borrarla en Perfil.</Text>
              <TarjetaOpcion id="consentimiento" texto="Acepto que se use para elegir mis recomendaciones" seleccionada={consentimiento}
                onPress={() => setConsentimiento(c => !c)} />
              <TarjetaOpcion id="subir" texto="También guardarla en la nube" etiqueta="Si no, queda solo en este teléfono"
                seleccionada={consentimiento && subirCondicion} onPress={() => { if (consentimiento) setSubirCondicion(v => !v); }} />
            </View>
          </ScrollView>
          <View style={[s.pie, pie]}>
            {preguntando && !puedeSeguir ? (
              <View style={s.pregunta} accessibilityLiveRegion="polite">
                <Text style={s.cuerpoFuerte}>Para recomendarte según {nombresSensibles} necesitamos tu permiso</Text>
                <Text style={s.secundario}>Tu condición se usa solo para elegir tus recomendaciones y queda en este teléfono.</Text>
                <BotonPrincipal texto="Acepto que se use para elegir mis recomendaciones" onPress={aceptarYSeguir} />
                <BotonPrincipal texto="Seguir sin usar mi condición" secundario onPress={seguirSinCondicion} />
              </View>
            ) : (
              <BotonPrincipal texto="Continuar" onPress={continuarSobreTi} />
            )}
          </View>
        </>
      ) : null}

      {paso === 3 ? (
        <>
          <ScrollView contentContainerStyle={s.contenido}>
            <Text style={s.titulo} accessibilityRole="header">¿Cuántos días a la semana te acomoda?</Text>
            <Text style={s.secundario}>Un día libre no borra tu avance.</Text>
            <View style={s.lista}>
              {METAS.map(n => (
                <TarjetaOpcion key={n} id={String(n)} rol="radio" texto={`${n} días`} etiqueta={ETIQUETA_META[n]}
                  seleccionada={meta === n} onPress={elegirMeta} />
              ))}
            </View>
          </ScrollView>
          <View style={[s.pie, pie]}><BotonPrincipal texto="Continuar" onPress={siguiente} /></View>
        </>
      ) : null}

      {paso === 4 ? (
        <>
          <ScrollView contentContainerStyle={s.contenido}>
            <Text style={s.titulo} accessibilityRole="header">Tu plan</Text>
            <Text style={s.secundario}>Para empezar (puedes cambiarlos después):</Text>
            <View style={s.lista}>
              {candidatos.map(r => (
                <TarjetaOpcion key={r.id} id={r.id} texto={r.nombre} etiqueta={r.meta} seleccionada={seleccion.has(r.id)} onPress={alternarHabito} />
              ))}
            </View>
            <Text style={s.leyenda}>Cada hábito tiene su ficha con precauciones. Léela antes de cambiar tu alimentación o tu actividad.</Text>
            <Text style={s.subtitulo}>Elige tu primera mascota (gratis)</Text>
            <Text style={s.secundario}>Gana confianza contigo cada día que cumples. Nunca se enferma ni se va.</Text>
            <View style={s.mascotas} accessibilityRole="radiogroup">
              {ORDEN_MASCOTAS.map(id => (
                <Pressable key={id} onPress={() => setMascota(id)} accessibilityRole="radio" accessibilityState={{ selected: mascota === id }}
                  accessibilityLabel={MASCOTAS[id].nombre}
                  style={[s.mascota, mascota === id && { backgroundColor: p.seleccion, borderColor: p.acento }]}>
                  <DibujoMascota id={id} nivel={0} acento={p.acento} tam={80} />
                  <Text style={s.nombreMascota}>{MASCOTAS[id].nombre}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={s.leyenda}>{AVISO_MEDICO}</Text>
          </ScrollView>
          <View style={[s.pie, pie]}><BotonPrincipal texto="Agregar a mi rutina" onPress={siguiente} /></View>
        </>
      ) : null}

      {paso === 5 ? (
        // Desplazable: con letra grande el compromiso no cabía en una vista fija (lección 4 de la v1).
        // La huella va abajo, donde cae el pulgar: se "firma" la promesa.
        <ScrollView contentContainerStyle={[s.compromisoCaja, pie]}>
          <View style={s.centro}>
            <Text style={s.compromisoTitulo} accessibilityRole="header">Haz una promesa contigo</Text>
            <Text style={s.compromiso}>Me comprometo a intentarlo a mi ritmo, {meta} días a la semana.</Text>
            <Text style={s.secundarioCentro}>Si un día no se puede, sigo al otro.</Text>
          </View>
          <MantenPulsado onCompletar={terminar} />
        </ScrollView>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: COLORES.fondo },
  cabecera: { paddingHorizontal: MARGEN },
  contenido: { padding: MARGEN, gap: ESPACIO.l, maxWidth: 560, width: '100%', alignSelf: 'center' },
  titular: { ...TIPO.titular, color: COLORES.texto, marginTop: ESPACIO.enorme },
  titulo: { ...TIPO.titulo, color: COLORES.texto },
  subtitulo: { ...TIPO.subtitulo, color: COLORES.texto, marginTop: ESPACIO.s },
  cuerpo: { ...TIPO.cuerpo, color: COLORES.texto },
  cuerpoFuerte: { ...TIPO.cuerpoFuerte, color: COLORES.texto },
  secundario: { ...TIPO.cuerpo, color: COLORES.secundario },
  leyenda: { ...TIPO.leyenda, color: COLORES.atenuado },
  etiqueta: { ...TIPO.cuerpoFuerte, color: COLORES.texto, marginBottom: -ESPACIO.s },
  lista: { gap: ESPACIO.s },
  tarjeta: { backgroundColor: COLORES.tarjeta, borderRadius: RADIO.tarjeta, padding: ESPACIO.l, gap: ESPACIO.s },
  aviso: { borderWidth: 1.5, borderColor: COLORES.brasa },
  mascotas: { flexDirection: 'row', flexWrap: 'wrap', gap: ESPACIO.s },
  mascota: { flexGrow: 1, flexBasis: 96, alignItems: 'center', gap: ESPACIO.xs, padding: ESPACIO.s,
    backgroundColor: COLORES.tarjeta, borderRadius: RADIO.tarjeta, borderWidth: BORDE.seleccion, borderColor: COLORES.tarjeta },
  nombreMascota: { ...TIPO.secundario, color: COLORES.texto, textAlign: 'center' },
  pie: { paddingHorizontal: MARGEN_BOTON, maxWidth: 560, width: '100%', alignSelf: 'center' },
  compromisoCaja: { flexGrow: 1, justifyContent: 'space-between', paddingHorizontal: MARGEN_BOTON, gap: ESPACIO.xxxl },
  centro: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: ESPACIO.l },
  compromisoTitulo: { ...TIPO.titular, color: COLORES.texto, textAlign: 'center' },
  compromiso: { ...TIPO.subtitulo, color: COLORES.texto, textAlign: 'center' },
  pregunta: { gap: ESPACIO.s, backgroundColor: COLORES.elevada, borderRadius: RADIO.tarjeta, padding: ESPACIO.l },
  secundarioCentro: { ...TIPO.cuerpo, color: COLORES.secundario, textAlign: 'center' },
});
