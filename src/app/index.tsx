import { StyleSheet, Text, View } from 'react-native';
import { COLORES, ESPACIO, MARGEN } from '../constants/tema.ts';

/** Pantalla provisional de la F0: confirma que el proyecto arranca con el tema de la v1. */
export default function Inicio() {
  return (
    <View style={estilos.pantalla}>
      <Text style={estilos.titulo} accessibilityRole="header">
        Racha Salud v2
      </Text>
      <Text style={estilos.texto}>En preparación.</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: COLORES.fondo, justifyContent: 'center', padding: MARGEN },
  titulo: { color: COLORES.texto, fontSize: 28, fontWeight: '700', marginBottom: ESPACIO.s },
  texto: { color: COLORES.secundario, fontSize: 16 },
});
