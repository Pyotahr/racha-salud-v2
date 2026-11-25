# F1 · Contenido (25-11-2026): terminada

## Qué se hizo
- 4 subagentes leyeron con `pdftotext` (por página) los PDF de las fuentes de los 29 hábitos. Sin NotebookLM.
- Cada cita de respaldo se comprobó por script contra el texto de su página.
- Nuevo tipo `ComoSeLogra` en `src/types/catalogo.ts`: `pasos` (3 a 5), `refId`, `otrasRefIds?`, `paginas`.
- `comoSeLogra` agregado a los 29 hábitos de `src/data/catalogo.ts`. Los 5 "conversar" no llevan pasos.
- No se cambió ninguna cifra del catálogo.
- Nueva referencia `ma-2023` (PulmoBell, arXiv 2310.14342, ya en la bibliografía, cuaderno 08) en `referencias.ts`.
- `VERIFICAR.md`: tabla con cada paso, su página y la cita; y las cifras de la lúdica.
- Prueba nueva en `catalogo.test.ts`. `npm test` 38/38, `tsc` y `expo lint` en verde.

## Fuentes de los pasos
- Protocolo directo del paper: Sharma, Du, Faulkner, Cooper, Kamath, French, Miles, Gangannagaripalli, Buck, El-Oueslati, Ghergan, Gaviria López, O'Neil, Gallagher (solo apoyo conductual).
- Sin protocolo; pasos desde definiciones o lo medido (marcado en "Nota"): Chong, Zhang, Chalise, Marbán-Castro, Roquemen-Echeverri, Bondzie, De Craemer, Takei, Vazquez Galvez.
- EPOC (Barrio, Borges): sin protocolo. Pasos desde la definición del episodio (Barrio p. 3) y la medición de pasos (Borges p. 6), más PulmoBell p. 2 (calidad del aire, oxímetro).
- Excluido a propósito: umbrales de glucosa e insulina, colaciones, déficit calórico, proteína, intervalos de alta intensidad, pruebas de esfuerzo.

## Cifras de la lúdica
- Iurchenko (2017), p. 3: n = 50; 25 % vs ~10 % mantenían el hábito a las 4 semanas. Exploratorio (p. 1, 4). **Confirmado.**
- Yfantidou et al. (2021), p. 16: premios "most ambiguous", puntos e insignias con "mixed results", usar "with caution". **Confirmado.**
- Matiz: en p. 20 los premios salen como la técnica de diálogo más eficaz (+5). Citar ambos.

## Pendientes y avisos
- Guía OMS 2020: la entregó el usuario (`pdf/oms/`). Agregada como `oms-2020`; suma un paso a los 2 de EPOC (p. 13 y 15 del PDF).
- `relajacion-guiada` tiene `diasSemana: 2`, pero Ghergan hizo 2 sesiones en 4 semanas (semanas 1 y 3). Revisar en F2 (no se tocó: regla de no cambiar cifras).
- Los pasos con adaptación propia están marcados en la columna "Nota" de `VERIFICAR.md`. Confirmar ☐ → ☑.
- Siguiente: F2 · Diseño. No empezada.
