import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { useHabitos } from './useHabitos.tsx';

/**
 * Primera vez: si ya se leyó lo guardado y no hay perfil, lleva al onboarding (con replace).
 * Solo actúa mientras la pantalla tiene el foco: las pestañas siguen montadas aunque no se vean,
 * y un <Redirect> en cada una competiría con la pantalla del onboarding (bucle de redibujos).
 * Devuelve true mientras falta el perfil, para no dibujar contenido en medio de la redirección.
 */
export function useRequierePerfil(): boolean {
  const { estado, datos } = useHabitos();
  const falta = estado === 'listo' && !datos.perfil;
  useFocusEffect(useCallback(() => {
    if (falta) router.replace('/onboarding');
  }, [falta]));
  return falta;
}
