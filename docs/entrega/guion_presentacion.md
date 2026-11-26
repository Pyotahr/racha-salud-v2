# Guion de la presentación (video de la Unidad 3)

> Diapositivas: `docs/entrega/presentacion.html` (15 diapositivas, 16:9). Duración total: **8:30**, calculada a unas 150 palabras por minuto más las pausas de la demo (la pauta pide de 5 a 10 min).
>
> El video muestra **qué** se hizo y **cómo funciona**. El porqué y la evidencia están en el PDF: no se leen cifras de estudios ni se comparan alternativas en detalle.
>
> Habla **Pedro Carvajal Lagos**. Lo que va en "Qué se dice" son ideas con frases de ejemplo: hay que decirlo con palabras propias, mirando la app y no la diapositiva (la pauta pide "sin leer").
>
> **Reparto si se suman integrantes** (marcado en cada bloque con ▸): con dos personas, A dice 1 a 8 y B dice 9 a 15. Con tres, A dice 1 a 5, B dice 6 a 10 y C dice 11 a 15. La diapositiva 15 la cierran todos con una frase cada uno.

## Antes de grabar
- Diapositiva 12: cifras del teléfono ya puestas (Redmi Note 12S, versión 1.0.3: mediana 143 µs, p95 178 µs).
- Teléfono con la app 1.0.3 instalada y una cuenta con varios días marcados (Perfil → "Cargar 2 años de datos de prueba" en una instalación aparte, si hace falta). Para el bloque 4, tener una instalación limpia o borrar los datos para ver el onboarding.
- Grabar la pantalla del teléfono (grabador de Android o `scrcpy --record video.mp4`) y la presentación en el PC (F11). Notificaciones de otras apps silenciadas, brillo alto.
- Para el recordatorio: programarlo unos minutos antes y grabar cuando llegue (Android puede entregarlo hasta 1 h después).
- No mostrar contraseñas, correos personales ni la cuenta de prueba del profesor.

## Bloques

### 1 · Portada · 0:00 a 0:30 (30 s)
**En pantalla:** diapositiva 1.
**Qué se dice:** Hola, soy Pedro Carvajal Lagos y les presento Racha Salud v2, mi proyecto para la Unidad 3 de Desarrollo de Aplicaciones Móviles y Web. Es una app para Android hecha con React Native y Expo, que responde al tema T08, el diario de hábitos. En unos ocho minutos les voy a mostrar la app funcionando en mi teléfono y después les cuento cómo está armada por dentro, cuánto se demora un toque y qué cambié después de probarla en serio.
▸ *Reparto:* A.

### 2 · El problema · 0:30 a 1:00 (30 s)
**En pantalla:** diapositiva 2.
**Qué se dice:** El punto de partida es bien conocido: uno parte con ganas, camina tres días seguidos y a la semana ya se le olvidó. Eso pesa más en quien vive con diabetes, hipertensión o EPOC, porque el equipo de salud le pide cambios que tiene que sostener solo durante la semana. El tema T08 pide justamente eso: poder definir hábitos, marcarlos cada día, ver el mes completo y saber cuál es la racha actual y la mejor que uno ha tenido.
▸ *Reparto:* A.

### 3 · La propuesta · 1:00 a 1:30 (30 s)
**En pantalla:** diapositiva 3.
**Qué se dice:** Mi propuesta le suma tres cosas a ese diario. Primero, los hábitos que recomienda no son inventados: cada uno viene con el estudio que lo respalda, y eso lo detallo en el informe. Segundo, no castiga: si un día no se cumple, no se pierden puntos ni nadie te reta. Y tercero, funciona sin internet, porque todo se guarda primero en el teléfono y recién después se respalda en la nube.
▸ *Reparto:* A.

### 4 · Demo 1: primer uso · 1:30 a 2:20 (50 s)
**En pantalla:** diapositiva 4 unos segundos y luego el teléfono: onboarding completo (aviso, tamaño de letra, condición, consentimiento, meta y firma).
**Qué se dice:** Vamos al teléfono. Lo primero que aparece es el aviso de que la app no reemplaza al equipo de salud. Después elijo el tamaño de letra, pensado para personas mayores, y la pantalla cambia al tiro. Si marco una condición de salud, me pide un consentimiento según la Ley 21.719: me dice para qué se usa, dónde se guarda y que puedo no subirla a la nube. Al final firmo el compromiso dejando el dedo sobre la huella poco más de un segundo; no la lee, es solo un gesto.
▸ *Reparto:* A.

