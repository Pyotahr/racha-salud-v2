# Registro de decisiones

> Solo se agrega al final. Formato: fecha · decisión · motivo · costo.

## 24-11-2026 · Lenguaje y stack: TypeScript + React Native (Expo SDK 58, Hermes, nueva arquitectura). No se migra.
**Motivo:**
1. La pauta pide la Unidad 3 (JavaScript, asincronía, React Native); los conceptos a demostrar (estado derivado, `map` con keys, `FlatList`, `useEffect` con limpieza, AsyncStorage) son de React.
2. El lenguaje no es lo que calienta el teléfono (Unidad 2): consumen pantalla, radio y CPU/GPU sostenida. Esta app hace poco cómputo; la eficiencia sale de la disciplina de la interfaz (reglas en `CLAUDE.md`).
3. React Native dibuja con vistas nativas; Hermes precompila a bytecode (arranque rápido, menos memoria); la nueva arquitectura evita serializar mensajes entre JS y nativo.
4. TypeScript estricto detecta errores al escribir, no en producción, y modela bien datos, catálogo y claves de fecha.
5. Una base de código para Android e iOS; si algo fuera crítico, se haría un módulo nativo para esa parte, no se reescribe todo.

**Costo:** el paquete de JavaScript suma tamaño frente a una app nativa pura (va a las limitaciones del README).

## 24-11-2026 · Fechas como texto local `AAAA-MM-DD` calculadas a mediodía (heredada de la app base)
**Motivo:** `toISOString()` usa UTC y movería marcas al día siguiente en Chile; la medianoche no siempre existe (cambio de hora); las claves se ordenan como texto. Detalle en el README.

## 24-11-2026 · Catálogo de evidencia embebido en el código (`src/data/catalogo.ts`), no en una base de datos ni en un servidor
**Motivo:** la app es offline; el catálogo carga con el paquete, sin espera ni radio encendida; no se copia por pantalla (constantes con índices precalculados por id y por condición); queda versionado con la app y lo cubren pruebas (`catalogo.test.ts`). Las referencias APA se generan desde `bibliografia.md`, no se escriben a mano.
**Costo:** actualizar la evidencia exige publicar otra versión de la app.

## 24-11-2026 · Lo clínico va como "conversar", sin meta ni botón para agregarlo
**Motivo:** insulina (plan tras hipoglucemia), déficit calórico y proteína dependen de una indicación profesional (regla 6). Se muestran con su evidencia y "Conversa esto con tu equipo de salud". Una prueba impide que una meta mencione insulina, déficit, calorías o proteína.

## 24-11-2026 · Pasos y minutos se marcan a mano; la app no usa sensores
**Motivo:** contar pasos mantendría el acelerómetro encendido (calor y batería). Los hábitos con pasos (De Craemer, Borges) se conservan porque la persona puede guiarse por su propio podómetro; la ficha lo explica. Se descartó Zahid 2025 (requiere medir la frecuencia cardíaca).

## 24-11-2026 · Rachas con búsqueda binaria, aritmética de días y caché por referencia
**Motivo:** la versión base tardaba 4,9 ms (mediana) y 8,1 ms (p95) por toque con 2.470 marcas (Node, con JIT), cinco veces sobre la meta de 1 ms. Se cambió: `Set` → búsqueda binaria sobre las marcas ordenadas; `sumarDias` (crea `Date`) → `numeroDia` (aritmética entera); largo de los tramos por búsqueda binaria (pigeonhole: marcas sin repetir); racha máxima en caché `WeakMap` por arreglo, actualizada por `alternarDia` mirando solo el tramo tocado; inserción en su lugar en vez de reordenar. Se mantienen las versiones de referencia (`rachaActual`, `cumplimientoMes`) y una prueba verifica que ambas dan lo mismo.
**Resultado:** toque típico 12 µs con JIT y ~60 µs sin JIT (aproximación a Hermes). Detalle en `F1_catalogo.md`.
**Costo:** el código de rachas es más largo y depende de un invariante (marcas ordenadas y sin repetir), que asegura `normalizarMarcas` al cargar.

