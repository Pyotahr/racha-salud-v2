import { Tabs } from 'expo-router/js-tabs';
import { type ColorValue } from 'react-native';
import { Text } from '../../components/Texto.tsx';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icono, type NombreIcono } from '../../components/Icono.tsx';
import { COLORES, TIPO } from '../../constants/tema.ts';
import { useTema } from '../../hooks/useTema.tsx';

const icono = (nombre: NombreIcono) => function IconoTab({ color }: { color: ColorValue }) {
  // Decorativo: oculto para TalkBack (lección 4 de la v1: el ícono entraba en la etiqueta).
  return <Icono nombre={nombre} color={String(color)} />;
};
function Etiqueta({ color, children }: { color: ColorValue; children: string }) {
  return <Text style={{ color, fontSize: TIPO.leyenda.fontSize }} maxFontSizeMultiplier={1.4} numberOfLines={1} adjustsFontSizeToFit escalar={false}>{children}</Text>;
}

const ICONOS = { hoy: icono('hoy'), calendario: icono('calendario'), tienda: icono('tienda'), perfil: icono('perfil') };

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const p = useTema();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: p.acento,
        tabBarInactiveTintColor: COLORES.atenuado,
        // Etiquetas con tope de 1,5: con letra 2,0 "Calendario" no cabe en un cuarto de 360 dp (DECISIONES, F2).
        tabBarLabel: Etiqueta,
        tabBarStyle: { backgroundColor: COLORES.fondo, borderTopColor: COLORES.borde, minHeight: 56 },
        sceneStyle: { backgroundColor: COLORES.fondo, paddingTop: insets.top },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Hoy', tabBarAccessibilityLabel: 'Hoy', tabBarIcon: ICONOS.hoy }} />
      <Tabs.Screen name="calendario" options={{ title: 'Calendario', tabBarAccessibilityLabel: 'Calendario', tabBarIcon: ICONOS.calendario }} />
      <Tabs.Screen name="tienda" options={{ title: 'Tienda', tabBarAccessibilityLabel: 'Tienda', tabBarIcon: ICONOS.tienda }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarAccessibilityLabel: 'Perfil', tabBarIcon: ICONOS.perfil }} />
    </Tabs>
  );
}