### 5 · Demo 2: Hoy · 2:20 a 3:05 (45 s)
**En pantalla:** teléfono en Hoy: marcar un hábito, mostrar el "+10" y "Racha N · máxima M"; desmarcar y volver a marcar. Si hay un hábito a un día de los 7, marcarlo para ver el hito.
**Qué se dice:** Esta es la pantalla de Hoy, la que más se usa. Toco el círculo y el hábito queda marcado: aparece un +10 que se va solo y la racha se actualiza en la misma fila, con la actual y la máxima al lado. Si me equivoco, lo desmarco y los puntos vuelven atrás sin que yo haga nada. Cuando llego a 7, 14 o 30 días seguidos sale una celebración y gano 50 puntos extra, y esos no se pierden aunque después falle un día.
▸ *Reparto:* A.

### 6 · Demo 3: Calendario · 3:05 a 3:45 (40 s)
**En pantalla:** teléfono en Calendario: cambiar de mes con las flechas, tocar un día pasado y mostrar la lista del día con ✓, ✗ y vacío.
**Qué se dice:** En el Calendario veo el mes completo. Cada círculo lleno es un día en que cumplí algo. La grilla se arma recorriendo las semanas con map, y cada celda usa su fecha como key, por ejemplo 2026-11-26. Así, cuando cambio de mes, React no confunde un día con otro. Si toco un día, abajo sale la lista: ✓ lo que hice, ✗ lo que no, y vacío lo que todavía no toca o es de hoy.
▸ *Reparto:* A (con tres integrantes, B parte aquí).

### 7 · Demo 4: ficha del hábito · 3:45 a 4:25 (40 s)
**En pantalla:** teléfono: abrir la ficha de un hábito del catálogo, recorrer los cuatro apartados, tocar la fuente (se abre el navegador) y bajar a "Tu avance".
**Qué se dice:** Si toco un hábito se abre su ficha. Tiene cuatro partes: cómo lograrlo paso a paso, qué encontró el estudio, una precaución y una nota de seguridad. Si toco la fuente, se abre el estudio en el navegador. Más abajo está "Tu avance": la racha, la mejor marca, el próximo hito y esta grilla con las últimas doce semanas, que también se dibuja con map y fechas como key, así de un vistazo veo si voy mejorando.
▸ *Reparto:* A o B.

### 8 · Demo 5: hábito propio, recordatorio y avance · 4:25 a 5:10 (45 s)
**En pantalla:** teléfono: "Crear mi propio hábito" (nombre y días), programar un recordatorio con el reloj del sistema, mostrar la notificación ya grabada y "Tu avance" en la ficha.
**Qué se dice:** No todo tiene que salir del catálogo: puedo crear mi propio hábito con un nombre y cuántos días a la semana quiero hacerlo. También le puedo poner un recordatorio; la hora la elijo con el reloj del propio Android, al minuto. Ojo, que Android puede entregar el aviso hasta una hora después, para no pedir un permiso especial. En la ficha, "Tu avance" me muestra la racha, cuántas semanas seguidas cumplí la meta y las últimas doce semanas en una grilla. Antes había un podómetro, pero solo contaba con la app abierta, así que lo saqué: no servía en el día a día.
▸ *Reparto:* A o B.

### 9 · Demo 6: Tienda y mascotas · 5:10 a 5:40 (30 s)
**En pantalla:** teléfono en Tienda: comprar un tema y aplicarlo, activar una mascota y mostrar su confianza.
**Qué se dice:** Los puntos se gastan en la Tienda. Puedo comprar un tema de color, como este, y toda la app cambia. También hay mascotas, que van ganando confianza con los días que cumplo, y esa confianza nunca baja. Lo hice a propósito sin rankings ni competencia con otras personas, y sin dinero real: el juego está para acompañar, no para ser lo más importante.
▸ *Reparto:* B.

### 10 · Por dentro: estado derivado · 5:40 a 6:10 (30 s)
**En pantalla:** diapositiva 10.
**Qué se dice:** Ahora, cómo funciona por dentro. De cada hábito guardo solo una cosa: la lista de días que marqué, como texto. La racha, la racha máxima, los puntos y la lista del día no se guardan en ningún lado: se calculan desde esas marcas. Por eso nunca se contradicen. Si desmarco un día, los puntos bajan solos, y si dos teléfonos juntan sus marcas, llegan exactamente al mismo saldo.
▸ *Reparto:* B (con tres integrantes, C parte en el 11).

