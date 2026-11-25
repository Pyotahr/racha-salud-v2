# F4 · Teléfono (25-11-2026): APK listo, falta el teléfono

## APK (compilación `preview`)
- **1.0.3 (vigente):** https://expo.dev/artifacts/eas/rvvUiLn_o_fSp9ttiPD5zN8-8YvAK_LgrrJKwPaPbQc.apk · 49,7 MB · commit `045b9e2` · build `ef3833cb` · hasta el 09-12-2026. Racha visible, "Tu avance" e hitos.
- 1.0.1 (anterior): https://expo.dev/artifacts/eas/eidRZ11Rbmz45TsNFQwbY8GFp1LNDyceqv2yOTryR-Q.apk · 49,7 MB · commit `b06c254` · build `a4368d32` · hasta el 09-12-2026. Trae los arreglos de la primera prueba. versionCode sigue en 1 (el perfil `preview` no lo sube): instala encima de la 1.0.0 porque la firma es la misma.
- 1.0.0 (anterior, abajo):
- Página de la compilación: https://expo.dev/accounts/pyotrs-team/projects/racha-salud-v2/builds/62ecf231-535c-4d6b-aba9-06f7902dec24
- Descarga directa del `.apk`: https://expo.dev/artifacts/eas/TgOQJK5gnEHGF5S9bwihpDy5R-3bAy4xPv064Sc84Qk.apk (EAS lo guarda hasta el 09-12-2026).
- Compilado desde el commit `18e8542` (cierre de la F3). versionCode 1 (remoto), versión 1.0.0.
- Credenciales: EAS creó el keystore de Android en sus servidores con el modo no interactivo. No hubo que hacer nada a mano.
- Chequeos previos en verde: `npm test` 81/81, `npx tsc --noEmit`, `npx expo lint`.

## Reducción del APK (sección 4.4)
- Opciones verificadas en la doc de SDK 58 (`docs.expo.dev/versions/v58.0.0/sdk/build-properties`): `buildArchs`, `enableMinifyInReleaseBuilds` (R8), `enableShrinkResourcesInReleaseBuilds`. Ya estaban en `app.json` desde la 3e con esos nombres exactos: no se cambió nada.
- Tamaño medido en el PC: **48,9 MB** (46,6 MiB). Meta < 100 MB y meta interna < 60 MB: cumple.
- Dentro del APK: bibliotecas arm64 22 MB, armeabi-v7a 15 MB, resto 9 MB; **sin x86** (la opción funciona).
- Solo hay una compilación, con las opciones ya activas: **no hay cifra "antes"**. Va al informe como limitación (o compilar una sin ellas si queda tiempo; costaría ~15 min de EAS).
- La subida a EAS pesó 81 MB porque arrastró los PDF de `docs/investigacion` (ignorados por un `.gitignore` anidado). Se agregó `.easignore` (commit `76d568d`): la próxima subida deja fuera `docs/`, `scripts/` y `pruebas-reglas/`.

## Emulador
- `scripts/perfiles_v2.py` (nuevo): instala el APK, recorre el onboarding en 320 dp con letra 2,0, carga los datos de prueba y audita Hoy, Calendario, Tienda, Perfil, ficha y Explorar en la tanda reducida (1-3, 7-9, 34-36, 49) + TalkBack. Reutiliza las auditorías de `perfiles_emulador.py` (v1).
- **No se pudo correr.** El emulador `racha_pixel` es x86_64 y el APK solo trae ARM: al abrir se cierra con `couldn't find DSO to load: libreactnative.so` (la traducción ARM del emulador no encuentra las bibliotecas sin comprimir). En un teléfono arm64 esto no aplica.
- La vía Expo Go + Metro (Expo Go 58.0.6 está en el emulador) requiere iniciar el servidor; la ejecución automática lo rechazó, igual que en la F3.
- Para correrlo con el usuario presente: iniciar Metro (`npx expo start`), adaptar `abrir()` a `exp://10.0.2.2:8081/--/` y `PAQUETE = 'host.exp.exponent'`, o hacer un perfil de EAS aparte con `x86_64` solo para el emulador.

## Documentos de entrega (commit `a294d27`)
- `docs/entrega/verificacion_telefono.md`: lista por pantalla con 15 capturas a tomar.
- `docs/entrega/guion_mediciones.md`: comandos exactos de la sección 10 (`am start -W` × 10, `dumpsys meminfo`, toques, sincronización, HWUI, batería) con tablas en blanco.
- `docs/entrega/guion_video.md`: 10 bloques en ~9 min, reparto A/B/C, qué se muestra y qué explicar; qué va al PDF y no al video.

## Mediciones en el teléfono
- Todas pendientes (las hace el usuario). Marcadores en `guion_mediciones.md`. Solo el tamaño del `.apk` está medido (en el PC).

## Fallos en el teléfono (primera prueba del usuario, 25-11-2026)
- Bien: lista del día en Calendario, explicación antes del permiso de avisos, borrar cuenta y datos.
- Arreglado en código (ver DECISIONES, "Cambios tras la primera prueba"): Continuar apagado sin explicación en "Sobre ti", campos y letra poco legibles, "toca aquí" en el compromiso (ahora huella), círculo para marcar invisible, permiso de pasos que no aparecía, hora del recordatorio de 30 en 30 min, no se podía crear un hábito propio, tamaño de letra al comenzar.
- **Falta:** compilar un APK nuevo y repetir la lista en el teléfono (nada de esto se vio en un teléfono todavía).

## Commits de la F4
- `76d568d` build: `.easignore`.
- `a294d27` docs: verificación, mediciones y video.
- `4de6f4d` test: `scripts/perfiles_v2.py`.
- (este archivo e índice: commit de cierre).

## Siguiente
- Usuario: instalar el APK, desplegar reglas, recorrer la lista y medir. Luego F5 (README, informe, repositorio público con aprobación).
