# F2 · Diseño (25-11-2026): esperando visto bueno del usuario

## Qué se hizo
- `src/constants/tema.ts`: paleta fija (`COLORES_BASE`) + 4 temas que cambian solo el acento: Brasa (gratis), Océano 300, Bosque 300, Lavanda 450 puntos. `paletaDeTema(id)` devuelve un objeto estable (sirve de valor de contexto). `COLORES` sigue existiendo (tema Brasa).
- Contraste WCAG sobre la tarjeta #17181B, probado en `tema.test.ts` (`src/utils/contraste.ts`): Brasa 10,1:1, Océano 8,1, Bosque 9,8, Lavanda 8,4. ✗ apagada #6B6F78: 3,5:1 (gráfico, ≥ 3).
- `CALENDARIO`: celdas de 48 dp sin gap (7 × 48 = 336 dp, margen 12).
- `src/data/mascotas.ts`: 3 mascotas originales como datos de formas SVG (≤ 40 formas), 3 poses (tranquilo, atento, contento), confianza 0–5 por días cumplidos (0, 3, 7, 14, 21, 30), accesorio con el color del tema en el nivel 5, etiqueta para TalkBack. Precio 600; la primera, gratis en el onboarding.
- `scripts/bocetos.ts` → `docs/diseno/bocetos.html`: Hoy, Calendario-lista, Tienda, ficha (contenido real de "Tres comidas sin picoteo"), Hoy y Calendario con letra 2,0, hoja de mascotas por nivel, selector de tema y tabla de contraste. Se regenera con `node scripts/bocetos.ts`.
- `DECISIONES.md`: ✗ apagada frente a Fang 2026 (p. 23) con mitigación; temas y precios; mascotas; etiquetas de pestañas con `maxFontSizeMultiplier={1.5}`.
- `VERIFICAR.md`: propuesta para `relajacion-guiada` (Ghergan p. 7: 2 sesiones en 4 semanas) → `diasSemana: 1`. **No aplicada**: espera visto bueno.
- Pruebas: 44/44 (6 nuevas), `tsc` y `expo lint` en verde.

## Reglas de diseño para la F3c
- Fila de hábito: círculo de marca de 48 dp a la izquierda + texto con `flex: 1` que envuelve. Sin otros botones en la fila. El texto abre la ficha.
- ✓ brasa relleno; ✗ gris sin relleno; vacío con borde punteado (día futuro o antes de agregar el hábito).
- Encabezado del mes: flechas de 48 dp fijas, título con `flex: 1` que envuelve.
- Todo en `ScrollView`; ninguna fila fija su alto.
- Hoy: la racha (brasa) y la mascota son lo único grande. "+10" con un salto ≤ 200 ms (native driver).
- Tienda: "Nunca los pierdes por fallar un día"; sin rankings.

## Pendiente
- Visto bueno del usuario a los bocetos y a la corrección de `relajacion-guiada`.
- Tras el visto bueno: aplicar la corrección, cerrar esta fase y commit final.
- Siguiente: F3a (datos v3, puntos derivados, lista del día).
