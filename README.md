# Racha Salud v2

App Android (Expo SDK 58, React Native, TypeScript) para mantener hábitos saludables con rachas, recomendaciones respaldadas por estudios, perfil en la nube gratuita (Firebase) y una capa lúdica (puntos, temas y mascotas). Entregable T08 de Desarrollo de Aplicaciones Móviles y Web (UTEM, Unidad 3).

> En construcción. Estado actual: `docs/estado/00_INDICE.md`. El README de entrega se escribe en la F5.

## Uso en desarrollo

```
npm install
npx expo start
```

## Chequeos

```
npm test && npx tsc --noEmit && npx expo lint
```

## APK

```
npx eas-cli@latest build -p android --profile preview
```

Los 50 PDF de `docs/investigacion/pdf/` no están en git.
