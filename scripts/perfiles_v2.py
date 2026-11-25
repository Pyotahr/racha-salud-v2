"""Pruebas de pantallas de la v2 en el emulador, con el APK instalado (sin Expo Go ni Metro).

Reutiliza las auditorías de `perfiles_emulador.py` (v1): zonas de toque < 48 dp, controles sin nombre,
textos montados, textos aplastados, etiquetas de pestaña con símbolo y pantallas de error.

Uso (emulador encendido):
    python -I scripts/perfiles_v2.py --salida <carpeta> [--apk ruta.apk] [--preparar] [--solo 1,2,3] [--especiales]

--preparar  borra los datos de la app, recorre el onboarding (con capturas, en 320 dp y letra 2,0)
            y carga los 2 años de datos de prueba desde Perfil.
--solo      perfiles de `perfiles_emulador.PERFILES` (por defecto la tanda reducida de la v1:
            1-3 = 320 dp, 7-9 = 360 dp, 34-36 = 412 dp, 49 = tablet).
--especiales  TalkBack real en Hoy + lectura del árbol de accesibilidad de cada pestaña.
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import time
from pathlib import Path

_ruta = Path(__file__).with_name('perfiles_emulador.py')
_spec = importlib.util.spec_from_file_location('perfiles_emulador', _ruta)
base = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(base)  # type: ignore[union-attr]

PAQUETE = 'cl.utem.rachasalud'
base.PAQUETE = PAQUETE  # auditar() y lectura() filtran por este paquete
FICHA = 'coordinar-comidas-insulina'
REDUCIDA = [1, 2, 3, 7, 8, 9, 34, 35, 36, 49]
shell, volcar, esperar, tocar, tocar_pestana, textos = (
    base.shell, base.volcar, base.esperar, base.tocar, base.tocar_pestana, base.textos)


def abrir(ruta: str) -> None:
    if ruta:
        shell(f'am start -a android.intent.action.VIEW -d "rachasalud://{ruta}" {PAQUETE}')
    else:
        shell(f'am start -n {PAQUETE}/.MainActivity')


def geometria(equipo) -> tuple[int, int, int]:
    _, wdp, hdp, dpi = equipo
    return round(wdp * dpi / 160), round(hdp * dpi / 160), dpi


def aplicar(equipo, letra: float) -> tuple[int, int, int]:
    ancho, alto, dpi = geometria(equipo)
    shell(f'wm size {ancho}x{alto}')
    shell(f'wm density {dpi}')
    shell(f'settings put system font_scale {letra}')
    return ancho, alto, dpi


def buscar_y_tocar(texto: str, ancho: int, alto: int) -> bool:
    """El control puede quedar fuera de la vista con letra grande: se busca hacia abajo y luego hacia arriba."""
    raiz = volcar()
    if tocar(raiz, texto):
        return True
    for arriba in (False,) * 8 + (True,) * 8:
        base.deslizar(ancho, alto, arriba)
        if tocar(volcar(), texto):
            return True
    return False


def mantener(texto: str, ms: int = 2000) -> bool:
    raiz = volcar()
    for n in (raiz.iter('node') if raiz is not None else []):
        if n.get('content-desc') == texto or n.get('text') == texto:
            x1, y1, x2, y2 = base.caja(n)
            x, y = (x1 + x2) // 2, (y1 + y2) // 2
            shell(f'input swipe {x} {y} {x} {y} {ms}')
            return True
    return False


def preparar(salida: Path, equipo, letra: float) -> dict:
    """Onboarding completo con capturas (en el perfil más exigente) y datos de prueba."""
    carpeta = salida / 'onboarding'
    carpeta.mkdir(parents=True, exist_ok=True)
    geo = aplicar(equipo, letra)
    ancho, alto, _ = geo
    shell(f'pm clear {PAQUETE}')
    # Permiso de notificaciones: se deja sin pedir; la app lo pide en contexto (ficha).
    abrir('')
    res: dict = {'equipo': equipo[0], 'letra': letra, 'pantallas': {}, 'fallos': []}
    P = res['pantallas']
    raiz = esperar('Empezar', tiempo=90)
    P.update(base.pantalla(carpeta, 'onb0_bienvenida', raiz, geo, 2))
    pasos = [
        (['Empezar'], 'onb1_cuenta', 2),
        (['Seguir sin cuenta'], None, 0),
        (['Diabetes tipo 2'], None, 0),
        (['Acepto que se use para elegir mis recomendaciones'], 'onb2_sobre_ti', 4),
        (['Continuar'], 'onb3_meta', 2),
        (['Continuar'], 'onb4_plan', 4),
        (['Agregar a mi rutina'], 'onb5_compromiso', 2),
    ]
    for botones, clave, pags in pasos:
        time.sleep(1.0)
        for b in botones:
            if not buscar_y_tocar(b, ancho, alto):
                res['fallos'].append(f'no se encontró «{b}»')
        time.sleep(1.2)
        if clave:
            for _ in range(6):
                base.deslizar(ancho, alto, arriba=True)
            P.update(base.pantalla(carpeta, clave, volcar(), geo, pags))
    for _ in range(4):
        base.deslizar(ancho, alto)
    if not mantener('Mantén pulsado para empezar'):
        res['fallos'].append('no se encontró «Mantén pulsado para empezar»')
    raiz = esperar('Hoy', 'Tienda', tiempo=30)
    # Datos de prueba (2 años) desde Perfil, en tamaño normal para que el recorrido sea fiable.
    for cmd in ('wm size reset', 'wm density reset', 'settings put system font_scale 1.0'):
        shell(cmd)
    time.sleep(2)
    w, h = map(int, __import__('re').findall(r'\d+', shell('wm size'))[-2:])
    if not tocar_pestana(volcar(), 'Perfil'):
        res['fallos'].append('pestaña Perfil')
    time.sleep(2)
    if not buscar_y_tocar('Cargar 2 años de datos de prueba', w, h):
        res['fallos'].append('botón de datos de prueba')
    time.sleep(1)
    if not buscar_y_tocar('Sí, cargar datos de prueba', w, h):
        res['fallos'].append('confirmación de datos de prueba')
    time.sleep(2)
    res['marcas'] = [t for t in textos(volcar()) if t.isdigit()][-1:]
    return res


def perfil(i: int, equipo, letra: float, salida: Path) -> dict:
    carpeta = salida / f'{i:02d}'
    carpeta.mkdir(parents=True, exist_ok=True)
    geo = aplicar(equipo, letra)
    shell(f'am force-stop {PAQUETE}')
    time.sleep(1.5)
    inicio = time.time()
    abrir('')
    raiz = esperar('Hoy', 'Tienda', tiempo=60)
    res: dict = {'perfil': i, 'equipo': equipo[0], 'dp': list(equipo[1:3]), 'dpi': equipo[3], 'px': list(geo[:2]),
                 'letra': letra, 'apertura_s': round(time.time() - inicio, 1), 'pantallas': {}}
    P = res['pantallas']
    P.update(base.pantalla(carpeta, 'hoy', raiz, geo, 2))
    for pestana, clave, pags in (('Calendario', 'calendario', 2), ('Tienda', 'tienda', 3), ('Perfil', 'perfil', 5)):
        if not tocar_pestana(volcar(), pestana):
            res.setdefault('fallos_navegacion', []).append(pestana)
            continue
        time.sleep(2)
        P.update(base.pantalla(carpeta, clave, volcar(), geo, pags))
    abrir(f'ficha/{FICHA}')
    time.sleep(2.5)
    P.update(base.pantalla(carpeta, 'ficha', volcar(), geo, 4))
    abrir('explorar')
    time.sleep(2.5)
    P.update(base.pantalla(carpeta, 'explorar', volcar(), geo, 2))
    return res


def talkback(salida: Path) -> dict:
    carpeta = salida / '52'
    carpeta.mkdir(parents=True, exist_ok=True)
    geo = aplicar(base.PIXEL_7, 1.0)
    ancho, alto, dpi = geo
    shell(f'am force-stop {PAQUETE}')
    time.sleep(1.5)
    abrir('')
    raiz = esperar('Hoy', 'Tienda', tiempo=60)
    res: dict = {'perfil': 52, 'equipo': base.PIXEL_7[0], 'letra': 1.0, 'caso': 'TalkBack', 'lectura': {}, 'pantallas': {}}
    res['lectura']['hoy'] = base.lectura(raiz)
    res['pantallas']['hoy'] = base.auditar(raiz, ancho, alto, dpi)
    for pestana in ('Calendario', 'Tienda', 'Perfil'):
        tocar_pestana(volcar(), pestana)
        time.sleep(2)
        raiz = volcar()
        res['lectura'][pestana.lower()] = base.lectura(raiz)
        res['pantallas'][pestana.lower()] = base.auditar(raiz, ancho, alto, dpi)
    tocar_pestana(volcar(), 'Hoy')
    time.sleep(2)
    shell('pm revoke com.google.android.marvin.talkback android.permission.POST_NOTIFICATIONS')
    shell(f'settings put secure enabled_accessibility_services {base.TALKBACK}')
    shell('settings put secure accessibility_enabled 1')
    try:
        time.sleep(10)
        base.capturar(carpeta, 'tb00')
        for k in range(1, 13):
            shell(f'input swipe {int(ancho * 0.2)} {alto // 2} {int(ancho * 0.8)} {alto // 2} 120')
            time.sleep(1.8)
            base.capturar(carpeta, f'tb{k:02d}')
    finally:
        shell('settings put secure enabled_accessibility_services null')
        shell('settings put secure accessibility_enabled 0')
    return res


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--salida', required=True)
    ap.add_argument('--apk', default='')
    ap.add_argument('--preparar', action='store_true')
    ap.add_argument('--solo', default='')
    ap.add_argument('--especiales', action='store_true')
    a = ap.parse_args()
    salida = Path(a.salida)
    salida.mkdir(parents=True, exist_ok=True)
    if a.apk:
        print(base.adb('install', '-r', a.apk, timeout=300).strip(), flush=True)
    for ajuste in ('window_animation_scale', 'transition_animation_scale', 'animator_duration_scale'):
        shell(f'settings put global {ajuste} 0')
    try:
        if a.preparar:
            r = preparar(salida, base.PERFILES[2][0], 2.0)  # 320 dp con letra 2,0
            (salida / 'onboarding.json').write_text(json.dumps(r, ensure_ascii=False, indent=1), encoding='utf-8')
            print('onboarding listo', r['fallos'] or 'sin fallos', flush=True)
        solo = [int(x) for x in a.solo.split(',') if x] or REDUCIDA
        for i in solo:
            equipo, letra = base.PERFILES[i - 1]
            t = time.time()
            try:
                r = perfil(i, equipo, letra, salida)
            except Exception as e:  # noqa: BLE001
                r = {'perfil': i, 'equipo': equipo[0], 'letra': letra, 'excepcion': repr(e)}
            (salida / f'{i:02d}.json').write_text(json.dumps(r, ensure_ascii=False, indent=1), encoding='utf-8')
            print(f'{i:02d} {equipo[0]} x{letra} listo en {time.time() - t:.0f} s', flush=True)
        if a.especiales:
            try:
                r = talkback(salida)
            except Exception as e:  # noqa: BLE001
                r = {'perfil': 52, 'excepcion': repr(e)}
            (salida / '52.json').write_text(json.dumps(r, ensure_ascii=False, indent=1), encoding='utf-8')
            print('52 TalkBack listo', flush=True)
    finally:
        shell('wm size reset')
        shell('wm density reset')
        shell('settings put system font_scale 1.0')
        for ajuste in ('window_animation_scale', 'transition_animation_scale', 'animator_duration_scale'):
            shell(f'settings put global {ajuste} 1')


if __name__ == '__main__':
    main()
