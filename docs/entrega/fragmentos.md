# Fragmentos de código para el informe (Unidad 3)

> Se llenan en paralelo durante la F3 (lección 6). Cada fragmento indica archivo:línea. El desarrollo del informe tiene máximo 5 páginas: aquí va la materia prima; al informe pasan 3 o 4.

## Estado derivado (no se guarda)
- **Puntos** `src/utils/puntos.ts:52`: `return Math.max(0, puntosGanados(datos) - gastado(datos));` · los puntos no existen en el almacenamiento: se recalculan desde marcas y compras. Desmarcar resta solo.
- **Semanas con la meta** `src/utils/puntos.ts:17`: una pasada con aritmética entera (`(numeroDia(d) + 3) / 7`), sin `Date`.
- **Lista del día ✓/✗/vacío** `src/utils/listaDia.ts:26` (`estadoDelDia`): hoy sin marcar queda vacío; ✗ solo en días pasados desde la creación.
- **Rachas** (v1) `src/utils/rachas.ts:83` (`rachaActualOrdenada`, O(log n)).

## Persistencia local y migración
- `src/services/almacen.ts:12` (`cargarDatos`): lee `racha:datos:v3` o las claves viejas y migra.
- `src/utils/migracion.ts` (`migrar`): valida campo por campo; el documento de la nube pasa por la misma puerta.

## Sincronización (asincronía, conflicto)
- `src/utils/sincronizacion.ts:8` (`unirMarcas`): merge de dos listas ordenadas en O(n + m).
- `src/utils/sincronizacion.ts:52` (`unirDatos`): gana el `actualizado` más reciente por hábito; lápidas para los borrados.
- `src/utils/sincronizacion.ts:95` (`datosParaNube`): minimización (Ley 21.719).

## Asincronía y efectos con limpieza
- `src/hooks/useCuenta.tsx:77`: `useEffect(() => nube.escucharSesion(...), [])` · la suscripción de Auth devuelve su propia función de limpieza.
- `src/hooks/useCuenta.tsx:138`: `setInterval` de 60 s + `AppState` (segundo plano), ambos limpiados en el `return`.
- `src/hooks/useCuenta.tsx:83` (`subir`): `try/catch/finally`, mensaje en español y medición del tiempo de subida.
- `src/hooks/useHabitos.tsx` (restauración): patrón `vigente` para ignorar una promesa que responde tarde.

## Nube y seguridad
- `src/services/nube.ts:29`: `initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) })`.
- `src/services/nube.ts:80` (`borrarCuenta`): reautenticar → borrar documento → borrar usuario (Ley 21.719).
- `firestore.rules:39`: `match /usuarios/{uid}` con `esDueno(uid)`; `list` cerrado; forma y tamaño acotados. Pruebas: `pruebas-reglas/reglas.test.ts` (7/7 en el emulador).

## Grilla con `map` y keys
- `src/components/GrillaMes.tsx`: `semana.map(dia => <Pressable key={dia} …>)` · key = "AAAA-MM-DD"; celdas vacías con su posición. 42 celdas fijas: `map`, no `FlatList`.
- `src/app/(tabs)/calendario.tsx`: `conteos` y `lista` con `useMemo` (derivados del estado).

## Rendimiento en React
- `src/hooks/useTema.tsx`: contexto aparte con un valor estable (la paleta): marcar no redibuja las filas memoizadas.
- `src/components/FilaHabito.tsx`: `React.memo` con props primitivas; manejadores con `useCallback` en las pantallas.
- `src/hooks/useHabitos.tsx` (`alternar`): mide la lógica del toque con `performance.now()` en una referencia (no redibuja).

## Lúdica sin castigo
- `src/utils/tienda.ts` (`comprar`): falla si no alcanza; el saldo nunca queda negativo.
- `src/utils/tienda.ts` (`sumarConfianza`): un día por mascota, nunca baja.
