# Racha Salud v2 · Índice de estado (raíz)

> Se lee al inicio de cada sesión. Máximo 60 líneas. Prompt completo: `docs/PROMPT_V2.md`. La v1 está en `../habitos/` (solo referencia).

## Fase actual
- **Fase 0 · Preparación: terminada** (25-11-2026). Proyecto SDK 58 recortado, base de la v1 copiada, 37/37 pruebas, `eas.json` con APK. Detalle en `F0_preparacion.md`.
- **Fase 1 · Contenido: terminada** (25-11-2026). `comoSeLogra` con página en los 29 hábitos; Iurchenko y Yfantidou confirmados. Detalle en `F1_contenido.md`.
- **Fase 2 · Diseño: terminada** (25-11-2026, con visto bueno del usuario). Temas, mascotas SVG y bocetos en `docs/diseno/bocetos.html`. Detalle en `F2_diseno.md`.
- **Fase 3 · Implementación: terminada en código** (25-11-2026). 3a a 3f con commit, revisión de código y `/simplify` aplicados, `expo-doctor` 20/20, 81/81 pruebas. Falta probar en el teléfono (F4). Detalle en `F3_implementacion.md`.
- **Fase 4 · Teléfono: primera prueba hecha** (25-11-2026). Observaciones del usuario arregladas en código (89/89 pruebas); falta APK nuevo, repetir la lista y medir. Detalle en `F4_telefono.md`.
- **Fase 5 · Entrega: borrador listo** (25-11-2026). Informe PDF (desarrollo 4 de 5 páginas), declaración de IA, diapositivas y README, con marcadores `[PENDIENTE]`. Detalle y lista del usuario en `F5_entrega.md`.
- Plazo de entrega: **27-11-2026, 23:59** (enviar el 26).

## Archivos clave
| Qué | Dónde |
|---|---|
| Prompt maestro (requisitos, fases, rúbrica, anexos) | `docs/PROMPT_V2.md` |
| **Pauta oficial del profesor (manda sobre la sección 12 del prompt)** | `docs/estado/PAUTA_OFICIAL.md` |
| Reglas del proyecto | `CLAUDE.md` (+ `AGENTS.md` para Expo) |
| Decisiones argumentadas (solo se agrega) | `docs/estado/DECISIONES.md` |
| Cifras y pasos a confirmar en los PDF | `docs/estado/VERIFICAR.md` |
| Resumen de cada fase | `docs/estado/F0_preparacion.md`, `F1_contenido.md` … |
| Fuente médica de la app | `src/data/catalogo.ts` (+ `referencias.ts`) |
| Investigación y 50 PDF (fuera de git) | `docs/investigacion/` |
| Lógica de rachas (de la v1; invariante: marcas ordenadas y sin repetir) | `src/utils/rachas.ts`, `fechas.ts` |
| Tokens y temas de color | `src/constants/tema.ts` |
| Mascotas (formas SVG, poses, confianza) | `src/data/mascotas.ts` |
| Bocetos de las pantallas | `docs/diseno/bocetos.html` (`node scripts/bocetos.ts`) |
| Reglas de Firestore y sus pruebas | `firestore.rules`, `pruebas-reglas/` (`npm run test:reglas`) |
| Fragmentos de código para el informe | `docs/entrega/fragmentos.md` |
| Compilación del APK | `eas.json` (perfil `preview`), enlace en `F4_telefono.md` |
| Informe, diapositivas y su generador | `docs/entrega/informe_U3.html` → `.pdf` (`python docs/entrega/generar_pdf.py`), `diapositivas.html` |
| Guiones del teléfono y del video | `docs/entrega/verificacion_telefono.md`, `guion_mediciones.md`, `guion_video.md` |

## Bloqueos
- La F4 espera al usuario para el teléfono (el APK ya está). El emulador x86_64 no abre el APK ARM. Las reglas de Firestore están escritas y probadas, sin desplegar.

## Cuentas (25-11-2026)
- EAS: proyecto vinculado (`owner: pyotrs-team`, `extra.eas.projectId` en `app.json`).
- Firebase: proyecto `racha-salud-v2`, app web registrada (config en `src/services/firebaseConfig.ts`), Auth con correo, Firestore en `southamerica-west1` en modo producción (según el usuario; mirar la ubicación en la consola al empezar la F3b). Analytics: desvincular.

## Pendientes del usuario
- **Instalar el APK en el teléfono** (enlace en `F4_telefono.md`) y seguir `docs/entrega/verificacion_telefono.md`: inicio de sesión real (confirma que `getReactNativePersistence` carga en Android), recordatorios, podómetro, TalkBack y letra 2,0.
- **Medir** con `docs/entrega/guion_mediciones.md` (necesita depuración USB) y anotar el equipo.
- **Grabar el video** con `docs/entrega/guion_video.md` y `diapositivas.html`. Completar los `[PENDIENTE]` del informe y regenerar el PDF (lista en `F5_entrega.md`).
- Crear la **cuenta de prueba** del profesor después de desplegar las reglas (credenciales solo en el PDF).
- **Desplegar las reglas de Firestore** (la base está en modo producción: hasta desplegar, la app no puede sincronizar). En `racha-salud-v2`: `npx firebase-tools@13.35.1 login` y luego `npx firebase-tools@13.35.1 deploy --only firestore:rules --project racha-salud-v2`. Pruebas locales: `npm run test:reglas` (7/7).
- Rúbrica oficial: recibida (`PAUTA_OFICIAL.md`). Faltan los integrantes con nombre completo y RUT (portada, correo y firma de la declaración de IA).

## Uso de la ventana (5 h)
| Fecha | Sesión | 5 h | Semanal | Nota |
|---|---|---|---|---|
| 25-11-2026 | F0 cierre | 53 % | 47 % | ventana compartida con la v1; reinicia a las 03:00 (hora de Chile) |
| 25-11-2026 | F1 cierre | 77 % | 51 % | inicio no medido; reinicia en 33 min |
| 25-11-2026 | F2 cierre | 89 % | 52 % | regla cambiada por el usuario: seguir hasta el 100 %; reinicia en 14 min |
| 25-11-2026 | F3 inicio | 3 % | 53 % | ventana nueva; reinicia a las 08:00 |
| 25-11-2026 | F3 cierre | 48 % | 59 % | 3a-3f, revisión y simplificación; reinicia a las 08:00 |
| 25-11-2026 | F4 inicio | 50 % | 59 % | ejecución automática; reinicia a las 08:00 |
| 25-11-2026 | F4 cierre | 57 % | 60 % | APK, guiones y script del emulador |
| 25-11-2026 | F5 (automática) | 57 % → 65 % | 61 % | informe, declaración de IA, diapositivas y README |