## 24-11-2026 · Las cifras del catálogo se verificaron contra el texto de los 50 PDF (Fase 2)
**Motivo:** NotebookLM había mezclado comparaciones dentro de un grupo con comparaciones contra el control, puso metas que no estaban en los papers y atribuyó algunos hallazgos al hábito equivocado. Cinco subagentes buscaron cada cifra en el texto extraído con `pdftotext`, con página. Tres hábitos sin respaldo pasaron a "conversar" (bolos, insomnio, proteína).
**Costo:** DM1 queda con 2 hábitos propios (más 3 generales que siempre se muestran). Se prefirió la honestidad a forzar 3 hábitos sin evidencia; la prueba lo exige así.

## 24-11-2026 · Fondo negro real (#000000) en vez de #121212
**Motivo:** en OLED, el negro apaga los píxeles (batería y calor, regla 1 de eficiencia). La elevación se marca con tarjetas `#17181B` y bordes, y el texto es `#F2F3F5` para evitar el halo del blanco puro sobre negro.
**Costo:** en pantallas LCD se ve igual que #121212 (sin ahorro).

## 24-11-2026 · Cuatro pestañas: Hoy, Calendario, Para ti, Mis hábitos
**Motivo:** el perfil, "Borrar todos mis datos" (Ley 21.719) y "Datos y medición" viven dentro de Mis hábitos; menos pestañas significa menos carga cognitiva (pedido de personas mayores, Vazquez Galvez p. 7).

## 24-11-2026 · Días de gracia sin culpa dentro de la meta semanal flexible (F3c)
**Motivo:** el 56-62 % abandona las apps de hábitos y una racha rota mostrada bruscamente baja la autoeficacia (cuadernos 07, 09 y 10; ver `NOTEBOOKLM_ENFOQUE.md`).
**Cómo:** los días de gracia son los de la meta flexible: con meta 5 de 7 hay 2 días libres por semana. `useSemana` calcula `gracia = 7 − meta − días sin marcar` (mínimo 0) y la fila muestra "Te quedan N días libres esta semana" mientras la meta siga alcanzable. `rachaSemanal` no corta con la semana en curso incompleta. Una racha en 0 nunca se muestra como fallo: no se escribe "0 semanas" ni mensajes de pérdida; la racha diaria y la máxima no cambian. Todo es derivado de las marcas, no se guarda nada.
**Costo:** una semana que no llegó a la meta sí reinicia la racha semanal (se prefirió no inventar una segunda tolerancia sin respaldo).
**Descartado:** progresión por niveles (no está en el "Must" de F2 y choca con "sin puntos ni premios"); solo se propondría con aprobación del usuario.

## 24-11-2026 · Raíz con pila: pestañas y, encima, onboarding y ficha (F3)
**Motivo:** con `onboarding` y `ficha` como pestañas ocultas (`href: null`) la prueba en la web mostró un bucle "Maximum update depth exceeded" y pantallas en blanco. Con una pila raíz (`(tabs)`, `onboarding`, `ficha/[id]`) desapareció, y "atrás" y `replace` se comportan como se espera.
**Costo:** un archivo de layout más. Las rutas públicas no cambian (`/`, `/calendario`, `/para-ti`, `/habitos`).

## 24-11-2026 · Degradado estático sin `expo-linear-gradient`
**Motivo:** una dependencia menos (tamaño y arranque). La bienvenida usa 6 bandas de opacidad decreciente, sin animación. **Costo:** leve escalonado en pantallas de alta densidad.


