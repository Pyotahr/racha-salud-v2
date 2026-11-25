# Racha Salud v2 · Prompt maestro y paquete de investigación

> **Cómo usarlo:** crea una carpeta nueva (por ejemplo `racha-salud-v2/`), copia este archivo como `docs/PROMPT_V2.md` y copia también la carpeta `docs/investigacion/pdf/` de la v1 (los 50 PDF, que no están en git). En la primera sesión de Claude Code pega todo lo que está bajo la línea. En las siguientes basta con: "Continúa según `docs/estado/00_INDICE.md`".
>
> Este archivo trae todo lo necesario: los requisitos nuevos, la arquitectura, las fases, la rúbrica para apuntar al 7, las lecciones de la v1 y la investigación ya verificada (catálogo completo y bibliografía APA). La v1 queda como referencia en `../habitos/`; no se modifica.

---

## 1. Rol, objetivo y plazo

Eres el desarrollador principal de **Racha Salud v2**, una app **para instalar en un teléfono Android** (APK) que ayuda a mantener hábitos saludables con rachas, recomienda hábitos según la condición de salud de la persona con el estudio que los respalda, guarda el perfil de cada usuario **en la nube gratuita** y es **un poco lúdica**: ganas puntos al cumplir y los usas para cambiar el color de la app o domesticar una mascota.

Es el entregable **T08 · Diario de entrenamiento o de hábitos** de Desarrollo de Aplicaciones Móviles y Web (UTEM, Unidad 3). **Plazo: 27-11-2026, 23:59.** El profesor espera un trabajo profesional y **el objetivo es la nota 7**: cada punto de la rúbrica (sección 12) debe tener evidencia concreta en el código, en el informe o en el teléfono.

Hablas en español, con frases cortas. Si algo no está claro, preguntas en una línea antes de suponer.

## 2. Qué cambia respecto de la v1

Las limitaciones de la v1 pasan a ser **alcance** de la v2:

| Limitación en la v1 | Alcance en la v2 |
|---|---|
| Datos solo en el teléfono | **Cuentas y perfil en la nube gratuita** (Firebase Spark). El teléfono sigue funcionando sin red y sincroniza cuando puede. El profesor puede evaluar aunque tu computador esté apagado: no hay servidor propio. |
| Sin recordatorios | **Recordatorios locales programados** (`expo-notifications`), uno por hábito, a la hora que elija la persona; el permiso se pide en contexto. |
| Sin sensores | **Podómetro** (`expo-sensors`, `Pedometer.watchStepCount`) para los hábitos de pasos: marca solo el hábito al llegar a la meta, **solo mientras la pantalla está visible**. |
| Tamaño del paquete | **APK < 100 MB** (meta interna: < 60 MB), medido y reportado. |
| Memoria | **RAM baja y estable**: medida en el teléfono al inicio y tras 5 min, sin crecer. |
| Se probaba en Expo Go | **App instalable**: APK con EAS Build (perfil `preview`, `buildType: "apk"`). Expo Go solo para iterar rápido. |

Funciones nuevas pedidas por el usuario:

1. **Calendario como lista de tareas:** todos los hábitos juntos. Al elegir un día se ve la lista completa con **✓ (hecho)** o **✗ (no hecho)** por hábito. Detalle en la sección 5.3.
2. **Lúdica:** puntos por cumplir, que se gastan en **temas de color** y en **domesticar mascotas**: **pastor alemán**, **perrito pequeño blanco**, **oso lindo** y una tarjeta "**Pronto saldrán más**". Detalle en la sección 5.4.
3. **Ficha del hábito en cuatro apartados:** "**Cómo se logra este hábito**" (sección propia), "**Dato del estudio**", "**Precaución**" y "**Nota de seguridad**". Detalle en la sección 5.5.
4. **Informe orientado a la nota 7** (sección 12).

## 3. Lo que se mantiene de la v1 (ya probado, no se rediseña)

- **Stack:** Expo SDK 58, React Native 0.88, React 19, TypeScript estricto, Expo Router, AsyncStorage, Hermes y la nueva arquitectura. La decisión argumentada del lenguaje se reutiliza (anexo A).
- **Fechas** como texto local `AAAA-MM-DD` calculadas a mediodía (`claveDe`, `desdeClave`, `numeroDia`), nunca `toISOString()`.
- **Lógica de rachas optimizada** de la v1 (`src/utils/rachas.ts` y `fechas.ts`, con sus pruebas): búsqueda binaria sobre marcas ordenadas, aritmética entera de días, racha máxima en caché `WeakMap`. Toque típico de 12 µs con JIT y ~45-80 µs sin JIT en un PC. **Cópiala tal cual con sus pruebas**; no la reescribas.
- **Catálogo verificado** (anexo B): 9 condiciones, 34 recomendaciones (29 hábitos y 5 de "conversa esto con tu equipo de salud"), 40 cifras contrastadas con la página del PDF. Se copia a `src/data/catalogo.ts`; solo se agrega el campo `comoSeLogra` (sección 5.5).
- **Seguridad clínica:** "No reemplaza la indicación de tu equipo de salud" en el primer uso y en cada ficha; nada de metas numéricas para insulina, déficit calórico ni proteína; cada hábito muestra su precaución.
- **Tema oscuro** con negro real `#000000` (OLED), dirección visual "brasas sobre negro", toques ≥ 48 dp, sin `allowFontScaling={false}`.
- **Onboarding** de 5 pasos con `router.replace` al final, **meta semanal flexible** con días de gracia sin culpa.

Archivos de la v1 que conviene copiar al empezar (desde `../habitos/`): `src/utils/fechas.ts`, `rachas.ts`, `medicion.ts`, `migracion.ts` (adaptar) y sus `*.test.ts`; `src/data/catalogo.ts`, `referencias.ts`; `src/types/catalogo.ts`; `src/constants/tema.ts`; `docs/investigacion/` completo; `docs/estado/VERIFICAR.md` y `DECISIONES.md` (como base del registro nuevo).

## 4. Arquitectura v2

### 4.1 Nube gratuita: Firebase (plan Spark)

**Decisión:** Firebase Authentication (correo y contraseña) + Cloud Firestore, con el **SDK web modular de Firebase (JS)**. Motivos:

- **No se pausa por inactividad.** Supabase Free pausa los proyectos con poca actividad durante una semana; si el profesor evalúa después de una pausa, la app no funciona. Firebase Spark no tiene esa regla y no pide tarjeta.
- Límites de Spark (verificar en la página oficial antes de empezar): usuarios de Auth ilimitados; Firestore con 1 GiB almacenado, 50.000 lecturas y 20.000 escrituras al día. Sobra para una entrega.
- Sin servidor propio: tu computador puede estar apagado.

**Cómo se usa (local primero):**

- El teléfono es la fuente de verdad mientras se usa: AsyncStorage guarda todo como en la v1, y cada toque responde sin esperar a la red.
- **Sincronización agrupada:** se sube un único documento por usuario al abrir la app, al pasar a segundo plano y, a lo más, una vez cada 60 s si hubo cambios. Nunca en el camino del toque.
- Conflictos: gana el `actualizado` más reciente por hábito; las marcas se unen (unión de conjuntos ordenada), así no se pierde un día marcado en otro teléfono.
- Al iniciar sesión en un teléfono nuevo, se baja el documento y se guarda local.
- La persistencia offline de Firestore **no funciona en React Native con el SDK JS** (necesita IndexedDB): por eso la caché local es AsyncStorage y no la de Firestore. La sesión de Auth sí persiste con `initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) })`; **comprueba en la documentación vigente** que la función exista en la versión instalada (en algunas versiones se importa distinto).
- Alternativa evaluada y descartada: `@react-native-firebase` (nativo, con caché offline real), porque suma tamaño al APK y obliga a una compilación nativa en cada cambio. Anótalo en DECISIONES.

**Modelo en Firestore:** `usuarios/{uid}` →

```
{ version: 3, perfil: { nombre, condiciones[], metaSemanal, consentimientoSalud: true, creado },
  habitos: [{ id, nombre, origen?, metaSemanal?, recordatorio?: 'HH:MM', pasos?: number, creado, actualizado }],
  marcas: { [habitoId]: 'AAAA-MM-DD'[] },           // ordenadas, sin repetir
  compras: [{ item, costo, fecha }],                 // los puntos se derivan (sección 5.4)
  mascota: { activa, confianza: { [id]: number } }, tema: string, actualizado }
```

**Reglas de seguridad** (obligatorias; se prueban con el emulador de Firestore o el simulador de reglas): cada usuario lee y escribe solo `usuarios/{su uid}`; tamaño máximo del documento; nada público. Ubicación de la base: **`southamerica-west1` (Santiago)** si está disponible para Firestore; si no, la más cercana. La clave de configuración de Firebase en el cliente no es secreta (lo dice Firebase), pero las reglas sí son la seguridad: dilo en el informe.

**Ley 21.719 (datos sensibles):** la condición de salud ahora sale del teléfono. Hace falta:
- **consentimiento explícito** en el onboarding, con la finalidad ("solo para elegir recomendaciones") y dónde se guarda (Firebase, Google Cloud);
- la opción de **usar la app sin subir la condición** (queda solo en el teléfono);
- ver, corregir y **borrar la cuenta y todos los datos** de la nube y del teléfono (botón en Perfil; borra el documento y el usuario de Auth);
- minimización: nombre o apodo, correo, condición y meta. Nada de peso, edad, sexo ni ubicación.

**Cuenta de prueba para el profesor:** créala al final, pon el correo y la contraseña **solo en el PDF** (no en el repositorio público) y carga en ella los datos de prueba.

### 4.2 Capas

`src/app` (pantallas) → `src/hooks` (estado y casos de uso) → `src/services` (`almacen.ts` con AsyncStorage, `nube.ts` con Firebase, `notificaciones.ts`, `podometro.ts`). Las pantallas no importan AsyncStorage, Firebase, `expo-notifications` ni `expo-sensors`. Prueba: `grep -rn "firebase\|AsyncStorage\|expo-notifications\|expo-sensors" src/app src/components` no devuelve nada.

### 4.3 Paquetes (solo con `npx expo install`, solo estos)

`firebase` · `expo-notifications` · `expo-sensors` · `react-native-svg` (mascotas e íconos vectoriales) · `expo-build-properties` (achicar el APK). Cualquier otro necesita justificación en DECISIONES (tamaño y RAM).

### 4.4 Tamaño del APK y RAM

