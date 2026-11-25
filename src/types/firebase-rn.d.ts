/**
 * `getReactNativePersistence` existe en la versión React Native de `@firebase/auth` (dist/rn, la que Metro
 * resuelve con la condición "react-native"), y su propio comentario indica importarla desde 'firebase/auth'.
 * Pero los tipos públicos (`auth-public.d.ts`) no la declaran (firebase-js-sdk#9316, sigue en 13.4.0).
 * Esta declaración solo completa el tipo; no cambia el código que se ejecuta.
 */
import type { Persistence, ReactNativeAsyncStorage } from 'firebase/auth';

declare module 'firebase/auth' {
  export function getReactNativePersistence(storage: ReactNativeAsyncStorage): Persistence;
}
