import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { COLORES } from '../constants/tema.ts';

/**
 * Raíz: una pila (lección 2 de la v1: nada de pantallas ocultas dentro de las pestañas).
 * En la F3 se agregan `(tabs)`, `onboarding` y `ficha/[id]`.
 */
export default function Layout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORES.fondo } }} />
    </>
  );
}
