# Racha Salud v2

App Android para sostener hábitos de salud: se marcan cada día, se ve la racha actual y la máxima, y cada hábito recomendado trae el estudio que lo respalda. Guarda primero en el teléfono y respalda en Firebase. Tiene una capa lúdica sin castigo (puntos, temas y mascotas).

Entregable del tema T08 (diario de hábitos) para Desarrollo de Aplicaciones Móviles y Web, UTEM, Unidad 3.

- **Stack:** Expo SDK 58 · React Native 0.88 (Hermes, nueva arquitectura) · TypeScript estricto · Expo Router · AsyncStorage · Firebase 13 (Auth y Firestore).
- **Informe:** [`docs/entrega/informe_U3.pdf`](docs/entrega/informe_U3.pdf) (fuente: `informe_U3.html`).
- **Repositorio:** https://github.com/Pyotahr/racha-salud-v2
- **Presentación:** [`docs/entrega/presentacion.html`](docs/entrega/presentacion.html) (guion en `guion_presentacion.md`)
- **Video:** [PENDIENTE: enlace]

> No reemplaza la indicación de tu equipo de salud.

## Instalar el APK

1. En el teléfono Android, abre: https://expo.dev/artifacts/eas/rvvUiLn_o_fSp9ttiPD5zN8-8YvAK_LgrrJKwPaPbQc.apk (versión 1.0.3, 49,7 MB; disponible hasta el 09-12-2026).
2. Permite instalar desde esa fuente solo para este archivo.
3. Abre **Racha Salud**. Puedes crear una cuenta o tocar "Seguir sin cuenta".

El APK trae bibliotecas solo para ARM (64 y 32 bits): sirve en teléfonos reales, no en un emulador x86_64.

## Levantar el proyecto

Requisitos: Node 22.18 o superior (las pruebas corren TypeScript directo con `node --test`; se probó con Node 26) y un teléfono con Expo Go para SDK 58 (o un emulador Android).

```
npm ci
npx expo start
```

Escanea el código QR con Expo Go. El podómetro y los recordatorios necesitan el APK: Expo Go en Android no trae el permiso de actividad física.

## Probar

```
npm test
npx tsc --noEmit
npx expo lint
```

- `npm test`: 99 pruebas (rachas, puntos derivados, lista del día, unión de marcas, migración v1 → v2 → v3, accesibilidad y rendimiento).
- `npm run test:reglas`: 7 pruebas de las reglas de Firestore en el emulador (usa `firebase-tools@13.35.1` por `npx` y Java 17).
- `npm run medir:sin-jit`: mide la lógica de un toque con 2.448 marcas en Node sin JIT.
- En la app: Perfil → "Cargar 2 años de datos de prueba" y luego "Datos y medición" (mediana y p95 de los toques, lectura al abrir y subida a la nube).

## Compilar el APK

```
npx eas-cli@latest build -p android --profile preview
```

## Estructura

| Carpeta | Qué hay |
|---|---|
| `src/app` | Pantallas (Expo Router): pestañas Hoy, Calendario, Tienda y Perfil; onboarding, ficha y Explorar |
| `src/components` | Grilla del mes, filas, mascotas SVG, recordatorio |
| `src/hooks` | `useHabitos` (datos y derivados), `useCuenta` (sesión y sincronización), tema, pasos |
| `src/services` | AsyncStorage, Firebase, notificaciones y podómetro (las pantallas no los importan) |
| `src/utils` | Lógica pura con pruebas: rachas, fechas, puntos, lista del día, migración, sincronización |
| `src/data` | Catálogo de 29 hábitos y 5 temas para conversar, con su fuente y página |
| `firestore.rules`, `pruebas-reglas/` | Reglas de seguridad y sus pruebas |
| `docs/` | Estado del proyecto, decisiones, verificación de cifras y entregables |

## Limitaciones

- Un día desmarcado en un teléfono vuelve a aparecer si otro teléfono lo tenía marcado (la unión de marcas no sabe de desmarcados).
- En Android, el podómetro cuenta desde que se abre Hoy: no hay historial del día.
- Si se cierra sesión y se entra con otra cuenta en el mismo teléfono, los datos locales se unen con la cuenta nueva. Para separarlas, usa antes "Borrar mi cuenta y mis datos" en Perfil.
- Los recordatorios son inexactos: Android los entrega dentro de una ventana de hasta 1 hora después de la hora elegida (medido con `dumpsys alarm`). Así no se pide el permiso de alarma exacta.
- Los pasos se cuentan solo con la app abierta (en cualquier pantalla): Android no entrega el historial del día a expo-sensors. Lo caminado con la app cerrada no aparece.
- Los 50 estudios del catálogo son preprints sin revisión de pares; la app lo avisa en cada ficha.
- La medición del toque en el PC usa Node sin JIT, una aproximación a Hermes. La cifra que vale es la del teléfono.
- Solo Android. No se probó en iOS.

## Privacidad

Consentimiento explícito con finalidad y lugar de guardado (Ley 21.719); la condición de salud se puede dejar solo en el teléfono. Se pide apodo, correo, condición y meta: nada de peso, edad, sexo ni ubicación. Cada usuario solo puede leer y escribir su propio documento. "Borrar mi cuenta y mis datos" limpia la nube, el teléfono y los recordatorios.

## Licencia

MIT (ver `LICENSE`). Los 50 PDF de `docs/investigacion/pdf/` no están en git.