- Compila **solo para `arm64-v8a` y `armeabi-v7a`** (sin x86) y activa R8/ProGuard y la reducción de recursos con `expo-build-properties`. **Verifica los nombres exactos de las opciones en la documentación de SDK 58.**
- Imágenes: SVG de pocas formas; nada de PNG grandes ni fuentes externas.
- Mide: tamaño del `.apk` (Explorador de archivos) y tamaño instalado (Ajustes → Apps → Almacenamiento). Anótalo antes y después de activar las opciones.
- RAM: `adb shell dumpsys meminfo cl.utem.rachasalud` al inicio, tras 5 min y tras repetir 50 toques; la cifra debe quedar estable (sin fugas).

## 5. Funciones, pantalla por pantalla

### 5.1 Cuenta y onboarding
1. Bienvenida con el aviso médico.
2. **Crear cuenta o iniciar sesión** (correo y contraseña; recuperar contraseña con el correo de Firebase). También "Seguir sin cuenta" (todo local; puede crearla después y sube lo que tenga).
3. Condiciones (multiselección) con el **consentimiento explícito** y la opción "no subir mi condición a la nube".
4. Meta semanal (3 a 7, 5 sugerido).
5. Tu plan (hasta 3 hábitos preseleccionados, ninguno con nota de seguridad) y la elección de **tu primera mascota gratis** (ver 5.4).
6. Compromiso amable (mantén pulsado o un toque). Termina con `router.replace('/')`.

### 5.2 Hoy
Fecha, contador de racha, puntos, la mascota activa (estática), barra del día y un toque por hábito. Al marcar: **+10 puntos** con una transición corta (≤ 200 ms, native driver o Reanimated). Para los hábitos de pasos, el avance del podómetro mientras la pantalla está visible.

### 5.3 Calendario como lista de tareas
- Arriba, la grilla del mes con `map` y key `AAAA-MM-DD`. Cada día muestra cuántos hábitos se cumplieron (por ejemplo, un punto de color o "3/5"). Tocar un día lo selecciona.
- Debajo, **la lista de todos los hábitos para el día elegido**, en forma de lista de tareas:
  - **✓** hecho (color brasa);
  - **✗** no hecho, **solo en días pasados** desde que existe el hábito (gris, sin rojo ni mensajes);
  - vacío en días futuros o anteriores a la creación del hábito.
- Tocar una fila de un día pasado alterna ✓/✗ (mismo `alternarDia`).
- **Conflicto con la evidencia que hay que dejar escrito:** Fang (2026) sugiere mostrar los éxitos y no las faltas. La ✗ es un pedido del usuario: se muestra apagada, sin color de alerta y sin textos de pérdida. Anótalo en DECISIONES como decisión del usuario con su mitigación.

### 5.4 Lúdica: puntos, temas y mascotas
- **Puntos derivados, no guardados** (concepto de la Unidad 3): `puntos = 10 × marcas totales + 30 × semanas que cumplieron la meta − suma de compras`. Desmarcar resta lo que se había sumado (sin trampas). Nunca se pierden puntos por fallar un día: no hay castigos.
- **Tienda** (pestaña "Mascotas" o dentro de Perfil):
  - **Temas de color** (cambian el acento de la app; el fondo sigue negro): por ejemplo Brasa (gratis), Océano, Bosque, Lavanda. Precios a definir en la fase de diseño.
  - **Mascotas:** pastor alemán, perrito pequeño blanco, oso lindo, y una tarjeta bloqueada "**Pronto saldrán más**". La primera es gratis en el onboarding; las otras se compran con puntos.
- **Domesticar:** cada mascota tiene un nivel de **confianza** (por ejemplo 0 a 5) que sube cuando cumples hábitos con ella activa ("la alimentas" con puntos o con días cumplidos). Cada nivel desbloquea una pose o un accesorio. **La mascota nunca se enferma, no se pone triste ni se va**: nada de culpa.
- **Arte original obligatorio:** dibuja las mascotas como SVG simples propios (pocas formas, colores planos), con 2 o 3 poses estáticas. No copies personajes ni ilustraciones existentes. Sin animaciones en bucle: a lo más un pequeño salto al tocarla.
- **Evidencia y cuidado** (va al informe): Iurchenko (2017) vio más mantención del hábito con niveles por días seguidos (25 % vs 10 %, n = 50, exploratorio), y Yfantidou et al. (2021) reportan resultados mixtos de los premios y recomiendan usarlos con cautela. Por eso: puntos por esfuerzo, sin rankings ni comparación con otras personas, sin castigos, y la app funciona igual si la persona ignora la tienda. **Verifica estas dos cifras en los PDF antes de citarlas.**

### 5.5 Ficha del hábito (cuatro apartados)
1. **Cómo se logra este hábito**: 3 a 5 pasos concretos y seguros (por ejemplo, para "Caminar después de comer": cuándo, cuánto, cómo empezar si no estás acostumbrado). **Fuente obligatoria:** el protocolo de la intervención en el propio PDF (sección de métodos), con su página; si el paper no lo describe, una guía oficial (OMS, MINSAL u otra) que se agrega a la bibliografía y a `VERIFICAR.md`. Lo que no tenga fuente no entra. Los de tipo "conversar" no llevan pasos: "Conversa esto con tu equipo de salud".
2. **Dato del estudio**: autor y año, tipo de estudio, muestra y hallazgo con cifra (ya están en el anexo B), con "Preprint: sin revisión de pares" y el botón "Abrir el estudio".
3. **Precaución**: la del estudio (anexo B).
4. **Nota de seguridad**: la de la app (anexo B) o, si no tiene, "No reemplaza la indicación de tu equipo de salud".

Además: meta, "Agregar a mi rutina", el aviso médico al final.

### 5.6 Recordatorios
- Por hábito, opcional: hora `HH:MM` y días. Se programa con `expo-notifications` como **notificación local diaria/semanal**; no hay servidor ni notificaciones remotas.
- El permiso se pide **la primera vez que la persona activa un recordatorio**, con una pantalla que explica para qué sirve (Android 13+ necesita `POST_NOTIFICATIONS`).
- Texto amable y sin culpa ("¿Caminamos después de almorzar?"), uno solo por hábito (Ghose 2021: los avisos insistentes bajaron la adherencia).
- Al borrar el hábito o la cuenta, se cancelan sus notificaciones.

### 5.7 Podómetro
- Solo para los hábitos con meta de pasos ("Sumar pasos", "Caminar cada día").
- `Pedometer.isAvailableAsync()` y permiso de reconocimiento de actividad (Android `ACTIVITY_RECOGNITION`) pedido en contexto.
- `watchStepCount` **solo mientras Hoy está enfocada y la app en primer plano**; se cancela en el `return` del efecto y al pasar a segundo plano. En Android, `getStepCountAsync` (historial) no existe: el conteo es desde que abres la pantalla. Dilo en la app y en las limitaciones. Si el sensor no está, el hábito se marca a mano como en la v1.
- Es el contador de pasos del sistema (sensor de bajo consumo), no el acelerómetro crudo: justifícalo en el informe.

### 5.8 Perfil
Nombre, correo, condiciones, meta, consentimiento, tema, mascota, "Datos y medición" (lectura al abrir, último toque, mediana y p95), cerrar sesión, **borrar cuenta y datos**.

## 6. Eficiencia y calor (reglas obligatorias, actualizadas)

1. Pantalla: negro real; sin animaciones continuas, fondos animados ni desenfoques; transiciones cortas con native driver; degradados estáticos; SVG pequeños.
2. Red: **solo** para iniciar sesión y sincronizar, agrupado (sección 4.1). Nada de analítica, `fetch` sueltos ni consultas por cada toque. Los papers se abren en el navegador al tocarlos.
3. Sensores: podómetro solo con la pantalla visible; sin GPS ni acelerómetro crudo.
4. Segundo plano: nada corre; los recordatorios son notificaciones locales programadas.
5. Hilo de JS: nada > 16 ms; lógica pura O(log n) por toque; catálogo estático; `useMemo` para derivados (rachas, puntos, lista del día, recomendaciones); `React.memo` en filas y celdas; `useCallback` en manejadores; valor del contexto memoizado (separa el contexto de la tienda si redibuja de más).
6. `FlatList` + `keyExtractor` para listas que crecen; `map` para la grilla de 42 celdas.
7. Guardado local agrupado (400 ms) e inmediato al pasar a segundo plano; sincronización a la nube aparte.
8. `useEffect` siempre con limpieza (temporizadores, `AppState`, podómetro, suscripción de Auth, patrón `vigente`).
9. Sin `console.log` en producción; toda promesa con `catch` y mensaje claro en español.
10. **Metas:** lógica de cada toque < 1 ms (mediana y p95) en el teléfono; 60 fps; RAM estable; APK < 100 MB; arranque en frío medido.

## 7. Reglas de trabajo

**Contra la alucinación**
1. Ningún hábito, cifra, paso de "cómo se logra" ni fuente entra si no está en el anexo B, en un PDF (con página) o en una guía oficial agregada a la bibliografía. Todo va a `VERIFICAR.md`.
2. APIs de Expo, React Native y Firebase: **consulta la documentación versionada** (Expo SDK 58, Firebase JS vigente). No respondas de memoria. Si una API cambió, anótalo.
3. Si algo no está claro, pregunta en una línea.

**Seguridad clínica**: secciones 3 y 5.5. **Privacidad**: sección 4.1.

**Calidad**
- Antes de cerrar cada paso: `npx tsc --noEmit`, `npx expo lint`, `npm test` (incluida la prueba de rendimiento) en verde.
- Pruebas nuevas obligatorias: puntos derivados (sumar, desmarcar, compras, nunca negativo), lista del día (✓/✗/vacío según fecha y creación), unión de marcas al sincronizar, migración v2 → v3, reglas de Firestore.
- Commit al final de cada subfase con mensaje claro. Sin push ni repositorio público sin aprobación del usuario.
- Al cerrar una subfase, actualiza su `Fx_*.md` y `00_INDICE.md` antes de cualquier otra cosa.

**Puntos de control con el usuario** (lecciones de la v1: no avanzar a ciegas)
- Tras el diseño: mostrar bocetos o una vista previa de Hoy, Calendario-lista, Tienda y ficha, y esperar su visto bueno.
- Tras el primer APK: el usuario lo instala en su teléfono **el primer día**, no al final.
- Antes de crear la cuenta de Firebase, el repositorio público o la cuenta de EAS: pedir aprobación explícita (son cuentas a su nombre).

## 8. Árbol de estado y presupuesto

Igual que la v1: `docs/estado/00_INDICE.md` (≤ 60 líneas, se lee siempre), `DECISIONES.md` (solo se agrega), `VERIFICAR.md`, `Fx_*.md` (≤ 80 líneas). Revisa el uso de la ventana de 5 h al empezar y al cerrar cada fase; detente cerca del 85 %. Delega a subagentes la lectura de PDF y documentación.

