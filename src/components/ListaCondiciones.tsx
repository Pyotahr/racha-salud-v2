import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { ESPACIO } from '../constants/tema.ts';
import { CONDICIONES } from '../data/catalogo.ts';
import type { CondicionId } from '../types/catalogo.ts';
import { alternarCondicion } from '../utils/condiciones.ts';
import { TarjetaOpcion } from './TarjetaOpcion.tsx';

interface Props {
  seleccion: readonly CondicionId[];
  onCambiar: (nueva: CondicionId[]) => void;
}

/** Selección múltiple de condiciones (9 opciones fijas: map, no FlatList). */
export function ListaCondiciones({ seleccion, onCambiar }: Props) {
  const alternar = useCallback((id: string) => onCambiar(alternarCondicion(seleccion, id as CondicionId)), [seleccion, onCambiar]);
  return (
    <View style={s.lista}>
      {CONDICIONES.map(c => (
        <TarjetaOpcion key={c.id} id={c.id} texto={c.nombre} seleccionada={seleccion.includes(c.id)} onPress={alternar} />
      ))}
    </View>
  );
}

const s = StyleSheet.create({ lista: { gap: ESPACIO.s } });
