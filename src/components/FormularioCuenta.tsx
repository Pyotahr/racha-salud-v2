import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { BORDE, COLORES, ESPACIO, RADIO, TIPO, TOQUE_MIN } from '../constants/tema.ts';
import { useCuenta } from '../hooks/useCuenta.tsx';
import { useTema } from '../hooks/useTema.tsx';
import { BotonPrincipal } from './BotonPrincipal.tsx';

type Modo = 'crear' | 'entrar';

/**
 * Crear cuenta o iniciar sesión con correo y contraseña (Firebase Auth, vía useCuenta).
 * Errores en español; "Olvidé mi contraseña" manda el correo de Firebase.
 */
export function FormularioCuenta({ modoInicial = 'crear' }: { modoInicial?: Modo }) {
  const p = useTema();
  const { crearCuenta, iniciarSesion, recuperarClave } = useCuenta();
  const [modo, setModo] = useState<Modo>(modoInicial);
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState<{ texto: string; error: boolean } | null>(null);

  const enviar = useCallback(async () => {
    setEnviando(true);
    setMensaje(null);
    const error = await (modo === 'crear' ? crearCuenta(correo, clave) : iniciarSesion(correo, clave));
    setEnviando(false);
    if (error) setMensaje({ texto: error, error: true });
  }, [modo, correo, clave, crearCuenta, iniciarSesion]);

  const olvide = useCallback(async () => {
    if (!correo.trim()) { setMensaje({ texto: 'Escribe tu correo arriba y vuelve a tocar.', error: true }); return; }
    const error = await recuperarClave(correo);
    setMensaje(error ? { texto: error, error: true } : { texto: 'Te enviamos un correo para crear una contraseña nueva.', error: false });
  }, [correo, recuperarClave]);

  return (
    <View style={s.caja}>
      <View style={s.pestanas} accessibilityRole="tablist">
        {(['crear', 'entrar'] as const).map(m => (
          <Pressable key={m} onPress={() => { setModo(m); setMensaje(null); }} accessibilityRole="tab"
            accessibilityState={{ selected: modo === m }}
            style={[s.pestana, modo === m && { backgroundColor: p.seleccion, borderColor: p.acento }]}>
            <Text style={s.textoPestana}>{m === 'crear' ? 'Crear cuenta' : 'Ya tengo cuenta'}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={s.etiqueta} nativeID="et-correo">Correo</Text>
      <TextInput value={correo} onChangeText={setCorreo} accessibilityLabelledBy="et-correo" accessibilityLabel="Correo"
        autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="emailAddress"
        style={s.campo} placeholderTextColor={COLORES.atenuado} placeholder="tu@correo.cl" />
      <Text style={s.etiqueta} nativeID="et-clave">Contraseña (6 caracteres o más)</Text>
      <TextInput value={clave} onChangeText={setClave} accessibilityLabelledBy="et-clave" accessibilityLabel="Contraseña"
        secureTextEntry autoCapitalize="none" autoComplete={modo === 'crear' ? 'new-password' : 'current-password'}
        style={s.campo} />
      {mensaje ? (
        <Text style={[s.mensaje, mensaje.error && { color: COLORES.error }]} accessibilityLiveRegion="polite">{mensaje.texto}</Text>
      ) : null}
      <BotonPrincipal texto={enviando ? 'Conectando…' : modo === 'crear' ? 'Crear cuenta' : 'Iniciar sesión'}
        onPress={enviar} deshabilitado={enviando} />
      {modo === 'entrar' ? (
        <Pressable onPress={olvide} accessibilityRole="button" style={s.enlace}>
          <Text style={[s.textoEnlace, { color: p.acento }]}>Olvidé mi contraseña</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  caja: { gap: ESPACIO.s },
  pestanas: { flexDirection: 'row', gap: ESPACIO.s, marginBottom: ESPACIO.s },
  pestana: { flex: 1, minHeight: TOQUE_MIN, borderRadius: RADIO.medio, borderWidth: BORDE.seleccion, borderColor: COLORES.borde,
    alignItems: 'center', justifyContent: 'center', padding: ESPACIO.s },
  textoPestana: { ...TIPO.secundario, color: COLORES.texto, textAlign: 'center' },
  etiqueta: { ...TIPO.secundario, color: COLORES.secundario },
  campo: { ...TIPO.cuerpo, color: COLORES.texto, backgroundColor: COLORES.tarjeta, borderRadius: RADIO.medio,
    borderWidth: BORDE.fino, borderColor: COLORES.bordeFuerte, minHeight: TOQUE_MIN + 4, paddingHorizontal: ESPACIO.l },
  mensaje: { ...TIPO.secundario, color: COLORES.exito },
  enlace: { minHeight: TOQUE_MIN, justifyContent: 'center' },
  textoEnlace: { ...TIPO.cuerpoFuerte, textDecorationLine: 'underline' },
});