### 11 · Por dentro: capas y datos · 6:10 a 6:40 (30 s)
**En pantalla:** diapositiva 11; si alcanza, Perfil con el estado de la nube.
**Qué se dice:** El código está en tres capas: las pantallas solo hablan con los hooks, y los hooks con los servicios que guardan y sincronizan. Cuando marco algo, se guarda en el teléfono con AsyncStorage, pero esperando 400 milisegundos para juntar varios toques en una sola escritura. Después se sube a Firestore en un solo documento por usuario, y las reglas hacen que cada persona pueda leer y escribir únicamente lo suyo.
▸ *Reparto:* B o C.

### 12 · Rendimiento · 6:40 a 7:10 (30 s)
**En pantalla:** diapositiva 12 y, si hay tiempo, Perfil → "Datos y medición" en el teléfono.
**Qué se dice:** Me puse como meta que la lógica de un toque tomara menos de un milisegundo. En el PC, simulando el motor del teléfono, la mediana es de 357 microsegundos. En mi teléfono medí 143 microsegundos de mediana y 178 de p95. Lo logré con búsqueda binaria y guardando resultados que solo se recalculan en la semana que toqué. Además, el APK pesa 49,7 megas y hay 99 pruebas automáticas, más 7 de las reglas.
▸ *Reparto:* B o C.

### 13 · Cambios tras la prueba en el teléfono · 7:10 a 7:40 (30 s)
**En pantalla:** diapositiva 13.
**Qué se dice:** Probarla en mi teléfono me cambió varias cosas. El círculo para marcar casi no se veía, así que le puse un borde claro. El botón Continuar se apagaba sin decir por qué; ahora pregunta qué hacer. La hora del recordatorio iba de media en media hora y no podía elegir la que quería. Y me di cuenta de que faltaba poder crear hábitos propios.
▸ *Reparto:* C.

### 14 · Una decisión y una limitación · 7:40 a 8:05 (25 s)
**En pantalla:** diapositiva 14.
**Qué se dice:** La decisión que más pensé fue guardar primero en el teléfono y unir las marcas con la nube: así funciona sin señal y nunca se pierde un día marcado. Pero tiene un costo que reconozco: si desmarco un día en un teléfono y el otro lo tenía marcado, al sincronizar vuelve a aparecer. Lo acepté porque perder un día cumplido duele bastante más.
▸ *Reparto:* C.

### 15 · Cierre · 8:05 a 8:30 (25 s)
**En pantalla:** diapositiva 15.
**Qué se dice:** Para una próxima versión me gustaría agregar tres cosas: un día libre que se compre con puntos, para que una semana mala no corte la racha; poder exportar mis datos, que también es un derecho de la ley; y leer los pasos del día desde Health Connect, la app de salud de Android, sin dejar nada corriendo en segundo plano. Eso es Racha Salud v2. El porqué de cada decisión y la evidencia están en el informe. Muchas gracias por ver.
▸ *Reparto:* todos, una frase cada uno (qué sigue, qué aprendieron).

## Tiempos

| # | Diapositiva | Tiempo | Acumulado |
|---|---|---|---|
| 1 | Portada | 0:30 | 0:30 |
| 2 | El problema | 0:30 | 1:00 |
| 3 | La propuesta | 0:30 | 1:30 |
| 4 | Demo 1: primer uso | 0:50 | 2:20 |
| 5 | Demo 2: Hoy | 0:45 | 3:05 |
| 6 | Demo 3: Calendario | 0:40 | 3:45 |
| 7 | Demo 4: ficha | 0:40 | 4:25 |
| 8 | Demo 5: propio, recordatorio, avance | 0:45 | 5:10 |
| 9 | Demo 6: Tienda | 0:30 | 5:40 |
| 10 | Estado derivado | 0:30 | 6:10 |
| 11 | Capas y datos | 0:30 | 6:40 |
| 12 | Rendimiento | 0:30 | 7:10 |
| 13 | Cambios tras la prueba | 0:30 | 7:40 |
| 14 | Decisión y limitación | 0:25 | 8:05 |
| 15 | Cierre | 0:25 | 8:30 |

Margen: si algo se alarga en la demo, queda 1:30 antes del máximo de 10. Si el video queda bajo 6 min, alargar las demos (bloques 4 a 9) mostrando más con calma, no leyendo más.

## Antes de subir
- [ ] Dura entre 5 y 10 min.
- [ ] Se oye bien la voz (sin música encima).
- [x] La diapositiva 12 ya no tiene el marcador de medición.
- [ ] Si hay más integrantes, todos hablan más o menos el mismo tiempo (pauta: participación equilibrada).
- [ ] YouTube no listado o Drive compartiendo solo el video; el enlace abre en incógnito.
- [ ] El enlace va en la portada del PDF.
