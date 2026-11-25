# F5 · Entrega (25-11-2026): borrador listo, falta lo del equipo

> Ejecución automática de madrugada. Uso de la ventana: 57 % al empezar, 65 % al cerrar (semanal 60 % → 61 %).

## Qué quedó listo
- `docs/entrega/informe_U3.html` → `informe_U3.pdf` (19 páginas): portada con enlaces, índice con páginas reales, introducción, desarrollo, conclusión, declaración de IA, bibliografía y anexos A-D.
- **Desarrollo: 4 páginas** (máximo 5). El script avisa si se pasa.
- Formato de la pauta: solo Arial 11 pt (también tablas y código), interlineado 1,15, justificado, números de página desde la introducción (portada e índice sin número), 5 tablas, 2 figuras y 3 fragmentos de código numerados y citados.
- T08: cálculo derivado (puntos, Código 1), persistencia y asincronía (Código 2), grilla con `map` y key `AAAA-MM-DD` (Código 3). General: decisión argumentada (teléfono primero y unión de marcas, Tabla 2), medición propia (Tabla 3), teléfono físico (Tabla 4), 4 limitaciones.
- Bibliografía: 11 fuentes citadas en el texto, todas de `bibliografia.md`. El Anexo C trae las 53 (50 preprints, OMS y las 2 herramientas).
- Declaración de IA con los 6 campos y 7 casos concretos de modificación (de `VERIFICAR.md` y `DECISIONES.md`).
- `docs/entrega/generar_pdf.py`: arma el PDF en dos partes con Chrome sin interfaz, escribe las páginas del índice, une con `pdfunite` (Poppler) y mide el desarrollo.
- `docs/entrega/diapositivas.html`: 4 diapositivas (título, guardado, mediciones, cierre) para los bloques 1, 7, 8 y 10 del guion. Fondo negro, ≥ 3,6 % del alto de pantalla. Flechas o clic para avanzar; Ctrl+P para PDF.
- `README.md` de entrega: APK, levantar, probar, estructura, limitaciones y privacidad.
- Ortografía revisada (palabras repetidas y tildes comunes); sin hallazgos.

## Decisiones de esta fase
- **Una sola tipografía también en el código** (Arial, no Consolas): la pauta dice "una tipografía de 11 o 12 pt". Si prefieren código monoespaciado, es un cambio de una línea en el CSS, con riesgo en el puntaje de formato.
- **Numeración desde 1 en la introducción**: Chrome no reinicia el contador de páginas, así que se imprimen dos PDF y se unen.
- **Bibliografía solo con lo citado** (APA 7). Las 50 fuentes del catálogo van en el Anexo C.
- **Fecha de la portada: 26-11-2026** (envío recomendado por la pauta).
- Las diapositivas usan "Desarrollo de Aplicaciones Móviles y Web": falta confirmar la sigla.

## Marcadores `[PENDIENTE]` (amarillos en el PDF)
- Portada: sigla, integrantes con RUT, enlace al video, enlace a la presentación, enlace al repositorio, cuenta de prueba (correo y contraseña).
- 2.8 y Anexo B: marca y modelo del teléfono y todas las cifras del teléfono (arranque, toque, lectura, subida, RAM, instalado, HWUI, batería).
- Figura 2: 4 capturas (`05_hoy`, `07_lista_dia`, `08_ficha`, `12_medicion`).
- Conclusión: 1 o 2 frases propias con lo medido y qué harían después.
- Declaración de IA: versión de Claude Code, qué partes escribieron ustedes, confirmar "qué NO se usó", revisión de las filas ☐ de `VERIFICAR.md`, firma con RUT.
- Anexo D: confirmar que las reglas de Firestore están desplegadas.
- Diapositivas: nombres, teléfono, 3 cifras y "qué sigue". README: enlace al video.

## Lista del usuario para la mañana
1. Leer el PDF (`docs/entrega/informe_U3.pdf`) y corregir lo que no les suene propio: deben poder explicarlo todo en el video.
2. Desplegar las reglas de Firestore y crear la cuenta de prueba (comandos en `00_INDICE.md`).
3. Instalar el APK y seguir `verificacion_telefono.md`; medir con `guion_mediciones.md`.
4. Completar los marcadores en `informe_U3.html` y las capturas en `docs/entrega/capturas/` (en el HTML: `<img src="capturas/…">`).
5. Regenerar: `python docs/entrega/generar_pdf.py` (debe decir "desarrollo … de máximo 5").
6. Grabar el video (5 a 10 min, todos hablan) con `guion_video.md` y `diapositivas.html`; subirlo no listado y probar en incógnito.
7. Aprobar el repositorio público (lo crea Claude con su visto bueno) y poner el enlace en la portada.
8. Buscar en el PDF la palabra "PENDIENTE": no debe quedar ninguna.
9. Enviar el correo el **26-11**: un solo PDF, asunto `[WEB] U3 - Apellido1 Apellido2 Apellido3`, cuerpo con nombres, RUT y sigla.

## Commits
- `docs(F5)`: informe, script, diapositivas, README, este archivo e índice.
