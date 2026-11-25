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
