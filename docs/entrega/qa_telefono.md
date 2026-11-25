# QA de usuario en el teléfono (25-11-2026)

Equipo: **Redmi Note 12S, Android 15**, pantalla 1080 × 2400 (440 dpi), letra del sistema 1,0. App **1.0.1** (versionCode 1).
Método: control desde el PC por `adb` (capturas, toques y desplazamientos) con la app abierta. Capturas en `capturas_qa/`.
Al terminar se dejó todo como estaba (letra normal, perfil sin condición, sin "Sumar pasos", sin el recordatorio de prueba).

## Mediciones propias (teléfono físico)
| Qué | Resultado | Meta |
|---|---|---|
| Lógica de un toque (Perfil → Datos y medición, 8 toques) | mediana **147 µs**, p95 **326 µs** | < 1 ms ✅ |
| Lectura de datos al abrir | **30,1 ms** | — |
| Subida a la nube (mediana de 14) | **205,6 ms** | — |
| Arranque en frío (`am start -W`, 10 veces) | mediana **849 ms** (791 a 907) | — |
| Arranque en caliente | 100 ms | — |
| Memoria (`dumpsys meminfo`, PSS total) | **149 MB** | estable |
| Tamaño del APK | 49,7 MB | < 100 MB ✅ |

## Lo que funciona
- Hoy: racha, puntos (60 = 6 × 10), barra de progreso y "+10 puntos" al marcar. Marcar y desmarcar al instante.
- Calendario: el día 24 muestra "aún no estaba en tu rutina"; hoy con 6 de 6.
- Reloj nativo: se eligió 21:35 exacto, se activó y quedó la alarma programada (`dumpsys alarm`). Quitar el recordatorio la cancela.
- Hábito propio: nombre vacío y nombre repetido ("leer 10 MINUTOS") se rechazan con mensaje; se crea, aparece en Hoy, se marca, persiste al cerrar la app y se quita.
- Permiso de pasos: al agregar "Sumar pasos" aparece la tarjeta y luego el diálogo de Android; en Hoy, "0 pasos desde que abriste Hoy".
- Sincronización: "Sincronizar ahora" → "Respaldo al día" (las reglas de Firestore están desplegadas).
- Letra "Muy grande": Hoy, Calendario, Tienda y Perfil se ajustan sin cortes (salvo la barra de pestañas).

## Hallazgos
| # | Gravedad | Dónde | Qué pasa | Captura |
|---|---|---|---|---|
| 1 | Alta | Ficha "Sumar pasos" y "Caminar 5.000" | La descripción dice "La app no cuenta pasos (no usa sensores…)" justo encima de la tarjeta "Permitir contar pasos". Texto de la v1 (`catalogo.ts` líneas 267 y 660, y el comentario de la línea 14). | 21b |
| 2 | Alta | Barra de pestañas con letra Grande o Muy grande | Las etiquetas crecen con la escala de la app: "Calendario" se corta en "Calenda" y el texto se sale por abajo. | 26_hoy_mg, 26_cal_mg |
| 3 | Media | Fichas y pantallas con desplazamiento | El contenido pasa por debajo de la barra de estado y se mezcla con la hora y los íconos (no hay fondo bajo la barra). | 08c |
| 4 | Media | Explorar | Con el perfil "sin condición" solo hay 3 hábitos: no se puede ver el catálogo completo (29) sin declarar una condición. Además, los hábitos de diabetes que ya están en la rutina no aparecen. | — |
| 5 | Media | Perfil → condición | El perfil tenía el consentimiento aceptado pero ninguna condición, aunque la rutina tiene hábitos de diabetes tipo 1 y 2. Revisar si alguna vía (retirar y volver a dar el consentimiento, o la unión con la nube) borra las condiciones. | 27e |
| 6 | Media | Perfil → condición | Al marcar o desmarcar una condición, la lista salta unos 55 px; el segundo toque cae en otra opción (se marcó "Sobrepeso" en vez de "EPOC"). | 19b, 27d |
| 7 | Media | Nuevo hábito | Con el teclado abierto no se ve "Guardar hábito" (la tecla "listo" sí guarda). | 13a |
| 8 | Baja | Calendario, días antes de agregar el hábito | El círculo se ve igual que uno marcable (borde claro), pero no responde. Debería verse apagado. | 04_cal24 |
| 9 | Baja | Recordatorios | La alarma tiene una ventana de 1 hora (`window=+1h`): puede llegar hasta 60 min tarde. El README dice "unos minutos". | — |
| 10 | Baja | Meta semanal | Perfil dice 4 días, pero cada hábito muestra "1 de 5 esta semana" (la meta de su estudio). No se explica la diferencia. | 06b |
| 11 | Baja | Hoy, mascota | "Confianza 0 de 5" tras un día cumplido es correcto (el nivel 1 pide 3 días), pero no dice cuánto falta. | 01_hoy |
| 12 | Baja | Hoy | "+10 puntos" queda fijo bajo el hábito y la fila crece una línea (el resto de la lista se corre). | 14c |
| 13 | Baja | Reloj nativo | El título "Hora del recordatorio" no aparece (solo existe en el diseño Material 3). | 09b |

Sin confirmar: en dos momentos la pantalla se desplazó entre una acción y la siguiente. Puede haber sido un toque en el teléfono durante la prueba.