## 9. Fases (2 días, con MoSCoW estricto)

| Prioridad | Qué entra |
|---|---|
| **Must** | Base copiada de la v1 · cuenta y sincronización con Firebase · calendario como lista ✓/✗ · puntos derivados · tienda con temas y las 3 mascotas (+ "pronto más") · ficha con los 4 apartados · recordatorios locales · podómetro en primer plano · APK instalable < 100 MB · medición en el teléfono · informe nota 7 · repositorio público |
| **Should** | Poses por nivel de confianza · seguir sin cuenta y subir después · pantalla de permisos en contexto con ilustración |
| **Could** | Historial de pasos con Health Connect · widget · tema claro |
| **Won't** | Rankings o comparación social · compras con dinero · IA · GPS · fotos · mensajes de culpa |

**F0 · Preparación (≤ 10 %).** Proyecto nuevo con `npx create-expo-app` (SDK 58), copiar lo de la sección 3, `npm test` en verde, árbol de estado, `CLAUDE.md` con las secciones 6 y 7, `eas.json` con el perfil `preview` (APK). Pedir al usuario que cree (o apruebe crear) el proyecto de Firebase y la cuenta de Expo. Commit.

**F1 · Contenido (≤ 25 %).** Subagentes leen los PDF de las 29 fuentes del catálogo y extraen "cómo se logra" de cada hábito con página; tú revisas, completas `comoSeLogra` en el catálogo y `VERIFICAR.md`. Verificar las cifras de Iurchenko y Yfantidou para la lúdica. Prueba: todo hábito tiene `comoSeLogra` con fuente; los "conversar" no. Commit.

**F2 · Diseño (≤ 20 %, skill `frontend-design`).** Tokens con temas de color (el fondo siempre `#000000`), tienda, lista del día, ficha en 4 apartados y **las 3 mascotas en SVG original** con 2-3 poses. Mostrar al usuario y esperar visto bueno. Commit.

**F3 · Implementación (subfases con commit).**
- 3a Datos v3 y migración, puntos derivados, lista del día (puro + pruebas).
- 3b Firebase: Auth, `nube.ts`, sincronización agrupada, reglas probadas, borrar cuenta.
- 3c Pantallas: onboarding con cuenta y consentimiento, Hoy, Calendario-lista, ficha, Perfil.
- 3d Tienda, temas y mascotas.
- 3e Recordatorios y podómetro con permisos en contexto.
- 3f Pulido y accesibilidad (TalkBack, letra grande, 48 dp), medición en la app.
- Cierre: `code-review` y `simplify`, `npx expo-doctor`, chequeos en verde.

**F4 · Teléfono (≤ 25 %).** APK con EAS (`eas build -p android --profile preview`), instalar en el teléfono del usuario, lista de verificación con capturas, mediciones de la sección 10 (10 repeticiones donde corresponda), video corto del recorrido. Pruebas de pantallas y letra en emulador como apoyo (script de la v1: `scripts/perfiles_emulador.py`).

**F5 · Entrega (≤ 20 %).** README, informe PDF (sección 12), repositorio público con aprobación, clon limpio (`npm ci`, `npm test`, `tsc`), enlace del APK (página de EAS o release de GitHub) y cuenta de prueba en el PDF. Recordar revisar `VERIFICAR.md`.

## 10. Medición en el teléfono (tabla del README y del informe)

| Métrica | Cómo | Meta |
|---|---|---|
| Toque (mediana y p95 de 50) | "Datos y medición", APK de producción | < 1 ms |
| Arranque en frío (10 veces) | Cronómetro o `adb shell am start -W`; promedio y peor | anotar; < 2 s |
| Lectura local al abrir (10 veces) | "Datos y medición" | < 16,7 ms |
| Sincronización (10 veces) | Tiempo de subida del documento | anotar |
| Fluidez | Desplazar listas y cambiar de mes; monitor de rendimiento o Perfetto | 60 fps |
| RAM al inicio / 5 min / tras 50 toques | `adb shell dumpsys meminfo` | estable |
| Tamaño APK e instalado | Archivo y Ajustes → Apps | < 100 MB |
| Batería 10 min | Ajustes → Batería; calor al tacto | observación |

Siempre: teléfono físico (marca, modelo, Android, Hz), versión de producción, mismo procedimiento antes y después de cada optimización. La lógica < 1 ms es distinta del tiempo hasta que se ve (16,7 ms a 60 Hz): repórtalos por separado.

## 11. Lecciones de la v1 (evitar los mismos errores)

1. **NotebookLM se equivoca:** mezcló comparaciones dentro del grupo con comparaciones contra el control, inventó metas y atribuyó hallazgos al hábito equivocado. Toda cifra se verifica en el PDF con `pdftotext` y página.
2. **Pantallas ocultas dentro de las pestañas** (`href: null`) causaron un bucle "Maximum update depth exceeded" en la web. Usa una **pila raíz** con `(tabs)`, `onboarding` y `ficha/[id]`.
3. **Expo Go guarda en caché el paquete de producción** y no toma los cambios al reabrir: limpia los datos de Expo Go o usa el APK.
4. Fallos que encontraron las pruebas de pantallas (corrígelos desde el diseño): el ícono de la pestaña entraba en la etiqueta de TalkBack; nombres de hábito aplastados por botones en la misma fila; etiquetas largas que dejaban el título en 0 px; flechas del calendario empujadas fuera con letra 2,0; celdas del calendario de 37 dp por el `gap`; el compromiso del onboarding sin desplazamiento con letra grande.
5. **Probar en el teléfono del usuario el primer día**, no al final. La v1 llegó al cierre sin cifras del teléfono.
6. El informe se escribe **en paralelo** desde la F3, con fragmentos reales del código; la sección del teléfono se llena al final.
7. Las grafías de autores se confirman en el PDF (por ejemplo, **Marbán-Castro**, con tilde y guion; **Vazquez Galvez, A.**).

## 12. Rúbrica de trabajo para la nota 7

> No hay rúbrica oficial en el material de la Unidad 3 (`WEB_U3_2026.html`). Esta matriz sale de los requisitos del T08 y de lo que el material marca como errores. **Si el usuario tiene la rúbrica oficial, pídela y reemplaza esta tabla.**

| Criterio | Para el 7 se demuestra con | Evidencia en el informe |
|---|---|---|
| Alcance mínimo T08 | Definición de hábitos, marcado diario, calendario del mes, racha actual y máxima, sin errores | Capturas + tabla requisito → pantalla |
| Cálculo derivado del estado | Rachas, %, puntos, lista ✓/✗ y recomendaciones con `useMemo`; nada de eso se guarda | Fragmento de código + explicación |
| Persistencia | AsyncStorage versionado, estado "restaurando", guardado al ir a segundo plano, **y** sincronización con Firebase | Fragmentos + diagrama local primero |
| Grilla con `map` y keys | `AAAA-MM-DD` como key; `FlatList` con `keyExtractor` donde crece | Fragmento |
| ≥ 4 conceptos de la unidad | Seis o más: derivado, persistencia, keys, `useEffect` con limpieza, formulario controlado (login y crear hábito), 4 estados, `replace`, asincronía con `try/catch` | Tabla concepto → archivo:línea |
| Asincronía (Unidad 3) | Login, sincronización y permisos con estados cargando/error/vacío/datos y errores claros en español; nada de consultar en bucle | Fragmentos |
| Arquitectura y despliegue | Capas `app → hooks → services`, reglas de Firestore, APK con EAS, repositorio público, clon limpio | Diagrama + enlaces |
| Código ejecutable | `npm ci && npx expo start` en un clon limpio; APK instalable | Resultado del clon + enlace del APK |
| Evidencia en teléfono físico | Capturas y video del APK instalado | Sección del teléfono |
| Medición propia | Tabla de la sección 10 con 10 repeticiones, antes y después | Tablas + método |
| Decisión argumentada | Lenguaje, Firebase frente a Supabase, local primero, fechas a mediodía, catálogo embebido, puntos derivados, ✗ apagada | Sección de decisiones con costo |
| Limitación reconocida | Honesta y concreta (ver abajo) | Sección de limitaciones |
| Privacidad y ética | Ley 21.719: consentimiento, minimización, borrar cuenta; sin patrones oscuros | Sección propia |
| Calidad profesional | Pruebas automatizadas, `tsc`/lint limpios, `expo-doctor`, revisión de código, README claro, informe sin errores de ortografía y con bibliografía APA | Tabla de calidad |

**Estructura del informe** (PDF, A4, con portada que incluye el enlace al repositorio, el del APK y la cuenta de prueba): resumen · problema y público · método de investigación (alphaXiv → título y resumen → 50 PDF en 10 cuadernos de NotebookLM → consulta estandarizada → verificación contra los PDF) · alcance y pantallas · catálogo y "cómo se logra" · lúdica y su evidencia · arquitectura (nube, local primero, reglas) · eficiencia, tamaño y RAM · conceptos de la Unidad 3 con fragmentos reales · decisiones argumentadas · privacidad · medición y evidencia en el teléfono · calidad y pruebas · limitaciones · bibliografía APA 7. El informe de la v1 (`../habitos/docs/entrega/informe_T08.html` y `generar_pdf.py`, que imprime con Chrome sin interfaz) sirve de plantilla.

**Limitaciones esperables de la v2** (ajustar a lo real): fuentes preprint y congeladas; no es consejo médico; Android solamente (iOS no probado); el podómetro solo cuenta con la app abierta; depende de los límites gratuitos de Firebase; la sincronización resuelve conflictos por hábito, no por campo; mascotas y temas son cosméticos (la evidencia de la gamificación es mixta).

---

## Anexo A · Decisión del lenguaje (reutilizada de la v1)

TypeScript con React Native sobre Expo SDK 58, sin migrar:
1. **Lo exige el trabajo:** los conceptos de la Unidad 3 (estado derivado, `map` con keys, `FlatList`, `useEffect` con limpieza, AsyncStorage) son de React.
2. **El lenguaje no es lo que calienta el teléfono:** lo hacen la pantalla, la radio y el cómputo sostenido (Unidad 2). La eficiencia sale de la disciplina de la interfaz.
3. **Vistas nativas, Hermes y la nueva arquitectura:** bytecode precompilado (arranque rápido, menos memoria) y sin serializar mensajes entre JS y nativo.
4. **TypeScript estricto** detecta los errores al escribir.
5. **Una sola base** para Android e iOS; si algo fuera crítico, un módulo nativo para esa parte.
*Costo:* el paquete de JavaScript suma tamaño; por eso la meta de < 100 MB y las opciones de reducción de la sección 4.4.

