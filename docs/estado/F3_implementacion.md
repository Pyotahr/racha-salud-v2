# F3 · Implementación (25-11-2026): terminada en código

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

## 3c · Pantallas: terminada (sin probar en el teléfono)
- Pila raíz `src/app/_layout.tsx`: `(tabs)`, `onboarding`, `ficha/[id]`, `explorar`. Proveedores: datos → cuenta → tema.
- `useTema` (contexto aparte con la paleta estable): marcar no redibuja filas memoizadas.
- Pestañas Hoy, Calendario, Tienda, Perfil (íconos SVG ocultos para TalkBack, etiquetas con tope 1,5).
- Onboarding 6 pasos: bienvenida + aviso, cuenta o "Seguir sin cuenta", apodo + condiciones + consentimiento (Ley 21.719, opción de no subir), meta, plan + mascota gratis, compromiso.
- Hoy: racha y mascota grandes, puntos, barra, filas con círculo de 48 dp, "+10" (180 ms, native driver).
- Calendario: grilla `map` con key `AAAA-MM-DD`, punto lleno/contorno, lista ✓/✗/vacío del día elegido.
- Ficha: 4 apartados + recordatorio + quitar de la rutina. Explorar: `FlatList` de recomendaciones.
- Perfil: apodo, cuenta y respaldo, condición y consentimiento, meta, "Datos y medición", borrar cuenta y datos.
- `npx expo export -p android`: bundle 4,7 MB (Hermes). Capas: el grep no devuelve nada.

## 3d · Tienda, temas y mascotas: terminada
- `src/app/(tabs)/tienda.tsx`: saldo derivado, explicación sin castigo, temas (comprar o usar) y mascotas (comprar o activar), tarjeta "Pronto saldrán más". Sin rankings. Ítems con `React.memo`.
- Temas: `paletaDeTema` vía `TemaProvider`; solo cambia el acento (✓ y racha siguen en brasa).
- Mascotas: `src/components/DibujoMascota.tsx` traduce `src/data/mascotas.ts` a `react-native-svg` (misma fuente que los bocetos), con etiqueta para TalkBack y accesorio del tema en el nivel 5.
- Confianza: `sumarConfianza` al cumplir hoy con la mascota activa (un día por mascota, nunca baja).

## 3e · Recordatorios y podómetro: terminada (falta probar en el teléfono)
- `src/services/notificaciones.ts`: canal, permiso, `DAILY` por hábito (id = hábito), cancelar uno o todos.
- `src/hooks/useRecordatorio.ts` + `src/components/Recordatorio.tsx` (en la ficha): hora en pasos de 30 min, explicación antes del permiso, texto amable.
- `useHabitos`: reprograma/cancela al cambiar la firma de recordatorios (otro teléfono); `eliminar` y borrar cuenta cancelan.
- `src/services/podometro.ts` + `src/hooks/usePasos.ts`: solo con Hoy enfocada y en primer plano; tarjeta de permiso en Hoy.
- `app.json`: `expo-build-properties` (arm64-v8a y armeabi-v7a, R8 y reducción de recursos), plugin de `expo-notifications`, permisos `ACTIVITY_RECOGNITION` y `POST_NOTIFICATIONS`, bloqueados alarma exacta y ubicación.

## 3f · Pulido y accesibilidad: terminada en código (falta TalkBack y letra 2,0 en el teléfono)
- `src/utils/accesibilidad.test.ts`: todo `Pressable` con `accessibilityRole` (26), sin `allowFontScaling={false}`, topes de escala solo 1,4-1,5, capas, sin `console.log`, `FlatList` con `keyExtractor`.
- Toques ≥ 48 dp revisados (filas, celdas, flechas, enlaces, pasos de hora, pestañas 56 dp). Ninguna fila fija su alto.
- "Datos y medición" en Perfil: lectura al abrir, último toque, mediana y p95, subida a la nube, marcas, datos de prueba.
- Rendimiento: `rendimientoV3.test.ts`; puntos con caché + `alternarDiaConPuntos`. Sin JIT 316 / 515 µs (antes 1.056 / 1.484). Ver DECISIONES.
- La vista web para revisar pantallas no se abrió (el inicio del servidor fue rechazado en la ejecución automática).

## Cierre
- `/code-review`: 10 hallazgos, todos corregidos (meta del estudio al agregar, lápidas podadas a 200, documento ilegible no se pisa, confirmar antes de quitar un hábito o cargar datos de prueba, bloqueo de subidas al borrar la cuenta, calendario que sigue a hoy).
- `/simplify`: `alternar` reutiliza las marcas nuevas y devuelve si marcó (filas memoizadas estables); el reconciliador de `useHabitos` es el único que programa recordatorios y solo toca los que cambian; `normalizarPerfil` aplica el consentimiento en un lugar; `obtener` usa o compra en una sola actualización; dependencias más finas en `useResumenes`, `useSemana` y Calendario; `BotonAtras` compartido; las claves viejas se borran una vez.
- Saltado a propósito: hoja de estilos compartida (tarjeta, enlace, campo) y una "puerta" común para cargando y error: es solo estética y tocaría todas las pantallas un día antes de la F4.
- `expo-doctor` 20/20, `tsc` y `expo lint` en verde, 81/81 pruebas, reglas 7/7 en el emulador, bundle Android 4,7 MB. Toque v2 sin JIT: 311 µs de mediana y 534 µs de p95.
- Siguiente: F4 (APK y teléfono). Ver pendientes del usuario en `00_INDICE.md`.
