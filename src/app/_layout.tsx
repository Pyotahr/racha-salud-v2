import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { FondoBarraEstado } from '../components/FondoBarraEstado.tsx';
import { COLORES } from '../constants/tema.ts';
import { CuentaProvider } from '../hooks/useCuenta.tsx';
import { HabitosProvider } from '../hooks/useHabitos.tsx';
import { LetraProvider } from '../hooks/useLetra.tsx';
import { PasosProvider } from '../hooks/usePasos.tsx';
import { TemaProvider } from '../hooks/useTema.tsx';

/**
 * Raíz: una pila con las pestañas y, encima, lo que no es pestaña (onboarding, ficha, explorar).
 * Lección 2 de la v1: nada de pantallas ocultas dentro de las pestañas (`href: null` causó un bucle).
 * Proveedores: letra (preferencia del teléfono) → datos (local) → cuenta (nube, aparte) → tema (contexto estable, solo cambia con el tema).
 */
export default function Layout() {
  return (
    <LetraProvider>
      <HabitosProvider>
        <PasosProvider>
        <CuentaProvider>
          <TemaProvider>
            <StatusBar style="light" />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORES.fondo }, animation: 'fade', animationDuration: 150 }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
              <Stack.Screen name="ficha/[id]" />
              <Stack.Screen name="explorar" />
              <Stack.Screen name="nuevo" />
              <Stack.Screen name="habito/[id]" />
            </Stack>
            <FondoBarraEstado />
          </TemaProvider>
        </CuentaProvider>
        </PasosProvider>
      </HabitosProvider>
    </LetraProvider>
  );
}