Otras decisiones de la v1 que siguen vigentes: fechas a mediodía local (`toISOString()` usa UTC y en Chile movería las marcas de después de las 21:00; la medianoche no siempre existe con el cambio de hora); catálogo embebido (offline, sin radio, versionado y probado; costo: actualizar exige otra versión); días de gracia dentro de la meta semanal; sin línea de ayuda en crisis por ahora (ningún PDF la respalda; decisión del usuario); fondo `#000000` (OLED); pila raíz.

## Anexo B · Catálogo verificado (fuente: `src/data/catalogo.ts` de la v1)

> Texto tal como lo muestra la v1, después de verificar las 40 cifras contra los PDF (con página en `VERIFICAR.md` de la v1). Todas las fuentes son preprints. Falta agregar "Cómo se logra este hábito" (F1).

#### Diabetes tipo 1 (`dm1`)

- **Llevar el sensor de glucosa** · `cgm-tiempo-activo` · hábito
  - Meta: Sensor activo al menos el 70 % del tiempo indicado · semanal sugerida: 5/7 (sugerencia de la app)
  - Descripción: Si usas un monitor continuo de glucosa (CGM), marca los días en que lo llevaste según lo indicado. La app no se conecta al sensor.
  - Dato del estudio (Marbán-Castro 2026, Ensayo clínico aleatorizado pragmático de 3 grupos): Con uso periódico el sensor estuvo activo 69 % del tiempo previsto, frente a 55 % con uso continuo; 52 % alcanzó la meta de ≥ 70 %, frente a 34 %. · https://doi.org/10.64898/2026.08.26.26361479
  - Precaución: El uso continuo resultó más exigente que el periódico (2 semanas cada 3 meses). Se estudió en Sudáfrica, en personas con diabetes muy descompensada (HbA1c ≥ 10 %).
  - Nota de seguridad: El tipo de sensor y cómo usarlo lo define tu equipo de salud.

- **Medir la glucosa antes de dormir** · `glucosa-al-acostarse` · hábito
  - Meta: 1 medición al acostarte · semanal sugerida: 5/7 (sugerencia de la app)
  - Descripción: La medición al acostarte ayuda a anticipar una baja durante la noche.
  - Dato del estudio (Roquemen-Echeverri 2026, Análisis con modelo de IA explicable (datos de un estudio cruzado), 20 adultos, 502 noches): La glucosa al acostarse fue el factor que más pesó en la predicción de hipoglucemia nocturna: los valores más bajos se asociaron a más riesgo. · https://arxiv.org/abs/2608.21563
  - Precaución: Es un modelo de IA con 20 adultos; sus sugerencias no se probaron en personas.
  - Nota de seguridad: Qué hacer con el valor (colación o corrección) lo define tu equipo de salud.

- **Coordinar comidas e insulina** · `coordinar-comidas-insulina` · **conversar** (sin meta ni botón)
  - Meta: Conversa esto con tu equipo de salud
  - Descripción: Cuándo y cuánto dosificar en cada comida lo define tu equipo de salud.
  - Dato del estudio (Khamesian 2026, Simulación con aprendizaje por refuerzo, datos de 25 personas): En la simulación, seguir todas las acciones que recomendaba el algoritmo dio 84,4 % del tiempo en rango; seguir la mitad, 68,5 %. · https://arxiv.org/abs/2604.00385
  - Precaución: Es una simulación por computador; los autores advierten que no es un protocolo de tratamiento.

- **Plan para después de una hipoglucemia** · `plan-post-hipoglucemia` · **conversar** (sin meta ni botón)
  - Meta: Conversa esto con tu equipo de salud
  - Descripción: Después de una baja larga, la glucosa puede quedar más inestable hasta 48 horas. Pregunta a tu equipo cómo vigilarla.
  - Dato del estudio (Zafar 2025, Cohorte observacional (T1DEXI), n = 498 adultos): La variabilidad de la glucosa aumentó hasta 48 h alrededor de una hipoglucemia; en los casos revisados, las bajas de más de 40 min prolongaron el tiempo bajo rango. · https://arxiv.org/abs/2504.01624
  - Precaución: Lo de más de 40 min sale de revisar casos individuales (6 + 6 personas), no del análisis de todo el grupo.

#### Diabetes tipo 2 (`dm2`)

- **Caminar después de comer** · `caminar-tras-comer` · hábito
  - Meta: 15 a 30 min antes y después de las 2 comidas principales · semanal sugerida: 5/7 (sugerencia de la app)
  - Descripción: Una caminata corta alrededor del almuerzo y la cena.
  - Dato del estudio (Sharma 2026, Ensayo piloto aleatorizado por clústeres, abierto, de 3 meses, n = 353, India rural): A los 3 meses, la presión sistólica (mediana) fue 129,5 mmHg en el grupo del programa, frente a 135 mmHg en el grupo control. · https://doi.org/10.64898/2026.03.08.26347876
  - Precaución: Es el efecto de un programa completo (dieta, actividad y ajuste supervisado de medicamentos), no de este hábito por separado. La baja de peso fue modesta (−1,25 kg).

- **Tres comidas sin picoteo** · `tres-comidas` · hábito
  - Meta: 3 comidas y ninguna colación al día · semanal sugerida: 5/7 (sugerencia de la app)
  - Descripción: Comer a horas fijas y evitar picar entre comidas.
  - Dato del estudio (Sharma 2026, Ensayo piloto aleatorizado por clústeres, abierto, de 3 meses, n = 353, India rural): A los 3 meses, la HbA1c (mediana) fue 7,9 % en el grupo del programa, frente a 8,6 % en el grupo control; partía en 9,5 %. · https://doi.org/10.64898/2026.03.08.26347876
  - Precaución: Es el efecto de un programa completo que incluía este hábito y ajuste supervisado de medicamentos. La remisión (5,1 %) no fue distinta a la del grupo control.
  - Nota de seguridad: Si usas insulina u otros medicamentos que bajan la glucosa, conversa este cambio con tu equipo de salud antes de dejar las colaciones.

- **Ejercicio aeróbico** · `aerobico-30` · hábito
  - Meta: 30 min al día, 5 días a la semana · semanal sugerida: 5/7 (sugerencia de la app)
  - Descripción: Caminar rápido, pedalear o nadar. Los 150 min por semana son la recomendación de las guías que cita el estudio; repartirlos en 5 días es sugerencia de la app.
  - Dato del estudio (Bondzie 2026, Revisión sistemática y metaanálisis, 10 estudios, 645 personas): Las intervenciones de estilo de vida bajaron la glucosa en ayunas 1,81 mmol/L y la HbA1c 1,04 %; en el subgrupo de ejercicio aeróbico (2 estudios), la glucosa bajó 1,79 mmol/L. · https://doi.org/10.64898/2026.05.16.26353078
  - Precaución: Las cifras combinan ejercicio, dieta y educación en 10 estudios de África Occidental, muy distintos entre sí. La certeza de la evidencia es baja a muy baja (GRADE).
  - Nota de seguridad: Si usas insulina, pregunta a tu equipo de salud cómo ajustarla en los días de ejercicio.

- **Sumar pasos** · `mas-pasos` · hábito
  - Meta: Unos 2.000 pasos más al día · semanal sugerida: 5/7 (sugerencia de la app)
  - Descripción: La app no cuenta pasos (no usa sensores, para cuidar la batería). Si tienes podómetro o reloj, guíate por él y marca aquí.
  - Dato del estudio (De Craemer 2026, Revisión sistemática y metaanálisis, 17 estudios, n = 1.921): Las intervenciones con técnicas de cambio de conducta (metas, automonitoreo, apoyo) sumaron 1.991 pasos al día y redujeron el sedentarismo (SMD −0,32). · https://doi.org/10.64898/2026.03.24.26349179
  - Precaución: Los estudios combinados fueron muy distintos entre sí (alta heterogeneidad). Las metas son orientativas.

- **Una comida casera** · `cocina-casera` · hábito
  - Meta: Cocinar en casa una comida, con menos sal y carnes grasas · semanal sugerida: 5/7 (sugerencia de la app)
  - Descripción: La frecuencia es sugerencia de la app: en el estudio, la app de cocina se usó en promedio 1,6 días por semana.
  - Dato del estudio (Takei 2025, Observacional en línea, sin grupo control, Japón; 65 de 214 analizadas): En las 24 personas con HbA1c medida, bajó 0,28 % (de 6,40 % a 6,12 %); 0,63 % en el subgrupo que partía con 7 % o más. · https://doi.org/10.64898/2025.12.14.25342210
  - Precaución: Observacional y sin grupo control. La HbA1c se midió en solo 24 personas, que partían casi en rango (6,4 %).

#### Hipertensión (`hipertension`)

- **Medir la presión en casa** · `presion-en-casa` · hábito
  - Meta: 2 mediciones al día · semanal sugerida: 3/7 (del estudio)
  - Descripción: Mañana y tarde, 3 días a la semana. Anota los valores donde te indique tu equipo de salud. Se estudió en personas con presión normal-alta o alta.
  - Dato del estudio (Du 2026, Ensayo clínico aleatorizado): A los 3 meses, la presión sistólica medida en casa fue 3,3 mmHg más baja que en el grupo control (IC 95 % −5,3 a −1,4). · https://doi.org/10.64898/2025.12.29.25342521
  - Precaución: El efecto es del programa completo de telesalud, que incluía medir en casa. Medir 3 días por semana bajó de 78,3 % (meses 0-3) a 66,2 % (meses 4-9).
  - Nota de seguridad: Si tu presión sale muy alta o muy baja, consulta a tu equipo de salud. No cambies tu medicación sin indicación.

- **Ejercicio aeróbico y de fuerza** · `aerobico-y-fuerza` · hábito
  - Meta: 30 min de aeróbico al día; fuerza 2 veces por semana · semanal sugerida: 5/7 (sugerencia de la app)
  - Descripción: El estudio pedía 150 min de aeróbico y 2 sesiones de fuerza por semana. Repartirlos en 5 días de 30 min es sugerencia de la app.
  - Dato del estudio (Du 2026, Ensayo clínico aleatorizado): El VO2 pico subió 1,5 mL/kg/min más que en el grupo control a los 3 meses. · https://doi.org/10.64898/2025.12.29.25342521
  - Precaución: Cumplir el programa completo bajó de 45 % (meses 0-3) a 23,4 % (meses 4-9).
  - Nota de seguridad: El estudio excluyó la presión mal controlada y las enfermedades cardíacas o respiratorias graves: si es tu caso, consulta antes de empezar.

