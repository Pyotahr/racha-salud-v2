# F3 · Implementación (25-11-2026): en curso

## 3a · Datos v3, puntos y lista del día: terminada
- `src/types/habito.ts`: modelo v3 (sección 4.1) + `eliminados`, `perfil.subirCondicion`, `mascota.ultimo` (ver DECISIONES).
- `src/utils/migracion.ts`: lee v1, v2 y v3 validando cada campo (sirve también para el documento de la nube). `DATOS_VACIOS` vive aquí.
- `src/utils/puntos.ts`: puntos derivados (10 por marca, 30 por semana con la meta, − compras, piso 0).
- `src/utils/tienda.ts`: `comprar` (falla si no alcanza o ya es tuyo), `posee`, `sumarConfianza` (un día por mascota, solo sube).
- `src/utils/listaDia.ts`: ✓/✗/vacío por día y creación, lista del día y conteo para la grilla (binaria, O(h · log n)).
- `src/utils/sincronizacion.ts`: `unirMarcas` (merge ordenado O(n + m)), `unirDatos` (gana `actualizado` por hábito, lápidas, compras por ítem, confianza máxima), `datosParaNube` (sin condición si no hay permiso).
- `src/services/almacen.ts`: clave `racha:datos:v3`, migra v2 y v1.
- Pruebas: 67/67 (23 nuevas). `tsc` y `expo lint` en verde.

## 3b · Firebase: terminada (sin desplegar)
- `src/services/nube.ts`: Auth correo/contraseña con `initializeAuth` + `getReactNativePersistence(AsyncStorage)`; `usuarios/{uid}` con `getDoc`/`setDoc`/`deleteDoc`; `borrarCuenta` reautentica, borra el documento y el usuario.
- `src/types/firebase-rn.d.ts`: tipo de `getReactNativePersistence` (falta en los tipos públicos de 13.4).
- `src/hooks/useCuenta.tsx`: sesión, sincronización agrupada (abrir, segundo plano, ≤ 1 cada 60 s si cambió), unión con `unirDatos`, tiempos de subida para "Datos y medición", borrar cuenta y datos (nube, teléfono, recordatorios).
- `src/utils/erroresNube.ts`: mensajes en español y validación previa sin red (+ pruebas).
- `src/hooks/useHabitos.tsx`: proveedor v3 (puntos con `useMemo`, compras, tema, mascota, confianza, lápidas).
- `src/services/notificaciones.ts` y `podometro.ts` escritos aquí (se usan en la 3e).
- `firestore.rules` + `firebase.json` + `pruebas-reglas/reglas.test.ts`: **7/7 en el emulador** (`npm run test:reglas`).
- Paquetes: `expo-notifications`, `expo-sensors`, `react-native-svg`, `expo-build-properties` (sección 4.3); `@firebase/rules-unit-testing` (dev, ver DECISIONES).
- Pruebas: 69/69; `tsc` y `expo lint` en verde.
- **Pendiente del usuario:** desplegar las reglas (comando en `00_INDICE.md`).
