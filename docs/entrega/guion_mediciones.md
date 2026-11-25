# Guion de mediciones (sección 10 del prompt)

> Teléfono físico, APK `preview` (producción), cargador desconectado, brillo fijo, sin otras apps abiertas. Mismo procedimiento antes y después de cada optimización. **Los valores en blanco los llena el usuario: no se inventan.**

## Preparación (una vez)
1. Ajustes → Acerca del teléfono → tocar 7 veces "Número de compilación" → Opciones de desarrollador → **Depuración USB**.
2. Conectar por USB, aceptar la huella en el teléfono y comprobar:

```powershell
adb devices
```

3. Si `adb` no se encuentra, usar la ruta completa: `C:\Users\pedro\Android\Sdk\platform-tools\adb.exe`.

## 1 · Arranque en frío (10 veces)
Cada vuelta cierra la app por completo y la abre. `TotalTime` es el arranque en frío en ms.

```powershell
1..10 | ForEach-Object { adb shell am force-stop cl.utem.rachasalud; Start-Sleep -Seconds 2; adb shell am start -W -n cl.utem.rachasalud/.MainActivity | Select-String "TotalTime" }
```

| Vuelta | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | Promedio | Peor |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ms | | | | | | | | | | | | |

Meta: < 2 s. Si `-n …/.MainActivity` falla, ver el nombre con `adb shell cmd package resolve-activity --brief cl.utem.rachasalud`.

## 2 · Lectura local al abrir (10 veces)
Tras cada arranque del paso 1, ir a Perfil → "Datos y medición" → **Lectura al abrir**. Meta: < 16,7 ms.

| Vuelta | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | Mediana |
|---|---|---|---|---|---|---|---|---|---|---|---|
| ms | | | | | | | | | | | |

## 3 · Toque (mediana y p95 de 50)
1. Sin cuenta: Perfil → "Cargar 2 años de datos de prueba" (unas 2.500 marcas). Con cuenta, medir con los datos reales.
2. En Hoy, marcar y desmarcar un hábito 50 veces (25 + 25).
3. Perfil → "Datos y medición": anotar **Mediana (50 toques)** y **p95**. Meta: < 1 ms.

Mediana: `____ ms` · p95: `____ ms` · Marcas guardadas: `____`

Recordar en el informe: esto es la lógica; lo que se ve en pantalla (16,7 ms a 60 Hz) se mide aparte (paso 5).

## 4 · Sincronización (10 veces)
Con cuenta y reglas desplegadas: marcar un hábito, pasar la app a segundo plano (botón de inicio) y volver. Repetir 10 veces. Perfil → **Subida a la nube (mediana de 10)**: `____ ms`. Anotar red: Wi-Fi / 4G.

## 5 · Fluidez (60 fps)
Opciones de desarrollador → **Perfil de renderización de HWUI → En pantalla como barras**. Desplazar Explorar y cambiar de mes 10 veces en Calendario. Observación: ¿las barras pasan la línea verde? `____`. Captura: `15_hwui.png`.

## 6 · RAM (inicio, 5 min y tras 50 toques)

```powershell
adb shell dumpsys meminfo cl.utem.rachasalud | Select-String "TOTAL PSS|TOTAL RSS"
```

| Momento | Al abrir | A los 5 min | Tras 50 toques |
|---|---|---|---|
| TOTAL PSS (KB) | | | |

Meta: estable (sin subir de forma sostenida).

## 7 · Tamaño
- `.apk`: **49,7 MB** medido en el PC (47,4 MiB, versión 1.0.1, compilación `a4368d32`); confirmar en el teléfono `____ MB` (Explorador de archivos o `(Get-Item .\racha-salud.apk).Length / 1MB` en el PC).
- Instalado: `____ MB` (Ajustes → Apps → Racha Salud → Almacenamiento).
- Meta: < 100 MB (interna < 60 MB). Solo hay una compilación (las opciones de reducción ya venían activas), así que no hay "antes": se reporta como limitación o se compila una vez sin ellas si queda tiempo.

## 8 · Batería y calor (10 min)
Uso normal 10 min con Hoy abierta (podómetro activo). Ajustes → Batería → uso por app: `____ %`. Calor al tacto: frío / tibio / caliente.

## Equipo
Marca, modelo, Android, Hz: `____`