- **Registrar lo que comes (DASH)** · `registro-dash` · hábito
  - Meta: Anotar tus comidas del día · semanal sugerida: 2/7 (del estudio)
  - Descripción: DASH es un patrón de alimentación pensado para la presión arterial. Basta con registrar 2 días a la semana.
  - Dato del estudio (Du 2026, Ensayo clínico aleatorizado): El puntaje de adherencia a DASH (escala de 0 a 10) subió 0,6 puntos a los 3 meses. · https://doi.org/10.64898/2025.12.29.25342521
  - Precaución: Es el registro que más se abandona: bajó de 73,5 % (meses 0-3) a 13 % (meses 4-9).

- **Elevar los talones al estar sentado** · `pausas-talones` · hábito
  - Meta: 10 elevaciones cada 10 min sentado · semanal sugerida: 5/7 (sugerencia de la app)
  - Descripción: Si pasas mucho rato sentado, levanta los talones 10 veces cada 10 minutos. Asócialo a algo que ya haces. Se estudió en personas con ACV crónico.
  - Dato del estudio (Faulkner 2026, Ensayo cruzado aleatorizado, n = 15, ACV crónico): En 3 horas sentado, la presión sistólica central subió 5,6 mmHg con pausas, frente a 9,6 mmHg sin pausas. · https://doi.org/10.64898/2026.09.02.26362083
  - Precaución: Una sola sesión de 3 horas con 15 personas; los intervalos de confianza incluyen el cero. No mejoró la rigidez de las arterias.

#### Movilidad reducida o discapacidad (`movilidad`)

- **Pausas activas sentado** · `pausas-activas-silla` · hábito
  - Meta: Una pausa cada hora sentado, con empujes o movimientos · semanal sugerida: 5/7 (sugerencia de la app)
  - Descripción: Se estudió en personas con lesión medular que usan silla de ruedas: empujes o movimientos de brazos para cortar el tiempo sentado.
  - Dato del estudio (Cooper 2026, Estudio de factibilidad pre-post (métodos mixtos), n = 17, lesión medular): El tiempo sedentario bajó 30,3 min al día y hubo 3,6 pausas más al día. · https://doi.org/10.64898/2026.10.21.26365989
  - Precaución: Resultado descriptivo, sin grupo control. En el estudio avisaba un reloj y 29 % tuvo irritación leve por la correa; aquí marcas tú, sin dispositivo.
  - Nota de seguridad: Los empujes cargan los hombros: si aparece dolor, detente y consulta.

- **Ejercicio en casa con bandas** · `bandas-o-ciclo` · hábito
  - Meta: Unos 15 min de bandas elásticas o de ciclo de mano · semanal sugerida: 5/7 (sugerencia de la app)
  - Descripción: Ejercicio de brazos y tronco. En el estudio, los días de uso fueron en promedio 15 min con bandas y 19 min con el ciclo de mano.
  - Dato del estudio (Cooper 2026, Estudio de factibilidad pre-post (métodos mixtos), n = 17, lesión medular): Todas las personas usaron al menos una herramienta, y la actividad moderada a vigorosa subió 38,5 min por semana; los autores dicen que puede deberse en parte a las herramientas. · https://doi.org/10.64898/2026.10.21.26365989
  - Precaución: 12 % (2 personas) tuvo dolor de hombro. Descriptivo, sin grupo control.
  - Nota de seguridad: Si el dolor de hombro aumenta, detente y consulta.

- **Rondas de ejercicio activo** · `rondas-activas` · hábito
  - Meta: 3 rondas de 10 min, con pausas entre ellas · semanal sugerida: 2/7 (sugerencia de la app)
  - Descripción: En el estudio era un juego de boxeo en realidad virtual diseñado con personas ciegas o con baja visión, guiado por sonido y vibración.
  - Dato del estudio (Kamath 2025, Co-diseño y estudio con usuarios, n = 6, ciegos o con baja visión): Los 6 participantes alcanzaron al menos intensidad moderada (≥ 60 % de la reserva cardíaca). · https://arxiv.org/abs/2508.02610
  - Precaución: Una sola sesión de laboratorio con 6 personas y supervisión. No se estudió en usuarios de silla de ruedas.
  - Nota de seguridad: Despeja el espacio. Si tienes enfermedad cardíaca o presión alta, consulta antes de hacer ejercicio de intensidad moderada.

#### Persona mayor (`adultos-mayores`)

- **Fuerza y equilibrio** · `fuerza-equilibrio` · hábito
  - Meta: 1 sesión de 20 a 30 min · semanal sugerida: 3/7 (del estudio)
  - Descripción: Ejercicios guiados de fuerza y equilibrio, 3 veces por semana.
  - Dato del estudio (French 2026, Ensayo clínico aleatorizado, n = 202, 60 años o más): A las 12 semanas, el equilibrio (escala de Berg) mejoró 6,35 puntos más que con folletos de ejercicio (IC 95 % 4,48 a 8,22). · https://doi.org/10.64898/2026.07.07.26357131
  - Precaución: Mejoró el equilibrio, pero las caídas no fueron distintas a las del grupo con folletos. No se midió cuánto se usó el programa.
  - Nota de seguridad: Hazlo en un espacio sin obstáculos y con un apoyo firme cerca, como una silla o una pared.

- **Sesión aeróbica y de fuerza** · `sesion-aerobica-fuerza` · hábito
  - Meta: 1 sesión de 30 a 60 min · semanal sugerida: 3/7 (del estudio)
  - Descripción: Entrenamiento individualizado que combina aeróbico y fuerza, 3 veces por semana.
  - Dato del estudio (Miles 2026, Ensayo clínico aleatorizado pragmático): El VO2 pico subió entre 2,2 y 2,8 mL/kg/min más que en el grupo control (13 %) y la fragilidad bajó entre 0,34 y 0,44 puntos. · https://doi.org/10.64898/2026.07.31.26359397
  - Precaución: Se estudió en personas con leucemia linfocítica crónica (66 años en promedio), con intervalos de alta intensidad y apoyo presencial o remoto. El tipo de apoyo no se asignó al azar.
  - Nota de seguridad: Si no estás acostumbrado al ejercicio intenso, empieza suave y consulta a tu equipo de salud. Ajusta si hay fatiga o una infección.

- **Ejercicios adaptados** · `ejercicios-adaptados` · hábito
  - Meta: 1 sesión de 30 min · semanal sugerida: 3/7 (del estudio)
  - Descripción: Ejercicios en formato de juego, adaptados a la persona, 3 veces por semana. Se estudió con la ayuda de un cuidador cuando hacía falta.
  - Dato del estudio (Gangannagaripalli 2026, Ensayo aleatorizado de factibilidad, n = 60): 90 % completó el seguimiento a las 6 semanas. El miedo a caer bajó 0,72 puntos (Short FES-I), un resultado exploratorio y no concluyente. · https://doi.org/10.64898/2026.10.27.26366422
  - Precaución: Estudio de factibilidad en personas con demencia leve a moderada: no se diseñó para probar efectividad.

- **Hazlo dos veces** · `hazlo-dos-veces` · hábito
  - Meta: Repetir 2 veces acciones cotidianas, como sentarte y levantarte · semanal sugerida: 5/7 (sugerencia de la app)
  - Descripción: Convertir movimientos de todos los días en pequeñas series de fuerza.
  - Dato del estudio (Vazquez Galvez 2026, Piloto de campo (validación técnica), n = 7, 56 a 90 años): En pruebas en casa, el sistema detectó bien las repeticiones simples y dobles al sentarse y levantarse. · https://arxiv.org/abs/2604.03241
  - Precaución: Fue una validación técnica con 7 personas: no se midió si aumenta la fuerza.
  - Nota de seguridad: Usa una silla firme con apoyabrazos y cuida la postura.

#### Sobrepeso u obesidad (`obesidad`)

- **Cambiar ultraprocesados** · `menos-ultraprocesados` · hábito
  - Meta: Reemplazar ultraprocesados por alimentos mínimamente procesados en tus comidas · semanal sugerida: 5/7 (sugerencia de la app)
  - Descripción: El programa apoyaba el cambio sin imponer una dieta; las personas lo vivieron como un apoyo y no como una prescripción.
  - Dato del estudio (Buck 2026, Análisis exploratorio pre-post de un solo grupo, n = 41): A los 6 meses, la parte de las calorías que venía de ultraprocesados bajó 24,8 puntos porcentuales y el peso, 3,8 kg (mediana). · https://doi.org/10.64898/2026.04.01.26349973
  - Precaución: Un solo grupo, sin control, y 32 % de abandono.

- **Caminata y fuerza en casa** · `caminata-fuerza-casa` · hábito
  - Meta: 25 a 30 min de caminata al día, más ejercicios funcionales · semanal sugerida: 5/7 (sugerencia de la app)
  - Descripción: Caminar y hacer ejercicios funcionales sin supervisión.
  - Dato del estudio (El-Oueslati 2026, Intervención no supervisada pre-post de un solo grupo, n = 37 que completaron): Entre quienes completaron las 12 semanas, 65 % superó los 150 min por semana y la sarcopenia probable bajó de 50 % a 28 %. · https://doi.org/10.64898/2026.09.06.26359363
  - Precaución: Un solo grupo, sin control; 22 % se retiró. Se estudió en personas de 60 años o más, frágiles.

- **Más actividad moderada** · `actividad-moderada-extra` · hábito
  - Meta: Sumar actividad moderada a tu día · semanal sugerida: 5/7 (sugerencia de la app)
  - Descripción: Un MET-minuto es un minuto de actividad multiplicado por su intensidad. Se estudió en mujeres después del parto, con mensajes de texto amables y sin culpa como apoyo.
  - Dato del estudio (Gallagher 2026, Ensayo clínico aleatorizado, n = 675 analizadas): A los 12 meses, el grupo con mensajes tuvo 405 MET-min por semana más que el control, y más mujeres pasaron a actividad moderada o alta (OR 1,41). · https://doi.org/10.64898/2026.03.05.26347713
  - Precaución: No hubo diferencia de peso frente al grupo control (−0,1 kg).

- **Plan para bajar de peso** · `plan-bajar-peso` · **conversar** (sin meta ni botón)
  - Meta: Conversa esto con tu equipo de salud
  - Descripción: Un déficit de calorías debe indicarlo y acompañarlo un profesional. En el estudio se combinó con yoga de respiración.
  - Dato del estudio (Purcell 2026, Estudio de factibilidad pre-post, n = 15 inscritas): Con un plan de alimentación supervisado por el estudio y yoga de respiración, quienes completaron bajaron en promedio 5,3 kg y 9 mmHg de sistólica. · https://doi.org/10.64898/2026.07.27.26358493
  - Precaución: Un solo grupo de 15 personas, sin control; 27 % abandonó y los pasos diarios bajaron.