## 24-11-2026 · Sin línea de ayuda en crisis (por ahora)
**Motivo:** decisión del usuario. Ninguno de los PDF trata líneas de ayuda ni derivación; solo usan el riesgo suicida como criterio de exclusión (Gaviria López p. 4, O'Neil p. 8). La app no hace diagnóstico ni seguimiento clínico y ya muestra "No reemplaza la indicación de tu equipo de salud". **Costo:** quien esté en crisis no ve un contacto directo en la app. Se puede revisar en una versión futura.

---

# Racha Salud v2

> Las decisiones de arriba vienen de la v1 y siguen vigentes salvo que una de abajo las reemplace.

## 25-11-2026 · La v2 parte de la plantilla `default@sdk-58` recortada, no de una copia de la v1
**Motivo:** el prompt pide un proyecto nuevo con `create-expo-app`. Se dejó solo lo que usa la v2 y se copió desde la v1 la lógica probada (rachas, fechas, catálogo, medición) con sus pruebas.
**Quitados:** `@expo/ui`, `expo-device`, `expo-font`, `expo-glass-effect`, `expo-image`, `expo-symbols`, `expo-web-browser`, `react-native-gesture-handler`, `react-native-reanimated`, `react-native-worklets`. Sin código nativo que no se usa, el APK es más chico (sección 4.4) y arranca más rápido. Las transiciones cortas se hacen con `Animated` y native driver.
**Se mantienen:** `expo-splash-screen` y `expo-system-ui` (fondo negro desde el arranque, sin destello blanco).
**Costo:** si en la F3 hiciera falta Reanimated, se reinstala con `npx expo install` y se justifica aquí.

## 25-11-2026 · Sin React Compiler (la plantilla lo traía activado)
**Motivo:** la rúbrica pide demostrar `useMemo`, `React.memo` y `useCallback` escritos a mano (sección 6, regla 5), y la lógica de la v1 se midió sin compilador. Con el compilador, la memoización sería implícita y más difícil de mostrar en el informe.
**Costo:** hay que memoizar a mano (como en la v1).

## 25-11-2026 · Paquete Android `cl.utem.rachasalud`, distinto de la v1 (`cl.utem.racha`)
**Motivo:** el prompt mide la RAM con `dumpsys meminfo cl.utem.rachasalud`. Con otro paquete, la v1 y la v2 pueden quedar instaladas a la vez en el mismo teléfono.

## 25-11-2026 · `eas.json`: perfil `preview` con `distribution: internal` y `android.buildType: "apk"`
**Motivo:** el APK se instala directo en el teléfono, sin tienda (docs.expo.dev/build-reference/apk, revisado el 25-11-2026). No hay perfil `development` porque necesitaría `expo-dev-client`, un paquete que no está en la sección 4.3.

## 25-11-2026 · Límites de Firebase Spark y ubicación, verificados en la documentación oficial
**Verificado** (firebase.google.com/pricing y /docs/firestore/locations, 25-11-2026): Spark "No payment method needed"; Firestore (edición Standard) 1 GiB almacenado, 50.000 lecturas, 20.000 escrituras y 20.000 borrados al día; Authentication hasta 50.000 usuarios activos al mes. `southamerica-west1` (Santiago) existe como ubicación regional de Firestore, y la ubicación no se puede cambiar después de crear la base.
**Decisión:** base en `southamerica-west1`, creada en modo producción (todo cerrado) hasta desplegar las reglas propias en la F3b; sin Google Analytics (regla 2 de eficiencia: nada de analítica).

## 25-11-2026 · ✗ apagada en el calendario: decisión del usuario frente a Fang (2026)
**Evidencia en contra:** Fang et al. (2026, n = 54, preprint), p. 23 del PDF: tres semanas después del estudio, la condición "Focus on past success" superó en 17,72 % la adherencia de los recordatorios y en 20,54 % la del apoyo social. Sugiere mostrar los éxitos, no las faltas.
**Decisión del usuario:** la lista del día muestra ✗ en los hábitos no hechos de días pasados.
**Mitigación (F2):** la ✗ es gris apagada (`faltaApagada` #6B6F78, 3,5:1: se ve, pero queda a menos de la mitad del contraste del ✓ brasa, 10,1:1); nunca rojo; sin textos de pérdida ni "rompiste tu racha"; solo en días pasados desde que existe el hábito (vacío antes de agregarlo y en días futuros); un toque la cambia a ✓ (mismo `alternarDia`); el ✓ y la racha siguen siendo lo único cálido y grande. Nunca se restan puntos por una ✗.
**Costo:** puede pesar en quien tuvo una mala semana. Si las pruebas con personas lo muestran, se ofrece en Perfil "Ocultar los no hechos".

## 25-11-2026 · Temas de color: solo cambia el acento; precios en puntos
**Decisión:** Brasa (gratis, #FFB547), Océano 300 (#7EB0FF), Bosque 300 (#5BD69A), Lavanda 450 (#C4A1FF). Fondo #000000 y resto de la paleta fijos. El ✓ y la racha usan siempre brasa, aunque el tema sea otro.
**Motivo:** con 3 hábitos cumplidos 5 días a la semana se ganan ~180 puntos semanales (10 × 15 + 30). Un tema cuesta 2 a 3 semanas: una meta alcanzable sin volverse el centro (Yfantidou 2021, p. 16: premios con cautela). Contraste de cada acento sobre la tarjeta ≥ 8:1, probado en `tema.test.ts`.

## 25-11-2026 · Mascotas: datos de formas SVG, 3 poses y confianza 0 a 5
**Decisión:** las 3 mascotas (pastor alemán, perrito blanco, oso) son dibujos propios hechos de círculos, elipses y trazos (≤ 40 formas), en `src/data/mascotas.ts`. La misma fuente dibuja la app (react-native-svg, F3d) y los bocetos. Poses: nivel 0–1 tranquilo, 2–3 atento, 4–5 contento; el nivel 5 agrega un accesorio con el color del tema. Confianza por días cumplidos con la mascota activa: 0, 3, 7, 14, 21 y 30. Precio 600 puntos (la primera, gratis en el onboarding).
**Motivo:** arte original obligatorio (sección 5.4); SVG pequeño y estático (regla 1 de eficiencia); la confianza nunca baja: sin culpa.

## 25-11-2026 · Etiquetas de las pestañas con `maxFontSizeMultiplier={1.5}`
**Motivo:** con letra 2,0, "Calendario" no cabe en un cuarto de 360 dp. El resto de la app escala completo (nunca `allowFontScaling={false}`), y TalkBack lee la etiqueta igual. El ícono va oculto para TalkBack (lección 4 de la v1).

## 25-11-2026 · relajacion-guiada: `diasSemana` de 2 a 1 (aprobado por el usuario)
**Antes:** `diasSemana: 2`, meta "(en el estudio, de 45 min)". **Ahora:** `diasSemana: 1`, meta "(en el estudio, 2 de 45 min en 4 semanas)".
**Motivo:** Ghergan 2026, p. 7: "two 45-min group sessions, on the Wednesdays of weeks 1 and 3". El estudio hizo 0,5 sesiones por semana; 2 por semana lo cuadruplicaba. 1 es la meta semanal mínima de la app, así que sigue siendo `semanalDelEstudio: false`. Anotado en `VERIFICAR.md`.

## 25-11-2026 · La pauta oficial reemplaza la rúbrica provisional de la sección 12 del prompt
**Motivo:** el usuario entregó la pauta del profesor. Ahí está escrito todo lo que se evalúa (`PAUTA_OFICIAL.md`). Los cambios principales: el desarrollo tiene máximo 5 páginas, el video es de 5 a 10 minutos con voz y pesa 30 puntos, y se exigen diapositivas, la declaración de IA con 6 campos y 6 o más fuentes en APA 7.
**Costo:** el informe de 15 apartados que pensaba el prompt pasa a un desarrollo de 5 páginas, con el detalle en los anexos.

## 25-11-2026 · Modelo v3: `eliminados`, `actualizado` por hábito y confianza con `ultimo` (F3a)
**Decisión:** al modelo de la sección 4.1 se agregan tres campos: `eliminados` (id → ms del borrado), `perfil.subirCondicion` y `mascota.ultimo` (último día que sumó confianza a cada mascota). `actualizado` es un número en ms.
**Motivo:** con la unión de marcas, un hábito borrado en un teléfono volvería desde el otro; la lápida lo impide si el borrado es más nuevo que la última edición. `ultimo` hace que un día cuente una sola vez por mascota, así marcar y desmarcar no infla la confianza. `subirCondicion` es la opción "no subir mi condición a la nube" (Ley 21.719).
**Costo:** las lápidas crecen con cada hábito borrado (unos 30 bytes cada una; despreciable frente al límite de 1 MiB del documento).

## 25-11-2026 · Puntos derivados con piso en 0; la unión de marcas no propaga un desmarcado (F3a)
**Decisión:** `puntos = max(0, 10 × marcas + 30 × semanas con la meta − compras)` (`src/utils/puntos.ts`). Las semanas van de lunes a domingo y se calculan en una pasada con `numeroDia`. Comprar falla si no alcanza (`tienda.ts`), así que el saldo solo llega a 0 si alguien desmarca después de comprar; lo comprado no se pierde.
**Limitación reconocida:** la unión de conjuntos (sección 4.1) no sabe de desmarcados: si se desmarca un día en un teléfono y el otro lo tenía marcado, al sincronizar vuelve a aparecer. Se eligió así porque perder un día marcado duele más que tener que desmarcarlo dos veces. Va a las limitaciones del informe.

## 25-11-2026 · Pruebas de reglas con el emulador: `@firebase/rules-unit-testing` (dev) y `firebase-tools@13.35.1` por `npx` (F3b)
**Decisión:** `@firebase/rules-unit-testing` 6.0 como dependencia de desarrollo (instalada con `npx expo install -- --save-dev`). `firebase-tools` no se instala: el script `npm run test:reglas` lo corre con `npx` y una versión fija. Proyecto `demo-racha-salud` (el emulador no toca el proyecto real ni pide iniciar sesión).
**Motivo:** el prompt exige probar las reglas. Ninguno de los dos entra al APK (no son dependencias de la app), así que no suman tamaño ni RAM. Se usa la 13.35.1 porque firebase-tools 15 exige Java 21 y el PC tiene Java 17.
**Costo:** la primera vez, `npx` descarga firebase-tools y el emulador (unos 100 MB, fuera del proyecto).

## 25-11-2026 · `getReactNativePersistence`: declaración de tipos propia (F3b)
**Verificado** en `node_modules/@firebase/auth` 1.13.11 (firebase 13.4.0): la función existe en la versión React Native (`dist/rn`, que Metro elige con la condición `react-native`) y su comentario indica importarla desde `firebase/auth`; los tipos públicos no la declaran (problema conocido, firebase-js-sdk#9316). **Decisión:** `src/types/firebase-rn.d.ts` completa solo el tipo. Firestore se inicia con `initializeFirestore(app, { ignoreUndefinedProperties: true })` y caché en memoria (sin IndexedDB en React Native).

## 25-11-2026 · Firebase se inicia a pedido y el documento se valida al bajar (F3b)
**Decisión:** `nube.ts` crea la app de Firebase en el primer uso. Todo lo que baja pasa por `migrar` (la misma validación que los datos del teléfono). El hook `useCuenta` sincroniza al abrir, al pasar a segundo plano y cada 60 s solo si `datos` cambió (comparación por referencia, sin red).
**Limitación:** si se cierra sesión y se entra con otra cuenta en el mismo teléfono, los datos locales se unen con los de la nueva cuenta. Para separar cuentas hay que usar "Borrar mis datos" antes.

## 25-11-2026 · Recordatorios diarios inexactos y permisos bloqueados (F3e)
**Decisión:** un recordatorio diario por hábito con `SchedulableTriggerInputTypes.DAILY` (entrega "bestEffort"), identificador = id del hábito, canal `recordatorios` creado antes de pedir el permiso (Android 13+). Se bloquean `SCHEDULE_EXACT_ALARM` y la ubicación en `app.json` (`blockedPermissions`).
**Motivo:** la hora exacta no hace falta para un aviso amable, y la alarma exacta pide un permiso especial (Android 14 lo niega por defecto). Ubicación: la app no la usa (minimización y regla 3 de eficiencia). Docs SDK 58 revisadas el 25-11-2026.
**Detalle:** los recordatorios viven en el teléfono. Si un hábito llega con hora desde la nube (otro teléfono), `useHabitos` lo programa aquí cuando ya hay permiso; si se borró en otro teléfono, lo cancela.

## 25-11-2026 · Podómetro: conteo desde que se abre Hoy (F3e)
**Decisión:** `Pedometer.watchStepCount` solo con Hoy enfocada y la app activa (`useFocusEffect` + `AppState`), con `remove()` en la limpieza. El permiso de actividad física se pide desde una tarjeta que explica para qué sirve. No se marca solo: la meta de los estudios no es una cifra diaria fija ("unos 2.000 pasos más", Bondzie; "5.000 separaban activos de poco activos", Borges), así que no se inventa un umbral.
**Limitación:** en Android `getStepCountAsync` no existe (docs SDK 58): no hay historial del día; se dice en la app ("desde que abriste Hoy") y va al informe. Expo Go en Android no trae el permiso: se prueba con el APK.

## 25-11-2026 · Tope de escala en los números del calendario y las flechas (F3c)
**Decisión:** `maxFontSizeMultiplier={1.4}` solo en el número de cada celda (círculo de 36 dp dentro de 48 dp) y en los glifos ‹ › y − +. El resto del texto escala completo.
**Motivo:** con letra 2,0 el número de dos cifras no cabe en el círculo y empuja la grilla fuera de 336 dp (lección 4 de la v1). TalkBack lee la etiqueta completa igual.

## 25-11-2026 · Puntos con caché por arreglo y actualización por semana (F3f, medición propia)
**Problema medido:** el toque completo de la v2 (rachas de los 5 hábitos + puntos + lista del día + conteos de las 30 celdas, 2.448 marcas) daba en Node **sin JIT** (aproximación a Hermes, `npm run medir:sin-jit`) **1.056 µs de mediana y 1.484 µs de p95**: sobre la meta de 1 ms. Con JIT: 172 / 287 µs. Los puntos se llevaban 127 µs con JIT porque recorrían todas las marcas.
**Cambio:** `semanasCumplidas` en caché `WeakMap` por arreglo de marcas (como la racha máxima de la v1) y `alternarDiaConPuntos`, que llama a `alternarDia` sin cambiarlo y actualiza la caché mirando solo la semana del día tocado (dos búsquedas binarias). Una prueba compara contra el recálculo completo.
**Resultado:** sin JIT **316 µs de mediana y 515 µs de p95**; con JIT 70 / 102 µs. Unir con la nube 2 años de datos: ~1 ms de mediana sin JIT. Falta repetirlo en el teléfono (F4, "Datos y medición").

## 25-11-2026 · Cambios tras la primera prueba en el teléfono (F4)
**Contexto:** el usuario instaló el APK y anotó sus observaciones en `docs/entrega/verificacion_telefono.md`. Como referencia de estilo mostró un onboarding de otra app (una pregunta por pantalla, tarjetas grandes, promesa final). De ese ejemplo **no** se toman las preguntas de sexo, peso ni edad: chocan con la minimización (Ley 21.719, sección 4.1).
- **Tamaño de letra elegido en la app** (onboarding y Perfil: Normal 1,0 · Grande 1,2 · Muy grande 1,35) y **tope de 1,5 a la letra del sistema**. Todo el texto pasa por `components/Texto.tsx` y los campos por `Campo.tsx` (una prueba lo exige). El máximo, 1,35 × 1,5 ≈ 2,0, cubre el 200 % de WCAG 1.4.4 sin las letras de 2,0 × 1,35 que rompían filas. Reemplaza la regla anterior "el texto corrido escala completo". La preferencia es del teléfono (AsyncStorage `racha:letra`), no sube a la nube. Base tipográfica +1 sp (cuerpo 18, secundario 16, leyenda 14).
- **Consentimiento:** Continuar ya no se apaga. Si hay una condición sensible sin aceptar, el pie pregunta "Acepto que se use…" o "Seguir sin usar mi condición". La tarjeta de consentimiento se resalta. Las casillas de opción se ven siempre (antes solo aparecía el ✓) y los campos tienen borde claro de 2 dp y 56 dp de alto.
- **Firma con huella:** el compromiso se firma manteniendo el dedo 1,2 s sobre una huella dibujada abajo de la pantalla. No lee la huella. Se quitó el enlace "o toca aquí"; con TalkBack la acción "activar" firma igual.
- **Círculo para marcar visible:** borde #A3A7AF de 2,5 dp (7,4:1 sobre la tarjeta) y 36 dp. Antes era punteado #2A2C31 (≈1,3:1, no se veía). Pista en Hoy mientras no hay nada marcado.
- **Permiso de pasos al agregar un hábito de pasos:** la ficha muestra la tarjeta de permiso apenas se agrega (`usePermisoPasos`, sin contar). Contar sigue siendo solo con Hoy visible.
- **Hora exacta del recordatorio:** en Android se usa el reloj nativo del sistema (`@react-native-community/datetimepicker` 9.2.1, instalado con `npx expo install`, versión de Expo SDK 58). Paquete fuera de la lista 4.3: su código Android pesa 149 KB y no corre nada en segundo plano. Los botones de ±30 min no dejaban elegir la hora que se quería.
- **Hábitos propios:** "Crear mi propio hábito" (Hoy y Explorar) con nombre y días a la semana. Sin estudio ni "cómo se logra", y la ficha lo dice junto al aviso médico. No cambia el modelo v3 (`origen` ya era opcional) ni las reglas de Firestore.

## 25-11-2026 · Pasos por día y arreglos del QA en el teléfono (1.0.2)
**Pedido del usuario:** ver cuántos pasos lleva hoy (Hoy) y cuántos dio cada día (Calendario).
**Decisión:** `PasosProvider` escucha el podómetro del sistema mientras la app está en primer plano, en cualquier pantalla (antes solo con Hoy visible), y solo si hay un hábito de pasos. Suma la diferencia de cada lectura al día de hoy y guarda `día → pasos` en el teléfono (`racha:pasos`, 400 días, agrupado cada 2 s y al pasar a segundo plano). No sube a la nube: no cambia el modelo v3 ni las reglas. "Borrar mis datos" lo borra.
**Limitación (va al informe):** expo-sensors no entrega el historial del día en Android (`getStepCountAsync` es solo de iOS), así que la cifra es lo caminado con la app abierta, no el total del día. El total real pediría Health Connect (otro paquete nativo, permisos de salud y la app de Health Connect): se deja como trabajo futuro.
**Arreglos del QA (`docs/entrega/qa_telefono.md`):** texto de la v1 "la app no cuenta pasos" corregido; etiquetas de pestañas fuera de la escala de la app (`escalar={false}`, tope 1,4 y ajuste al ancho); franja negra bajo la barra de estado; Explorar con "Ver todos los hábitos (29)"; "Sincronizar ahora" siempre visible (su aparición movía la pantalla y el toque caía en otra opción); botón Guardar y días en una fila dentro del contenido, visibles con el teclado; círculo apagado en días no editables; "+10" superpuesto y que se desvanece a los 1,5 s (la fila ya no crece); días que faltan para el siguiente nivel de la mascota; la meta semanal del perfil explica que vale para los hábitos propios; README e informe: los avisos pueden llegar hasta 1 h tarde (`window=+1h` en `dumpsys alarm`).
**Hallazgo 5 (perfil con consentimiento y sin condiciones):** explicado, no es un error de código. Si la condición no se sube a la nube y se entra en un teléfono sin datos (reinstalar o "borrar mis datos" y volver a iniciar sesión), el perfil llega sin condiciones, como se prometió. Explorar → "Ver todos" evita quedar con solo 3 hábitos.

## 25-11-2026 · Racha visible, estadísticas por hábito e hitos (tras comparar con apps similares)
**Contexto:** comparación con Loop, Streaks, Habitify, Habitica, Finch y la racha de Duolingo. Hallazgo: la racha máxima por hábito (pedida por el T08) se calculaba pero casi no se mostraba.
- **Racha a la vista:** cada fila de Hoy dice "Racha N · máxima M". La ficha (catálogo y hábito propio) tiene "Tu avance": racha actual, máxima, semanas seguidas con la meta (`rachaSemanal` de la v1), próximo hito y una grilla de las últimas 12 semanas (84 celdas con `map` y key AAAA-MM-DD, una sola etiqueta para TalkBack), como el historial de Loop y Habitify.
- **Hitos 7, 14 y 30 días seguidos (+50 puntos cada uno):** se celebran en Hoy al llegar justo al umbral. Derivados de las marcas como el resto de los puntos (no se guardan): fallar después no los quita; desmarcar el día que unía el tramo sí. Duolingo reporta que con racha de 7 la gente vuelve 2,4 veces más al día siguiente (dato de la propia empresa, no aislado).
- **Rendimiento:** la caché de hitos pasa al arreglo nuevo mirando solo el tramo del día tocado (dos búsquedas binarias), igual que las semanas. Una prueba la compara con recalcular todo. Toque v2 sin JIT: 357 µs de mediana y 886 µs de p95 (PC cargado; antes 316 / 515 en otra medición). Sigue bajo 1 ms; confirmar en el teléfono.
- **No se hizo hoy:** día libre comprado con puntos (toca la lógica de rachas de la v1) y exportar datos (portabilidad, Ley 21.719): quedan como mejoras siguientes.

## 26-11-2026 · Se quita el podómetro (1.0.4)
**Problema (usuario, tras usarlo):** "no hace nada ni es funcional en el día a día". El podómetro solo contaba con la app abierta: Android suspende la app en segundo plano y `expo-sensors` no entrega el total del día en Android.
**Alternativas descartadas antes de la entrega:** servicio en primer plano (notificación fija, batería, choca con la regla "en segundo plano no corre nada"); módulo nativo que lea el contador del sistema al abrir (código nativo nuevo sin margen para probarlo); Health Connect (depende de otra app que registre pasos).
**Decisión:** quitar `expo-sensors`, `PasosProvider`, la tarjeta de permiso, los pasos por día y el permiso `ACTIVITY_RECOGNITION` (ahora en `blockedPermissions`). "Borrar mis datos" también limpia la clave vieja `racha:pasos`. El campo `pasos` del modelo v3 se conserva para leer datos viejos. Los hábitos de pasos se marcan a mano. Siguiente versión: leer los pasos desde Health Connect.
