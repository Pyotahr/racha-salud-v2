# Fase 0 · Preparación (25-11-2026)

## Qué se hizo
- Proyecto nuevo con `npx create-expo-app@latest racha-salud-v2 --template default@sdk-58` (Expo SDK 58, React Native 0.88.1, React 19.3, TypeScript 6.0).
- Plantilla recortada: fuera las pantallas y componentes de ejemplo, `reset-project.js` y las imágenes de muestra. Se quitaron 10 paquetes que la v2 no usa (`@expo/ui`, `expo-device`, `expo-font`, `expo-glass-effect`, `expo-image`, `expo-symbols`, `expo-web-browser`, `react-native-gesture-handler`, `react-native-reanimated`, `react-native-worklets`). Ver `DECISIONES.md`.
- Agregados con `npx expo install`: `@react-native-async-storage/async-storage`; de desarrollo, `eslint`, `eslint-config-expo` y `@types/node`.
- Copiado desde `../habitos/` (sección 3 del prompt), sin cambios:
  - `src/utils/`: `fechas`, `rachas`, `medicion`, `migracion` (se adapta a v3 en la F3a), `condiciones`, `demo`, `recomendaciones` y sus 5 `*.test.ts`, incluida `rendimiento.test.ts`.
  - `src/data/catalogo.ts`, `referencias.ts`, `catalogo.test.ts`; `src/types/catalogo.ts`, `habito.ts`; `src/constants/tema.ts`.
  - `docs/investigacion/` completo (el `.gitignore` deja fuera `pdf/`, `papers.md` y `cuadernos.md`); `scripts/perfiles_emulador.py` y `resumen_perfiles.py`.
  - `docs/estado/DECISIONES.md` y `VERIFICAR.md` como base del registro nuevo; `tsconfig.json`, `eslint.config.js` y los scripts de `package.json`.
- App mínima: pila raíz (`src/app/_layout.tsx`) y una pantalla provisional en negro (`index.tsx`).
- `app.json`: nombre "Racha Salud", paquete `cl.utem.rachasalud`, tema oscuro, fondo y splash `#000000`, web `single`, sin React Compiler.
- `eas.json`: perfil `preview` con `distribution: internal` y `android.buildType: "apk"` (según docs.expo.dev/build-reference/apk); perfil `production` con `autoIncrement`.
- `CLAUDE.md` con las secciones 6 y 7 del prompt, más privacidad y puntos de control.
- `git init` y primer commit. Sin remoto ni push.

## Chequeos
- `npm test`: **37/37** en verde. Peor toque: mediana 26 µs, p95 48 µs (Node con JIT). Apertura: mediana 80 µs.
- `npx tsc --noEmit` y `npx expo lint`: sin errores ni avisos.
- `npx expo-doctor`: 20/20.
- `npm audit`: 3 avisos moderados en dependencias de Expo (igual que en la v1). No se fuerza `audit fix`.

## Pendiente del usuario (bloquea la F3b y la F4, no la F1 ni la F2)
- Aprobar o crear el **proyecto de Firebase** (plan Spark, Auth con correo y contraseña, Firestore en `southamerica-west1` si existe).
- Aprobar o crear la **cuenta de Expo/EAS** para compilar el APK.

## Cómo verificar
```
npm test && npx tsc --noEmit && npx expo lint
```

## Consumo
- Ventana de 5 h: 53 % al cerrar la F0 (reinicia a las 03:00, hora de Chile). Semanal: 47 %.
