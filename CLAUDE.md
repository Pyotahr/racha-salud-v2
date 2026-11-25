# Racha Salud v2 · reglas del proyecto

Leer primero `docs/estado/00_INDICE.md` y el resumen de la fase anterior. Prompt completo: `docs/PROMPT_V2.md`. Reglas de Expo: `AGENTS.md`. La v1 queda en `../habitos/` como referencia: no se modifica.

## Eficiencia y calor (obligatorio, sección 6 del prompt)
1. Pantalla: negro real `#000000`; sin animaciones continuas, fondos animados ni desenfoques; transiciones cortas (≤ 200 ms) con native driver; degradados estáticos; SVG pequeños.
2. Red **solo** para iniciar sesión y sincronizar, agrupado: un documento por usuario al abrir, al pasar a segundo plano y a lo más cada 60 s si hubo cambios. Nada de analítica, `fetch` sueltos ni consultas por toque. Los papers se abren en el navegador al tocarlos.
3. Sensores: podómetro solo con la app en primer plano (cualquier pantalla) y si hay un hábito de pasos; sin GPS ni acelerómetro crudo. Ver DECISIONES (pasos por día).
4. Segundo plano: nada corre; los recordatorios son notificaciones locales programadas.
5. Hilo de JS: nada > 16 ms; lógica pura O(log n) por toque; catálogo estático; `useMemo` para derivados (rachas, puntos, lista del día, recomendaciones); `React.memo` en filas y celdas; `useCallback` en manejadores; valor del contexto memoizado.
6. `FlatList` + `keyExtractor` para listas que crecen; `map` para la grilla de 42 celdas (key `AAAA-MM-DD`).
7. Guardado local agrupado (400 ms) e inmediato al pasar a segundo plano; la sincronización a la nube va aparte.
8. `useEffect` siempre con limpieza (temporizadores, `AppState`, podómetro, suscripción de Auth, patrón `vigente`).
9. Sin `console.log` en producción; toda promesa con `catch` y mensaje claro en español.
10. Metas: lógica de cada toque < 1 ms (mediana y p95) en el teléfono; 60 fps; RAM estable; APK < 100 MB (meta interna < 60 MB); arranque en frío medido.

## Contra la alucinación (sección 7)
1. Ningún hábito, cifra, paso de "cómo se logra" ni fuente entra si no está en el anexo B del prompt, en un PDF (con página) o en una guía oficial agregada a la bibliografía. Todo va a `docs/estado/VERIFICAR.md`.
2. APIs de Expo, React Native y Firebase: consultar la documentación versionada (Expo SDK 58, Firebase JS vigente). No responder de memoria. Si una API cambió, anotarlo.
3. Si algo no está claro, preguntar en una línea.

## Seguridad clínica (secciones 3 y 5.5)
- "No reemplaza la indicación de tu equipo de salud" en el primer uso y en cada ficha.
- Sin metas numéricas para insulina, déficit calórico ni proteína: "Conversa esto con tu equipo de salud".
- Cada hábito muestra su precaución; la ficha tiene 4 apartados (cómo se logra, dato del estudio, precaución, nota de seguridad).

## Privacidad (sección 4.1, Ley 21.719)
- Consentimiento explícito con finalidad y lugar de guardado; opción de no subir la condición; borrar cuenta y datos (nube y teléfono).
- Minimización: nombre o apodo, correo, condición y meta. Nada de peso, edad, sexo ni ubicación.
- Reglas de Firestore: cada usuario solo `usuarios/{su uid}`; tamaño máximo; nada público. Credenciales de la cuenta de prueba solo en el PDF.

## Calidad
- Antes de cerrar cada paso: `npx tsc --noEmit`, `npx expo lint`, `npm test` (incluida la prueba de rendimiento) en verde.
- Pruebas nuevas obligatorias: puntos derivados, lista del día (✓/✗/vacío), unión de marcas al sincronizar, migración v2 → v3, reglas de Firestore.
- Paquetes solo con `npx expo install` y solo los de la sección 4.3 (`firebase`, `expo-notifications`, `expo-sensors`, `react-native-svg`, `expo-build-properties`); cualquier otro se justifica en `DECISIONES.md` (tamaño y RAM).
- Capas: `src/app` → `src/hooks` → `src/services`. Prueba: `grep -rn "firebase\|AsyncStorage\|expo-notifications\|expo-sensors" src/app src/components` no devuelve nada.
- La lógica de rachas (`src/utils/rachas.ts`, `fechas.ts`) viene de la v1 con sus pruebas: no se reescribe.
- Commit al final de cada subfase. Sin push ni repositorio público sin aprobación del usuario.
- Al cerrar una subfase, actualizar su `Fx_*.md` y `00_INDICE.md` antes de cualquier otra cosa.

## Puntos de control con el usuario
- Tras el diseño (F2): mostrar Hoy, Calendario-lista, Tienda y ficha, y esperar su visto bueno.
- Tras el primer APK: el usuario lo instala en su teléfono el mismo día.
- Antes de crear el proyecto de Firebase, la cuenta de EAS o el repositorio público: aprobación explícita (son cuentas a su nombre).
- Revisar el uso de la ventana de 5 h al empezar y cerrar cada fase; detenerse cerca del 85 %. Delegar a subagentes la lectura de PDF y documentación.