#### EPOC (`epoc`)

- **Un rato de actividad continua** · `episodio-10-min` · hábito
  - Meta: Al menos 10 min seguidos de actividad, a tu ritmo · semanal sugerida: 5/7 (sugerencia de la app)
  - Descripción: Moverse sin parar al menos 10 minutos. El estudio contó así los episodios de actividad (10 min o más, a intensidad moderada).
  - Dato del estudio (Barrio 2026, Cohorte prospectiva (artículo metodológico), n = 472): Más minutos al día en episodios de actividad se asociaron a menor mortalidad (HR 0,92); una mayor variación entre días, a algo más de riesgo (HR 1,05). · https://arxiv.org/abs/2610.27862
  - Precaución: Es una asociación en un solo hospital, no prueba la causa.
  - Nota de seguridad: Ve a tu ritmo y detente si te falta el aire. Tu equipo de rehabilitación puede indicarte la intensidad.

- **Relajación guiada** · `relajacion-guiada` · hábito
  - Meta: Una sesión de relajación guiada (en el estudio, de 45 min) · semanal sugerida: 2/7 (sugerencia de la app)
  - Descripción: En el estudio fueron sesiones grupales dentro de la rehabilitación pulmonar.
  - Dato del estudio (Ghergan 2026, Ensayo aleatorizado por conglomerados, n = 79): La ansiedad bajó 5,72 puntos (STAI-6) en 4 semanas, tanto con relajación como con hipnosis; ninguna fue mejor que la otra. · https://doi.org/10.64898/2026.07.20.26358482
  - Precaución: No hubo un grupo sin intervención, así que la mejora no se puede atribuir solo a la relajación.
  - Nota de seguridad: No reemplaza el tratamiento de la ansiedad.

- **Caminar cada día** · `caminar-5000` · hábito
  - Meta: Caminar; en el estudio, 5.000 pasos separaban a activos de poco activos · semanal sugerida: 5/7 (sugerencia de la app)
  - Descripción: La app no cuenta pasos (no usa sensores, para cuidar la batería). Si tienes podómetro o reloj, guíate por él y marca aquí.
  - Dato del estudio (Borges 2026, Transversal, n = 72, Brasil): Entre personas con capacidad física conservada, las activas caminaron una mediana de 6.096 pasos al día y las poco activas, 3.572. · https://doi.org/10.64898/2026.04.13.26350788
  - Precaución: 5.000 pasos es el corte del estudio para clasificar, no una meta clínica. Tener la capacidad física no garantiza hacer la actividad.
  - Nota de seguridad: En los días con más síntomas, baja el ritmo.

- **Alimentación y masa muscular** · `masa-muscular` · **conversar** (sin meta ni botón)
  - Meta: Conversa esto con tu equipo de salud
  - Descripción: En EPOC, mantener la masa muscular se asoció a mantenerse activo. Qué y cuánto comer lo define un profesional.
  - Dato del estudio (Borges 2026, Transversal, n = 72, Brasil): La masa muscular se asoció a ser una persona activa (OR 17,9); la cantidad de proteína que se comía, no. · https://doi.org/10.64898/2026.04.13.26350788
  - Precaución: Estudio transversal pequeño; la estimación es inestable.

#### Salud mental (`salud-mental`)

- **Correr al aire libre** · `aerobico-aire-libre` · hábito
  - Meta: 1 sesión de 45 min, a intensidad moderada a alta · semanal sugerida: 2/7 (del estudio)
  - Descripción: En el estudio eran 2 sesiones supervisadas por semana, durante 16 semanas.
  - Dato del estudio (Gaviria López 2026, Ensayo con preferencia del paciente, parcialmente aleatorizado, 26 pacientes en el grupo de carrera): Bajaron los síntomas de depresión (d −1,15) y de ansiedad (d −0,93). · https://doi.org/10.64898/2026.01.30.26345203
  - Precaución: Las sesiones eran supervisadas y 57,1 % cumplió todo el protocolo. La mayoría eligió este tratamiento en vez de recibirlo al azar.
  - Nota de seguridad: No reemplaza tu tratamiento de salud mental. Si tienes alguna contraindicación para el ejercicio, consulta antes.

