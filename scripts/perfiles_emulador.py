"""Recorre Racha Salud en 50 perfiles de pantalla y letra dentro de un emulador Android (Expo Go).

Uso (con Metro en marcha y el emulador encendido):
    python -I scripts/perfiles_emulador.py --salida <carpeta> [--preparar] [--desde N] [--solo N,M] [--especiales]

En F4 se usó la tanda reducida de 12 (decisión del usuario): perfiles 1-3 (320 dp), 7-9 (360 dp), 34-36 (412 dp),
49 (tablet) y `--especiales` (51: sistema en tema oscuro, 52: TalkBack).

Cada perfil cambia el tamaño (`wm size`), la densidad (`wm density`) y la escala de letra
(`settings put system font_scale`), reabre la app y visita Hoy, Calendario, Para ti, Mis hábitos,
una ficha y los 5 pasos del onboarding (sin terminarlo). En cada pantalla guarda una captura y revisa
el árbol de accesibilidad (`uiautomator dump`):
  - zonas de toque menores de 48 dp (Android) en controles visibles por completo;
  - controles sin nombre accesible (ni texto ni content-desc);
  - textos que se montan sobre otros;
  - pantallas de error de la app o de Expo Go.
No toca datos: la app debe tener el onboarding hecho y los datos de prueba cargados.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET
from pathlib import Path

ADB = os.path.join(os.environ.get('ANDROID_HOME', r'C:\Users\pedro\Android\Sdk'), 'platform-tools', 'adb.exe')
PAQUETE = 'host.exp.exponent'
URL = os.environ.get('RACHA_URL', 'exp://192.168.1.168:8081')
FICHA = 'coordinar-comidas-insulina'

# (nombre, ancho dp, alto dp, densidad dpi). El tamaño en píxeles se calcula para que el ancho en dp sea el real.
EQUIPOS = [
    ('Android Go 320dp', 320, 569, 240),
    ('Galaxy J2 / compacto 320dp', 320, 640, 240),
    ('Moto E 360x640', 360, 640, 280),
    ('Galaxy A14 360x800', 360, 800, 300),
    ('Galaxy S10e 360x760', 360, 760, 420),
    ('Huawei P30 360x780', 360, 780, 480),
    ('Galaxy Z Fold plegado 344dp', 344, 882, 420),
    ('Galaxy S23 Ultra 384x824', 384, 824, 450),
    ('Pixel 4a 393x851', 393, 851, 440),
    ('Redmi Note 12 393x873', 393, 873, 440),
    ('Pixel 2 XL 411x731', 411, 731, 560),
    ('Pixel 7 412x915', 412, 915, 420),
    ('Galaxy Z Flip 412x1004', 412, 1004, 420),
    ('Pixel 8 Pro 448x998', 448, 998, 480),
    ('Galaxy Tab A 600x960', 600, 960, 213),
    ('Galaxy Z Fold abierto 673x841', 673, 841, 420),
    ('Pixel Tablet 800x1280', 800, 1280, 320),
]
LETRAS = [1.0, 1.3, 2.0]
PERFILES = [(e, f) for e in EQUIPOS for f in LETRAS if not (e[0].startswith('Pixel Tablet') and f == 1.3)]
assert len(PERFILES) == 50


def adb(*args: str, binario: bool = False, timeout: int = 60):
    r = subprocess.run([ADB, *args], capture_output=True, timeout=timeout)
    return r.stdout if binario else r.stdout.decode('utf-8', 'replace')


def shell(cmd: str) -> str:
    return adb('shell', cmd)


def volcar() -> ET.Element | None:
    for _ in range(4):
        xml = adb('exec-out', 'uiautomator dump /dev/tty', timeout=40)
        fin = xml.find('</hierarchy>')
        if fin > 0:
            try:
                raiz = ET.fromstring(xml[xml.find('<?xml'):fin + len('</hierarchy>')])
            except ET.ParseError:
                raiz = None
            # El sistema del emulador se cansa con tantos cambios de tamaño ("System UI isn't responding"):
            # se descarta con "Wait" y se vuelve a leer. No es un fallo de la app.
            if raiz is not None and any("isn't responding" in t for t in textos(raiz)):
                tocar(raiz, 'Wait')
                time.sleep(2)
                continue
            if raiz is not None:
                return raiz
        time.sleep(1)
    return None


def caja(n: ET.Element) -> tuple[int, int, int, int]:
    x1, y1, x2, y2 = map(int, re.findall(r'-?\d+', n.get('bounds', '[0,0][0,0]')))
    return x1, y1, x2, y2


def textos(raiz: ET.Element | None) -> list[str]:
    if raiz is None:
        return []
    return [t for n in raiz.iter('node') for t in (n.get('text', ''), n.get('content-desc', '')) if t]


def esperar(*claves: str, tiempo: float = 40) -> ET.Element | None:
    fin = time.time() + tiempo
    raiz = None
    while time.time() < fin:
        raiz = volcar()
        tx = ' | '.join(textos(raiz))
        if all(c in tx for c in claves):
            time.sleep(0.8)
            return volcar()
        time.sleep(1.5)
    return raiz


def tocar(raiz: ET.Element | None, texto: str) -> bool:
    if raiz is None:
        return False
    for n in raiz.iter('node'):
        if n.get('text') == texto or n.get('content-desc') == texto:
            x1, y1, x2, y2 = caja(n)
            shell(f'input tap {(x1 + x2) // 2} {(y1 + y2) // 2}')
            return True
    return False


def tocar_pestana(raiz: ET.Element | None, nombre: str) -> bool:
    """Las pestañas se buscan por su etiqueta accesible (el texto puede salir cortado con letra grande)."""
    if raiz is None:
        return False
    for n in raiz.iter('node'):
        d = n.get('content-desc', '')
        if n.get('clickable') == 'true' and (d == nombre or d.endswith(', ' + nombre)):
            x1, y1, x2, y2 = caja(n)
            shell(f'input tap {(x1 + x2) // 2} {(y1 + y2) // 2}')
            return True
    return False


def abrir(ruta: str) -> None:
    shell(f'am start -a android.intent.action.VIEW -d "{URL}/--/{ruta}" {PAQUETE}')


def auditar(raiz: ET.Element | None, ancho: int, alto: int, dpi: int) -> dict:
    """Revisa un volcado. Devuelve los hallazgos de la pantalla visible."""
    if raiz is None:
        return {'error': 'sin volcado'}
    dp = 160 / dpi
    padres: dict[ET.Element, ET.Element] = {}
    for p in raiz.iter('node'):
        for h in p:
            padres[h] = p
    # Fuera: el botón flotante "Tools" de Expo Go, que no es de la app.
    nodos = [n for n in raiz.iter('node') if n.get('package') == PAQUETE
             and n.get('content-desc') != 'Tools' and n.get('text') != 'Tools']

    def desplazable(n: ET.Element) -> ET.Element | None:
        p = padres.get(n)
        while p is not None:
            if p.get('scrollable') == 'true':
                return p
            p = padres.get(p)
        return None

    def ancestro(a: ET.Element, b: ET.Element) -> bool:
        p = padres.get(b)
        while p is not None:
            if p is a:
                return True
            p = padres.get(p)
        return False

    def recortado(n: ET.Element) -> bool:
        x1, y1, x2, y2 = caja(n)
        d = desplazable(n)
        if d is not None:
            dx1, dy1, dx2, dy2 = caja(d)
            if y1 <= dy1 + 1 or y2 >= dy2 - 1 or x1 <= dx1 + 1 or x2 >= dx2 - 1:
                return True
        return y1 <= 0 or y2 >= alto or x1 <= 0 or x2 >= ancho

    pequenos, sin_nombre = [], []
    for n in nodos:
        if n.get('clickable') != 'true' and n.get('checkable') != 'true':
            continue
        x1, y1, x2, y2 = caja(n)
        if x2 <= x1 or y2 <= y1:
            continue
        nombre = n.get('content-desc') or n.get('text') or next(
            (d.get('text') or d.get('content-desc') for d in n.iter('node') if d.get('text') or d.get('content-desc')), '')
        if not nombre:
            sin_nombre.append(n.get('bounds'))
        # Solo controles enteros a la vista: si toca el borde de su contenedor desplazable, puede estar recortado.
        if recortado(n):
            continue
        w, h = (x2 - x1) * dp, (y2 - y1) * dp
        if min(w, h) < 48:
            pequenos.append({'nombre': nombre[:40], 'dp': [round(w), round(h)]})

    con_texto = [n for n in nodos if n.get('text')]
    # Texto apretado en una columna angosta (p. ej. un nombre que comparte fila con varios botones).
    estrechos = []
    for n in con_texto:
        x1, y1, x2, y2 = caja(n)
        if len(n.get('text', '')) >= 12 and 0 < (x2 - x1) * dp < 72 and (y2 - y1) > (x2 - x1) and not recortado(n):
            estrechos.append({'texto': n.get('text')[:30], 'ancho_dp': round((x2 - x1) * dp)})
    choques = []
    for i, a in enumerate(con_texto):
        ax1, ay1, ax2, ay2 = caja(a)
        for b in con_texto[i + 1:]:
            if ancestro(a, b) or ancestro(b, a):
                continue
            bx1, by1, bx2, by2 = caja(b)
            ix, iy = min(ax2, bx2) - max(ax1, bx1), min(ay2, by2) - max(ay1, by1)
            if ix <= 0 or iy <= 0:
                continue
            menor = min((ax2 - ax1) * (ay2 - ay1), (bx2 - bx1) * (by2 - by1)) or 1
            if ix * iy / menor > 0.2:
                choques.append([a.get('text')[:30], b.get('text')[:30]])

    todo = ' | '.join(textos(raiz))
    errores = [e for e in ('Something went wrong', 'There was a problem', 'Uncaught Error', 'No pudimos leer') if e in todo]
    # Etiquetas de pestaña que TalkBack leería con el símbolo del ícono delante ("▦, Calendario").
    etiquetas_raras = [d for n in nodos for d in [n.get('content-desc', '')] if re.match(r'^[^\w\s¿¡(«"]{1,2}, ', d)]
    return {'pequenos': pequenos, 'sin_nombre': sin_nombre, 'estrechos': estrechos, 'choques': choques,
            'etiquetas_raras': etiquetas_raras, 'errores': errores}


def capturar(carpeta: Path, nombre: str) -> None:
    (carpeta / f'{nombre}.png').write_bytes(adb('exec-out', 'screencap -p', binario=True))


def deslizar(ancho: int, alto: int, arriba: bool = False) -> None:
    # Lento y con espera: un toque durante la inercia solo frena la lista y no llega al botón.
    y1, y2 = (int(alto * 0.3), int(alto * 0.75)) if arriba else (int(alto * 0.75), int(alto * 0.3))
    shell(f'input swipe {ancho // 2} {y1} {ancho // 2} {y2} 800')
    time.sleep(1.6)


def pantalla(carpeta: Path, nombre: str, raiz, geo, paginas: int = 1) -> dict:
    ancho, alto, dpi = geo
    res = {}
    for p in range(paginas):
        if p:
            deslizar(ancho, alto)
            raiz = volcar()
        clave = nombre if p == 0 else f'{nombre}_p{p + 1}'
        capturar(carpeta, clave)
        res[clave] = auditar(raiz, ancho, alto, dpi)
    return res


def perfil(i: int, equipo, letra: float, salida: Path) -> dict:
    nombre, wdp, hdp, dpi = equipo
    ancho, alto = round(wdp * dpi / 160), round(hdp * dpi / 160)
    geo = (ancho, alto, dpi)
    carpeta = salida / f'{i:02d}'
    carpeta.mkdir(parents=True, exist_ok=True)
    shell(f'wm size {ancho}x{alto}')
    shell(f'wm density {dpi}')
    shell(f'settings put system font_scale {letra}')
    shell(f'am force-stop {PAQUETE}')
    time.sleep(1.5)
    inicio = time.time()
    abrir('')
    raiz = esperar('Mis hábitos', tiempo=60)
    res: dict = {'perfil': i, 'equipo': nombre, 'dp': [wdp, hdp], 'dpi': dpi, 'px': [ancho, alto],
                 'letra': letra, 'apertura_s': round(time.time() - inicio, 1), 'pantallas': {}}
    P = res['pantallas']
    P.update(pantalla(carpeta, 'hoy', raiz, geo, 2))
    for pestana, clave, pags in (('Calendario', 'calendario', 1), ('Para ti', 'para_ti', 3), ('Mis hábitos', 'habitos', 4)):
        if not tocar_pestana(volcar(), pestana):
            res.setdefault('fallos_navegacion', []).append(pestana)
            continue
        time.sleep(2)
        P.update(pantalla(carpeta, clave, volcar(), geo, pags))
    abrir(f'ficha/{FICHA}')
    time.sleep(2.5)
    P.update(pantalla(carpeta, 'ficha', volcar(), geo, 4))
    # Onboarding: se recorre hasta el último paso sin terminarlo (no cambia los datos).
    abrir('onboarding')
    raiz = esperar('Empezar', tiempo=20)
    P.update(pantalla(carpeta, 'onb1', raiz, geo))
    # La condición se marca antes de desplazar la lista (desplazada, a veces el toque no llegaba).
    pasos = [('Empezar', None, 0), ('Diabetes tipo 2', 'onb2', 2), ('Continuar', 'onb3', 2),
             ('Continuar', 'onb4', 2), ('Agregar a mi rutina', 'onb5', 1)]
    for texto, clave, pags in pasos:
        # El control puede quedar fuera de la vista con letra grande: se busca hacia abajo y luego hacia arriba.
        time.sleep(0.8)
        raiz = volcar()
        antes = textos(raiz)
        hecho = tocar(raiz, texto)
        for arriba in (False, True, True, True):
            if hecho:
                break
            deslizar(ancho, alto, arriba)
            raiz = volcar()
            hecho = tocar(raiz, texto)
        if not hecho:
            res.setdefault('fallos_navegacion', []).append(texto)
            break
        time.sleep(1.2)
        raiz = volcar()
        if clave and textos(raiz) == antes:
            res.setdefault('fallos_navegacion', []).append(f'sin avance tras «{texto}»')
        if clave:
            P.update(pantalla(carpeta, clave, raiz, geo, pags))
            raiz = volcar()
    return res


PIXEL_7 = next(e for e in EQUIPOS if e[0].startswith('Pixel 7'))
TALKBACK = 'com.google.android.marvin.talkback/com.google.android.marvin.talkback.TalkBackService'


def lectura(raiz: ET.Element | None) -> list[str]:
    """Lo que TalkBack anunciaría en cada elemento enfocable, en orden: etiqueta, rol y estado."""
    if raiz is None:
        return []
    salida = []
    for n in raiz.iter('node'):
        if n.get('package') != PAQUETE or n.get('content-desc') == 'Tools' or n.get('text') == 'Tools':
            continue
        if n.get('clickable') != 'true' and n.get('checkable') != 'true' and n.get('focusable') != 'true':
            continue
        nombre = n.get('content-desc') or n.get('text') or ' '.join(
            d.get('text') for d in n.iter('node') if d.get('text'))
        rol = n.get('class', '').split('.')[-1]
        estado = ' (marcado)' if n.get('checked') == 'true' else ' (sin marcar)' if n.get('checkable') == 'true' else ''
        salida.append(f'{nombre} [{rol}]{estado}')
    return salida


def especial_tema(salida: Path) -> dict:
    """Sistema en tema oscuro (el emulador está en claro): la app debe verse igual, siempre oscura."""
    shell('cmd uimode night yes')
    try:
        r = perfil(51, PIXEL_7, 1.0, salida)
    finally:
        shell('cmd uimode night no')
    r['caso'] = 'sistema en tema oscuro'
    return r


def especial_talkback(salida: Path) -> dict:
    """TalkBack real: recorre Hoy con el gesto "siguiente" y guarda una captura por foco; además anota
    lo que se anunciaría en cada pestaña (leído del árbol de accesibilidad con TalkBack apagado)."""
    nombre, wdp, hdp, dpi = PIXEL_7
    ancho, alto = round(wdp * dpi / 160), round(hdp * dpi / 160)
    carpeta = salida / '52'
    carpeta.mkdir(parents=True, exist_ok=True)
    for cmd in (f'wm size {ancho}x{alto}', f'wm density {dpi}', 'settings put system font_scale 1.0',
                f'am force-stop {PAQUETE}'):
        shell(cmd)
    time.sleep(1.5)
    abrir('')
    raiz = esperar('Mis hábitos', tiempo=60)
    res: dict = {'perfil': 52, 'equipo': nombre, 'dp': [wdp, hdp], 'dpi': dpi, 'px': [ancho, alto], 'letra': 1.0,
                 'apertura_s': 0, 'caso': 'TalkBack', 'pantallas': {}, 'lectura': {}}
    res['lectura']['hoy'] = lectura(raiz)
    res['pantallas']['hoy'] = auditar(raiz, ancho, alto, dpi)
    for pestana, clave in (('Calendario', 'calendario'), ('Para ti', 'para_ti'), ('Mis hábitos', 'habitos')):
        tocar_pestana(volcar(), pestana)
        time.sleep(2)
        raiz = volcar()
        res['lectura'][clave] = lectura(raiz)
        res['pantallas'][clave] = auditar(raiz, ancho, alto, dpi)
    tocar_pestana(volcar(), 'Hoy')
    time.sleep(2)
    # TalkBack pide permiso de notificaciones al primer arranque y ese diálogo tapa la app: se deja denegado.
    shell('pm revoke com.google.android.marvin.talkback android.permission.POST_NOTIFICATIONS')
    shell('pm set-permission-flags com.google.android.marvin.talkback android.permission.POST_NOTIFICATIONS user-set user-fixed')
    shell(f'settings put secure enabled_accessibility_services {TALKBACK}')
    shell('settings put secure accessibility_enabled 1')
    try:
        time.sleep(10)  # TalkBack tarda en arrancar; con 6 s aún no tomaba los gestos
        capturar(carpeta, 'tb00')
        for k in range(1, 13):
            # Gesto de TalkBack "siguiente elemento": deslizar un dedo hacia la derecha.
            shell(f'input swipe {int(ancho * 0.2)} {alto // 2} {int(ancho * 0.8)} {alto // 2} 120')
            time.sleep(1.8)
            capturar(carpeta, f'tb{k:02d}')
    finally:
        shell('settings put secure enabled_accessibility_services null')
        shell('settings put secure accessibility_enabled 0')
    return res


def preparar() -> None:
    """Deja Expo Go limpio (su caché guarda el paquete viejo), hace el onboarding y carga los datos de prueba."""
    for cmd in ('wm size reset', 'wm density reset', 'settings put system font_scale 1.0'):
        shell(cmd)
    adb('shell', f'pm clear {PAQUETE}')
    abrir('')
    # Primer arranque de Expo Go: cierra su menú de bienvenida hasta ver la app.
    fin = time.time() + 180
    while time.time() < fin:
        raiz = volcar()
        tx = textos(raiz)
        if 'Empezar' in tx:
            break
        for boton in ('Continue', 'Close'):
            if boton in tx:
                tocar(raiz, boton)
        time.sleep(2)
    for textos_paso in (('Empezar',), ('Diabetes tipo 2', 'Hipertensión'), ('Continuar',), ('Continuar',),
                        ('Agregar a mi rutina',), ('o toca aquí para continuar',)):
        raiz = esperar(textos_paso[0], tiempo=40)
        for t in textos_paso:
            tocar(raiz, t)
        time.sleep(1.5)
    tocar_pestana(esperar('Mis hábitos', tiempo=30), 'Mis hábitos')
    time.sleep(2)
    ancho, alto = map(int, re.findall(r'\d+', shell('wm size'))[-2:])
    for _ in range(8):
        raiz = volcar()
        if 'Cargar datos de prueba' in textos(raiz):
            break
        deslizar(ancho, alto)
    tocar(raiz, 'Cargar datos de prueba')
    time.sleep(1)
    tocar(volcar(), '¿Reemplazar todo?')
    time.sleep(2)
    for _ in range(4):
        deslizar(ancho, alto, arriba=True)
    if not any(t.startswith('Mis hábitos (5)') for t in textos(volcar())):
        raise RuntimeError('preparar: no quedaron los 5 hábitos de prueba')


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--salida', required=True)
    ap.add_argument('--desde', type=int, default=1)
    ap.add_argument('--solo', default='')
    ap.add_argument('--preparar', action='store_true')
    ap.add_argument('--especiales', action='store_true', help='tema oscuro del sistema y TalkBack')
    a = ap.parse_args()
    salida = Path(a.salida)
    salida.mkdir(parents=True, exist_ok=True)
    solo = {int(x) for x in a.solo.split(',') if x}
    if a.preparar:
        preparar()
    for ajuste in ('window_animation_scale', 'transition_animation_scale', 'animator_duration_scale'):
        shell(f'settings put global {ajuste} 0')
    try:
        if a.especiales:
            for fn, i in ((especial_tema, 51), (especial_talkback, 52)):
                try:
                    r = fn(salida)
                except Exception as e:  # noqa: BLE001
                    r = {'perfil': i, 'equipo': fn.__name__, 'letra': 1.0, 'excepcion': repr(e)}
                (salida / f'{i:02d}.json').write_text(json.dumps(r, ensure_ascii=False, indent=1), encoding='utf-8')
                print(f'{i:02d} {fn.__name__} listo', flush=True)
            return
        for i, (equipo, letra) in enumerate(PERFILES, 1):
            if i < a.desde or (solo and i not in solo):
                continue
            t = time.time()
            try:
                r = perfil(i, equipo, letra, salida)
            except Exception as e:  # noqa: BLE001 - se anota y se sigue con el siguiente perfil
                r = {'perfil': i, 'equipo': equipo[0], 'letra': letra, 'excepcion': repr(e)}
            (salida / f'{i:02d}.json').write_text(json.dumps(r, ensure_ascii=False, indent=1), encoding='utf-8')
            print(f'{i:02d} {equipo[0]} x{letra} listo en {time.time() - t:.0f} s', flush=True)
    finally:
        shell('wm size reset')
        shell('wm density reset')
        shell('settings put system font_scale 1.0')
        for ajuste in ('window_animation_scale', 'transition_animation_scale', 'animator_duration_scale'):
            shell(f'settings put global {ajuste} 1')


if __name__ == '__main__':
    sys.exit(main())
