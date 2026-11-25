/**
 * Configuración web del proyecto Firebase `racha-salud-v2` (plan Spark).
 *
 * No es secreta: Firebase la publica en cada cliente web. La seguridad real son las reglas
 * de Firestore (cada usuario solo lee y escribe `usuarios/{su uid}`), que se despliegan en la F3b.
 * Sin `measurementId`: la app no usa Google Analytics (regla 2 de eficiencia).
 * La inicialización (`initializeApp`, Auth con persistencia en AsyncStorage) va en `nube.ts` (F3b).
 */
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDzewxR0cCuih6Vmpir5CU_KXvl2rrUFoA',
  authDomain: 'racha-salud-v2.firebaseapp.com',
  projectId: 'racha-salud-v2',
  storageBucket: 'racha-salud-v2.firebasestorage.app',
  messagingSenderId: '907594652242',
  appId: '1:907594652242:web:5caa993539c57277a95d8b',
} as const;
