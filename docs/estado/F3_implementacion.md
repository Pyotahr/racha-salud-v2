# F3 · Implementación (25-11-2026): en curso

## 3a · Datos v3, puntos y lista del día: terminada
- `src/types/habito.ts`: modelo v3 (sección 4.1) + `eliminados`, `perfil.subirCondicion`, `mascota.ultimo` (ver DECISIONES).
- `src/utils/migracion.ts`: lee v1, v2 y v3 validando cada campo (sirve también para el documento de la nube). `DATOS_VACIOS` vive aquí.
- `src/utils/puntos.ts`: puntos derivados (10 por marca, 30 por semana con la meta, − compras, piso 0).
- `src/utils/tienda.ts`: `comprar` (falla si no alcanza o ya es tuyo), `posee`, `sumarConfianza` (un día por mascota, solo sube).
- `src/utils/listaDia.ts`: ✓/✗/vacío por día y creación, lista del día y conteo para la grilla (binaria, O(h · log n)).
- `src/utils/sincronizacion.ts`: `unirMarcas` (merge ordenado O(n + m)), `unirDatos` (gana `actualizado` por hábito, lápidas, compras por ítem, confianza máxima), `datosParaNube` (sin condición si no hay permiso).
- `src/services/almacen.ts`: clave `racha:datos:v3`, migra v2 y v1.
- Pruebas: 67/67 (23 nuevas). `tsc` y `expo lint` en verde.