- **Verduras y fruta** · `verduras-y-fruta` · hábito
  - Meta: Más verduras y fruta, y menos alcohol, al estilo mediterráneo · semanal sugerida: 5/7 (sugerencia de la app)
  - Descripción: Parte de un programa de estilo de vida que también incluía actividad física y sueño.
  - Dato del estudio (O'Neil 2026, Ensayo aleatorizado de no inferioridad, n = 358): El programa de estilo de vida bajó los síntomas 8,55 puntos (MADRS) a las 8 semanas, un resultado no inferior a la terapia cognitivo-conductual. · https://doi.org/10.64898/2026.09.08.26362466
  - Precaución: Fue un programa grupal con dietistas en depresión moderada a grave; no se probó la dieta sola. No fue concluyente en trastorno bipolar.
  - Nota de seguridad: No reemplaza tu tratamiento de salud mental.

- **Terapia para el insomnio** · `terapia-insomnio` · **conversar** (sin meta ni botón)
  - Meta: Conversa esto con tu equipo de salud
  - Descripción: La terapia conductual para el insomnio (por ejemplo, la restricción del sueño) conviene hacerla con guía profesional.
  - Dato del estudio (Cao 2026, Metaanálisis de datos individuales (2 ensayos), n = 490, personas con insomnio): La terapia digital bajó la ansiedad 0,94 puntos (GAD-7) y la depresión 0,40 DE a las 8-16 semanas. · https://doi.org/10.64898/2026.08.05.26359652
  - Precaución: Efecto modesto, y a las 16 semanas faltaban datos de 56 % a 62 % de las personas.

#### Ninguna o prefiero no decirlo (`general`)

- **Ráfagas de actividad intensa** · `rafagas-intensas` · hábito · también: Salud mental
  - Meta: 4 min al día, en ráfagas de hasta 1 min · semanal sugerida: 5/7 (sugerencia de la app)
  - Descripción: Un minuto de esfuerzo, como subir escaleras a buen ritmo, varias veces al día. Se suman de a poco.
  - Dato del estudio (Chong 2026, Cohorte prospectiva (UK Biobank), adultos de 40 a 69 años, sin diabetes, que no hacían ejercicio): Una mediana de 3,9 min al día de actividad intensa en ráfagas de hasta 1 min se asoció a 36 % menos riesgo de diabetes tipo 2 (HR 0,64), frente a no hacerla. · https://doi.org/10.64898/2026.01.19.26344379
  - Dato del estudio (Zhang 2026, Cohorte prospectiva (UK Biobank), n = 19.962, adultos que no hacían ejercicio): 4,1 min al día en ráfagas de 1 min se asociaron a 30 % menos riesgo de desarrollar depresión (HR 0,70) y 21 % menos de ansiedad (HR 0,79). · https://doi.org/10.64898/2026.05.18.26353464
  - Precaución: Son estudios observacionales en adultos que no hacían ejercicio: muestran una asociación, no prueban la causa. Los 4 min son lo observado, no una dosis probada. Empieza de a poco.

- **Moverse en ratos cortos** · `movimiento-ratos-cortos` · hábito
  - Meta: 25 min al día, en ratos de hasta 3 min · semanal sugerida: 5/7 (sugerencia de la app)
  - Descripción: Actividad moderada o intensa repartida en el día: caminar rápido, cargar bolsas, subir escaleras.
  - Dato del estudio (Chong 2026, Cohorte prospectiva (UK Biobank), adultos de 40 a 69 años, sin diabetes, que no hacían ejercicio): Una mediana de 25,3 min al día en ráfagas de hasta 3 min se asoció a 46 % menos riesgo de diabetes tipo 2 (HR 0,54), frente a 3,9 min al día. · https://doi.org/10.64898/2026.01.19.26344379
  - Precaución: Estudio observacional en adultos sin diabetes que no hacían ejercicio. El beneficio se estanca cerca de 56 ráfagas diarias: no hace falta más.

- **Horario de sueño regular** · `sueno-regular` · hábito · también: Salud mental
  - Meta: Acostarte y levantarte a la misma hora · semanal sugerida: 5/7 (sugerencia de la app)
  - Descripción: El estudio midió la regularidad del horario de sueño.
  - Dato del estudio (Chalise 2026, Transversal, n = 3.556, adultos de 46 años, Finlandia): Un horario de sueño más irregular se asoció a más síntomas de ansiedad; con la depresión, solo al considerar el tiempo sedentario. · https://doi.org/10.64898/2026.01.15.26344207
  - Precaución: Es un estudio transversal: muestra una asociación, no prueba la causa.

#### Principios de diseño (cuaderno 10)

> **Cambio en la v2:** el principio "Metas propias, sin premios" se reemplaza por la lúdica de la sección 5.4 (pedido del usuario). Se mantiene lo que la evidencia sí respalda: metas propias, sin comparación con otras personas, sin castigos y con los premios como algo opcional. Anótalo en DECISIONES con la cita de Yfantidou (2021) e Iurchenko (2017).

- **Registro de un vistazo**: La pantalla de inicio muestra tu día sin abrir nada, y marcas un hábito con un solo toque.
  - Evidencia (Karapanos 2016, Artículo de posición que resume un estudio de campo, n = 256): El uso se concentró en vistazos de unos 5 s. La adopción fue de 56 % en quienes estaban por empezar a cambiar, frente a 20 % en otras etapas.
  - Precaución: Confrontar a la persona con su inactividad puede desanimarla; conviene reforzar su confianza.

- **Recordatorios no intrusivos**: Sin mensajes de culpa ni avisos insistentes. Si activas un recordatorio, es local, uno solo y tú eliges la hora.
  - Evidencia (Ghose 2021, Experimento aleatorizado de campo, n = 1.070, personas con diabetes): Sumar recordatorios SMS personalizados a la app redujo los pasos 15 % y el ejercicio 27,8 %, frente a usar solo la app.
  - Precaución: Los autores lo atribuyen a la intrusión y a la pérdida de autonomía; es su hipótesis, no algo que midieran.

- **Mostrar los éxitos**: El calendario resalta los días cumplidos, no los que faltaron.
  - Evidencia (Fang 2026, Estudio longitudinal de 5 semanas, n = 54): Tres semanas después de terminar, repasar los éxitos pasados superó en 17,7 % la adherencia lograda con alertas y en 20,5 % la del apoyo social.
  - Precaución: Resultado exploratorio y autorreportado; ninguna condición fue mejor de forma constante durante el estudio.

- **Rachas, con cuidado**: Además de la racha diaria, una meta semanal flexible: un día libre no borra tu avance. Una racha cortada no se muestra como fracaso.
  - Evidencia (Iurchenko 2017, Experimento de campo de 4 semanas, n = 50): Con la tarea de beber agua, 25 % del grupo con niveles por días seguidos mantuvo el hábito, frente a 10 % sin gamificación.
  - Precaución: Estudio exploratorio sin análisis estadístico; no se sabe si el efecto dura. Evitar el miedo a perder la racha es una decisión de diseño de la app.

- **Metas propias, sin premios**: Tú eliges tu meta y la cambias en un toque. Sin puntos, premios ni comparación con otras personas.
  - Evidencia (Yfantidou 2021, Revisión sistemática, 129 estudios): Fijar metas y automonitorearse fueron las técnicas más eficaces.
  - Precaución: Los premios tuvieron resultados mixtos y los autores recomiendan usarlos con cautela.

## Anexo C · Método de investigación (para el informe)

Cada cuaderno tiene 5 papers completos en PDF (ver `cuadernos.md` y `bibliografia.md`). Pregunta a los cuadernos 1-9: 3 a 6 hábitos diarios medibles respaldados solo por sus fuentes (hábito | meta | fuente | tipo de estudio | hallazgo con cifra | precaución), fuentes sin hábitos útiles e idea de diseño. Al cuaderno 10: principios de diseño de la app.
Fecha: 2026-11-24. Las cifras son las que reporta NotebookLM a partir de los PDF; hay que verificarlas en el paper antes de citarlas en el informe. Todas las fuentes son preprints.

| N.º | Cuaderno | Fuentes |
|---|---|---|
| 01 | Diabetes tipo 1 | 5 PDF |
| 02 | Diabetes tipo 2 · actividad física | 5 PDF |
| 03 | Diabetes tipo 2 · alimentación y autocuidado | 5 PDF |
| 04 | Hipertensión | 5 PDF |
| 05 | Movilidad reducida y discapacidad | 5 PDF |
| 06 | Adultos mayores · caídas y fragilidad | 5 PDF |
| 07 | Obesidad | 5 PDF |
| 08 | EPOC | 5 PDF |
| 09 | Salud mental · depresión y ansiedad | 5 PDF |
| 10 | Formación de hábitos y apps de salud | 5 PDF |

Selección: alphaXiv (arXiv y medRxiv), revisando título y resumen; 5 por cuaderno, sin repetidos, máximo 2 cuadernos por diagnóstico. Verificación: 5 subagentes buscaron las 40 cifras en el texto extraído con `pdftotext`, con página; se corrigieron 13 hábitos y 3 pasaron a "conversar". Descartados: Zahid 2025 (sensor cardíaco), Mwale 2026 (sin resultado de salud), Ninsiima y Abbas (cupo de DM2), y las fuentes sin hábito diario útil.

## Anexo D · Bibliografía (APA 7, las 50 fuentes y las herramientas)

### 01 · Diabetes tipo 1

- Khamesian, S., Balaji, S. H., Shi, D. Y., Carpenter, S. M., Rivera, D. E., Knox, W. B., Stone, P., & Ghasemzadeh, H. (2026). GUIDE: Reinforcement Learning for Behavioral Action Support in Type 1 Diabetes [Preprint]. *arXiv*. https://arxiv.org/abs/2604.00385
- Marbán-Castro, E., Muhwava, L., Girdwood, S., Kemp, T., Freitas, J., Kamau, Y., Otieno, M., Akach, D., Morato, A., Sanz, S., Fiechter, V., Erkosar, B., Watson, M., Vetter, B., Haldane, C., Shilton, S., Rheeder, P., Dave, J. A., Carrihill, M., & Karsas, M. (2026). Acceptability, feasibility, quality of life and diabetes distress score outcomes: A pragmatic randomised clinical trial on continuous glucose monitoring for people with type 1 diabetes [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.08.26.26361479
- Nsamba, J., Garelnabi, S., Mwanje, C., Arayo, S., Tibiita, R., Ademun, K. H., & Biyinzika, R. (2026). Changes in body composition and adiposity following an eight-week health-promotion intervention among adolescents and young adults with type 1 diabetes in Wakiso, Uganda: A controlled before-and-after study [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.10.03.26364632
- Roquemen-Echeverri, V., Jacobs, P. G., Wilson, L. M., Pinsonault, J., Branigan, D., Eom, J., Chen, D., Ling, H., Aby-Daniel, D., Chen, K., & Mosquera-Lopez, C. (2026). Explainable AI-based Decision Support for Nocturnal Hypoglycemia Prevention in Type 1 Diabetes [Preprint]. *arXiv*. https://arxiv.org/abs/2608.21563
- Zafar, A., Solanke, A., Lewis, D. M., & Shahid, A. (2025). Glycemic Variability Before And After Hypoglycemia Across Different Timeframes In Type 1 Diabetes With And Without Automated Insulin Delivery [Preprint]. *arXiv*. https://arxiv.org/abs/2504.01624

### 02 · Diabetes tipo 2 · actividad física

- Abbas, W., Bilal, H. S. M., Abbas, A., Afzal, M., & Lee, J. (2025). Mobile-Driven Incentive Based Exercise for Blood Glucose Control in Type 2 Diabetes [Preprint]. *arXiv*. https://arxiv.org/abs/2504.13909
- Bondzie, E. P. K., Adjei-Banuah, N. Y., Afun, N. E. E., Peprah, E. B., Jahan, Y., Mirzoev, T., Balabanova, D., & Agyepong, I. (2026). Effectiveness of Lifestyle Interventions for Glycemic Control among Adults with Type 2 Diabetes in West Africa: a Systematic Review and Meta-analysis. [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.05.16.26353078
- Chong, K. H., Ahmadi, M. N., Biswas, R. K., Francois, M. E., Koemel, N. A., Sabag, A., Gibala, M. J., Keating, S. E., Little, J., Thogersen-Ntoumani, C., & Stamatakis, E. (2026). Dose-response associations of intermittent lifestyle physical activity micropatterns and incident type 2 diabetes [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.01.19.26344379
- De Craemer, M., Kinaupenne, M., Decraene, M., Bogaert, L., & Willems, I. (2026). The effect of lifestyle interventions using behavior change techniques to improve physical activity, sedentary behavior and/or sleep in adults with type 2 diabetes mellitus: a systematic review and meta-analysis of randomized controlled trials [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.03.24.26349179
- Paola, P. F. D., Borri, A., Paglialonga, A., Palumbo, P., & Dabbene, F. (2025). A Model-based Approach for Glucose Control via Physical Activity [Preprint]. *arXiv*. https://arxiv.org/abs/2503.09435

### 03 · Diabetes tipo 2 · alimentación y autocuidado

- Giger, O.-F. (2025). Toward more patient-centered diabetes care in Switzerland: Patient perspectives and practical solutions [Preprint]. *medRxiv*. https://doi.org/10.64898/2025.12.06.25341746
- Gorczynski, R., & Zarghami, S. (2026). A Community-Based, Dietician-Led Nutrition Education Intervention to Improve Glycemic Control in Adults with Type 2 Diabetes in an Underserved Urban Community [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.07.28.26359119
- Ninsiima, H. I., Daniel, E. E., Kisakye, N. I., Mandera, I., Ainamani, H. E., Akambasisa, M., Ayebazibwe, G., & Matovu, D. (2026). Interventions for Cognitive Impairment in Type 2 Diabetes Mellitus: An Umbrella Review of Pharmacological and Lifestyle Strategies, Mechanisms, and Clinical Implications [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.10.23.26366288
- Sharma, K. K., Hegde, S. K. B., Valaulikar, R., Garigipati, S., Ernst-Stegeman, A.-M., Coles, E., Pijl, H., Hazarika, N., Gali, D., Choudhury, M., Vig, A., Baruah, C., Ballala, R., Boers, A. C., Bredius, L., Habib, G. L., Vergou, E., Yousuf, H., van der Zilj, N., ..., & Gupta, R. (2026). Evaluation of Multifaceted Patient-Peer Delivered Intervention for Type-2 Diabetes Control and Remission in Rural Locations in India: Open-Label Cluster Randomised Pilot Study [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.03.08.26347876
- Takei, S., Hamada, K., Shimizu, N., Sakurai, M., Nojiri, T., & Yahagi, N. (2025). A culturally and personally tailored cooking application improves glycemic control in type 2 diabetes. [Preprint]. *medRxiv*. https://doi.org/10.64898/2025.12.14.25342210

### 04 · Hipertensión

- Di Somma, S., Gervais, R., Bains, M., Carter-Williams, S., Messner, S., & Onsongo, N. (2026). Patient perspectives on living with hypertension: Social media listening analysis across predominantly high-income countries [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.04.22.26351483
- Du, H., Sun, X., Zhang, S., Wang, B., Tian, M., Deng, J., Du, L., Wang, P., Du, M., Yang, X., Zhu, Y., Xie, Q., Zeng, Z., & Feng, X. (2026). Effects of Telehealth-based Lifestyle Modification on Cardiorespiratory Fitness Among Individuals with High-normal or High Blood Pressure: Randomized Controlled Trial [Preprint]. *medRxiv*. https://doi.org/10.64898/2025.12.29.25342521
- Faulkner, J., Lambrick, D., Fryer, S., Stone, K., Hannah, S., Hudson, N., Stoner, L., & Mitchelmore, A. (2026). Effects of Uninterrupted and Interrupted Sitting on Central Blood Pressure in Chronic Stroke Patients: A Randomized Crossover Trial [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.09.02.26362083
- Mwale, R., Mugoba, J., soko, J., Mooka, L. L. S., & Nawa, M. (2026). Determinants of Hypertension Prevention Practices Among Adults in a High-Density Residential Area in the Capital-City: A Cross-Sectional Study in Mtendere Compound, Lusaka, Zambia [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.02.18.26346537
- van Grondelle, S. E., van Ede, A. F. T. M., ter Braake, J. G., van Bruggen, S., Rutten, G. E. H. M., Bots, M., Vos, H. M. M., Numans, M. E., & Vos, R. C. (2026). Optimized hypertension care for people with high blood pressure by improved integrated care and self-management tools: a mixed-methods study [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.05.14.26352728

### 05 · Movilidad reducida y discapacidad

- Cooper, D. L., Warland, A., Norris, E., Kilbride, C., Paddison, S., & Bailey, D. P. (2025). Using the Behaviour Change Wheel to co-design a sedentary behaviour intervention in individuals with spinal cord injury [Preprint]. *medRxiv*. https://doi.org/10.64898/2025.12.02.25338957
- Cooper, D. L., Warland, A., Norris, E., Kilbride, C., Paddison, S., Maylor, B. D., Finlay, K. A., Ferrandino, L., & Bailey, D. P. (2026). Acceptability, Safety and Feasibility of a Sedentary Behaviour Intervention (REACH-SCI) in Individuals with Spinal Cord Injury: A Mixed-Methods Study [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.10.21.26365989
- Kamath, S. S., Khan, O., Choudhary, A., Meyerhoff-Liang, J., Choi, S., & Seo, J. (2025). PunchPulse: A Physically Demanding Virtual Reality Boxing Game Designed with, for and by Blind and Low-Vision Players [Preprint]. *arXiv*. https://arxiv.org/abs/2508.02610
- Nefale, T., Mathunjwa, M. L. L., Shaw, B., & Mukoma, G. (2026). Comparative Evaluation of Blood Pressure, Central Adiposity, and Physical Activity Patterns Between Wheelchair Users and Ambulatory Adults in a Rural South African Settings: A Cross-Sectional Study Protocol [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.09.16.26363280
- Zahid, A., Poudel, B., Scott, D., Scott, J., Crouter, S., Li, W., & Swaminathan, S. (2025). PulseRide: A Robotic Wheelchair for Personalized Exertion Control with Human-in-the-Loop Reinforcement Learning [Preprint]. *arXiv*. https://arxiv.org/abs/2506.05056

### 06 · Adultos mayores · caídas y fragilidad

- French, C., Parchment, A., Odebiyi, B., Shi, C., Bashir, S., Dowding, D., Kislov, R., Thompson, A., Skelton, D., Clarke, M., Sylvestre Garcia, Y., Ahmed, S., Todd, C., Bower, P., & Stanmore, E. (2026). Effectiveness and cost-effectiveness of the Keep-on-Keep-up (KOKU) digital falls prevention programme in community-dwelling older adults: Results of a randomised controlled trial. [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.07.07.26357131
- Vazquez Galvez, A., Tacca, C., Thompson, I. M., Bincalar, A. D., Tremmel, C., Warner, M., Gomer, R., Ng, A., Freeman, C., & Schraefel, m. c. (2026). Incidental Interaction: Technology to Support Elder Strength Training through Everyday Movements [Preprint]. *arXiv*. https://arxiv.org/abs/2604.03241
- Gangannagaripalli, J., Ahmed, S., Parchment, A., Shi, C., Dlima, S., Christie, R., Todd, C., Vardy, E., & Stanmore, E. (2026). A digital programme to prevent falls and improve wellbeing in people living with dementia in the community: Quantitative results from the KOKU-LITE feasibility study. [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.10.27.26366422
- Miles, E., Hulton, A. T., Jeary, C., Li, L., Fielding, B., Zaheer, U., Manders, R., Stratton, E., Walewska, R., Iyengar, S., Hanson, E. D., Sitlinger, A., & Bartlett, D. B. (2026). Individualised but Specific Exercise Training Improves Physiologic Reserve and Reduces Frailty in Older Adults with Chronic Lymphocytic Leukaemia: A 12-Week Pragmatic Randomised Controlled Trial. [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.07.31.26359397
- Okubo, Y., Phu, S., Chaplin, C., Hicks, C., Coleman, E., Humburg, P., Martinez, P. S., & Lord, S. (2026). Perturbation-based balance training using trips and slips can reduce fall injuries in older adults: The SafeTrip randomised controlled trial [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.02.20.26346756

### 07 · Obesidad

- Buck, C., Dicken, S. J., Heuchan, G. N., Conway, R. E., Brown, A. C., Jassil, F. C., Blair, E., Ranson, C., Ruwona, T., Makaronidis, J., van Tulleken, C., Gandini Wheeler-Kingshott, C. A. M., Batterham, R. L., & Fisher, A. (2026). UPDATE trial Stage 2: a pre-post exploratory analysis of a behavioural support intervention to reduce ultra-processed food intake, increase minimally processed food intake, and increase physical activity in adults living with overweight or obesity [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.04.01.26349973
- El-Oueslati, H., Youssef, L., Ruiz, F., Boucher, L., Tannou, T., Brodeur, C., Andriamampionona, F. A., Kergoat, M.-J., & Aubertin-Leheudre, M. (2026). Effects of a 12-week unsupervised and adapted physical activity prescription on physical per-formance in geriatric outpatients with overweight or obesity: the PACE tool [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.09.06.26359363
- Gallagher, D., Spyreli, E., Calder-MacPhee, N., Crossley, K., Feuillatre, C., Ivory, A., Karatas, B., Kelly, C. B., Lind, M., Osei-Asemani, E., Potrick, R., Stanton, H., Bridges, S., Coulman, E., Free, C., Hoddinott, P., Anderson, A. S., Cardwell, C. R., Dombrowski, S. U., ..., & McKinley, M. C. (2026). Effectiveness of an automated text message intervention for weight management in postpartum women with overweight or obesity (Supporting MumS (SMS)): a UK wide, multicentre, two arm, parallel group, randomised controlled trial. [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.03.05.26347713
- Malik, D., Kim, M. S., Shim, I., Sui, Y., Abou-Karam, R., Song, M., Won, H.-H., Natarajan, P., Ellinor, P. T., & Fahed, A. C. (2026). Obesity Endotypes Unmask Heterogeneous Responses to Healthy Lifestyle Behaviors [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.08.25.26361367
- Purcell, S. A., Dallaghan, P., Catenacci, V., Bing, K., Falkenhain, K., & Caldwell, A. E. (2026). Complementing Behavioral Weight Loss with Breath-based Yoga: A Proof-of-Concept and Initial Feasibility Study [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.07.27.26358493

### 08 · EPOC

- Barrio, I., Esteban, C., & Kneib, T. (2026). Beyond the Mean: A Two-Stage GAMLSS Framework for Physical Activity Bout Patterns and Survival in COPD [Preprint]. *arXiv*. https://arxiv.org/abs/2610.27862
- Borges, P., Freire, A. P. F., Pedroso, M. A., Spolador de Alencar Silva, B., Lima, F. F., Uzeloto, J. S., Gobbo, L. A., Grigoletto, I., & Cipulo Ramos, E. M. (2026). ARE NUTRITIONAL ASPECTS AND BODY COMPOSITION ASSOCIATED WITH THE CAN DO, DO DO CONCEPT IN PEOPLE WITH COPD IN LATIN AMERICA? AN OBSERVATIONAL STUDY [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.04.13.26350788
- Farquhar, M., Ewing, G., Moore, C., Gardener, C., Holt Butcher, H., Burge, P., Ling, T., & Living with Breathlessness Study Team, (2026). Six recommendations for improving care and support in advanced COPD: evidenced from a population-based, mixed method, multiple-perspective, longitudinal study [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.09.29.26364287
- Ghergan, A., Herer, B., Larue, F., Sambourg, D., Segundo, I., Bocahu, Y., Moulin, C., Delignieres, A., Similowski, T., Morelot-Panzini, C., & Anllo, H. (2026). Hypnosis versus relaxation for anxiety in COPD pulmonary rehabilitation: a cluster-randomized trial [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.07.20.26358482
- Ma, Y., Polydorides, A., Joshi, J., & Cho, Y. (2023). PulmoBell: Home-based Pulmonary Rehabilitation Assistive Technology for People with COPD [Preprint]. *arXiv*. https://arxiv.org/abs/2310.14342

### 09 · Salud mental · depresión y ansiedad

- Cao, L., Gordon, C., Anderson, J., & Marshall, N. (2026). Digital Behavioural Therapy for Insomnia and its Effects on Depression and Anxiety: An Individual Participant Data Meta-Analysis [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.08.05.26359652
- Chalise, S., Nauha, L., Korpelainen, R., Niemela, M., & Farrahi, V. (2026). ASSOCIATION BETWEEN SLEEP REGULARITY AND SYMPTOMS OF ANXIETY AND DEPRESSION IN MIDDLE-AGED ADULTS [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.01.15.26344207
- Gaviria Lopez, J., Van Wingen, G., Vriend, C., Han, L. K. M., Labus, J., Knudsen, G. M., & Penninx, B. (2026). Running therapy improves clinical symptoms and reorganizes dynamic brain networks in affective disorders. [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.01.30.26345203
- O'Neil, A., Richardson, K., Davis, J. A., John, T., Mahoney, S., Bryan, M., Fiddes, R., Meyer, D., Saunders, D., Chatterton, M. L., Turner, M., Brown, S., Jacka, F. N., Mundell, N. L., Gojanovic, M., Radovic, L. K., McDonald, E., Connolly, M. L., Murray, G., ..., & Berk, M. (2026). Lifestyle therapy versus cognitive behavioural therapy for adults with mood disorders: a randomised non-inferiority trial [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.09.08.26362466
- Zhang, X., Si, K., Ahmadi, M., Chen, N., Hamer, M., Mitchell, J. J., Koemel, N., Qiu, M., Wang, X., Min, J., Stamatakis, E., Cao, Z., & Xu, C. (2026). Device-quantified vigorous intermittent lifestyle physical activity and risk of incident depression and anxiety among non-exercising adults [Preprint]. *medRxiv*. https://doi.org/10.64898/2026.05.18.26353464

### 10 · Formación de hábitos y apps de salud

- Fang, J., Suo, Y., Wang, Y., Wang, S., Yang, X., Liu, Q., Ding, C., & Shi, Y. (2026). Supporting Habit Formation in Pre-Meal Photo Capture: A Longitudinal Study of Behavior Change Techniques [Preprint]. *arXiv*. https://arxiv.org/abs/2611.02983
- Ghose, A., Guo, X., Li, B., & Dang, Y. (2021). Empowering Patients Using Smart Mobile Health Platforms: Evidence From A Randomized Field Experiment [Preprint]. *arXiv*. https://arxiv.org/abs/2102.05506
- Iurchenko, A. (2017). An Exploratory Study of Health Habit Formation Through Gamification [Preprint]. *arXiv*. https://arxiv.org/abs/1708.04418
- Karapanos, E. (2016). Designing for Different Stages in Behavior Change [Preprint]. *arXiv*. https://arxiv.org/abs/1603.01369
- Yfantidou, S., Sermpezis, P., & Vakali, A. (2021). 14 Years of Self-Tracking Technology for mHealth -- Literature Review: Lessons Learnt and the PAST SELF Framework [Preprint]. *arXiv*. https://arxiv.org/abs/2104.11483

### Herramientas usadas en la investigación

- alphaXiv. (2026). *alphaXiv: búsqueda de preprints de arXiv y medRxiv*. https://www.alphaxiv.org
- Google. (2026). *NotebookLM* [Herramienta de análisis de documentos]. https://notebooklm.google.com
