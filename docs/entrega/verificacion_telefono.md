# Lista de verificación en el teléfono (F4)

> Se hace con el APK de la compilación `preview` (versión de producción, sin Metro). Marca cada casilla y guarda la captura con el nombre indicado en `docs/entrega/capturas/` (la carpeta no va al repositorio si pesa mucho; al informe pasan 4 o 5).

## 0 · Datos del equipo (van al informe)
- Marca y modelo: `____` · Android: `____` · Frecuencia de pantalla (Hz): `____` · RAM: `____`
- Tamaño del `.apk` (Explorador de archivos): `____ MB` · Tamaño instalado (Ajustes → Apps → Racha Salud → Almacenamiento): `____ MB`

## 1 · Instalación y primer uso
- [ ] Se instala sin errores (permitir "fuentes desconocidas" solo para este archivo). Captura: `01_instalada.png`
- [ ] Bienvenida con el aviso "No reemplaza la indicación de tu equipo de salud". Captura: `02_bienvenida.png`
- [ ] Paso "Tu cuenta": crear cuenta con correo y contraseña **(requiere reglas desplegadas)**. Probar también "Seguir sin cuenta".
- [ ] Paso "Sobre ti": consentimiento con finalidad y lugar de guardado; opción de no subir la condición. Captura: `03_consentimiento.png`
- [ ] Meta semanal, plan y mascota gratis, compromiso. Captura: `04_plan_mascota.png`

## 2 · Hoy
- [ ] Marcar y desmarcar un hábito: se ve el "+10", la racha y los puntos cambian al tiro. Captura: `05_hoy.png`
- [ ] Podómetro: aparece la tarjeta de permiso; tras aceptar, los pasos suben al caminar con Hoy abierta.
- [ ] Al ir a otra pestaña o bloquear el teléfono, los pasos dejan de contar (no corre en segundo plano).

## 3 · Calendario
- [ ] Grilla del mes con punto lleno o contorno; cambiar de mes con las flechas. Captura: `06_calendario.png`
- [ ] Tocar un día: lista ✓/✗/vacío de ese día (hoy sin marcar = vacío). Captura: `07_lista_dia.png`

## 4 · Ficha del hábito
- [ ] Los 4 apartados: cómo se logra, dato del estudio, precaución y nota de seguridad. Captura: `08_ficha.png`
- [ ] Tocar la fuente abre el navegador (no se descarga nada dentro de la app).
- [ ] Recordatorio: explicación antes del permiso, elegir hora, aceptar. Esperar la notificación a esa hora. Captura: `09_notificacion.png`

## 5 · Tienda
- [ ] Saldo de puntos, comprar un tema y usarlo (cambia el acento, el fondo sigue negro). Captura: `10_tienda.png`
- [ ] Activar otra mascota; tarjeta "Pronto saldrán más". Sin rankings.

## 6 · Perfil y nube
- [ ] Apodo, cuenta y respaldo, condición, meta. Captura: `11_perfil.png`
- [ ] Sincronizar: marcar en el teléfono, cerrar la app, abrir la cuenta en otro equipo o reinstalar y ver que las marcas vuelven **(requiere reglas desplegadas)**.
- [ ] "Datos y medición" muestra lectura al abrir, toques, mediana, p95 y subida. Captura: `12_medicion.png`
- [ ] Borrar cuenta y datos: se borra la nube, el teléfono y los recordatorios (hacerlo con una cuenta de prueba, **no** con la del profesor).

## 7 · Accesibilidad
- [ ] Letra 2,0 (Ajustes → Pantalla → Tamaño de fuente al máximo): Hoy, Calendario (flechas visibles), ficha y compromiso del onboarding se pueden desplazar y nada se corta. Captura: `13_letra_grande.png`
- [ ] TalkBack: las pestañas leen solo su nombre (sin "imagen"), cada fila dice el hábito y su estado, los botones dicen qué hacen. Captura: `14_talkback.png`
- [ ] Toques de 48 dp: marcar sin errores con el pulgar.

## 8 · Eficiencia (observación)
- [ ] 10 min de uso normal: calor al tacto `____`; batería (Ajustes → Batería → Racha Salud) `____ %`.
- [ ] Modo avión: la app abre y marca igual; al volver la red, sube sola.

## Si algo falla
Anotar en `docs/estado/F4_telefono.md` → "Fallos en el teléfono": pantalla, qué se hizo, qué pasó, captura.
