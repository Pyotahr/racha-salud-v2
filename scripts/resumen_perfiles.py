"""Resume la salida de perfiles_emulador.py en una tabla Markdown.

Uso: python -I scripts/resumen_perfiles.py <carpeta de salida> > resumen.md

Las celdas del calendario se aceptan desde 44 dp (decisión de F3d: 7 columnas en 320 dp);
cualquier otro control bajo 48 dp cuenta como hallazgo.
"""
from __future__ import annotations

import json
import sys
from collections import defaultdict
from pathlib import Path


def main() -> None:
    carpeta = Path(sys.argv[1])
    filas, unicos = [], defaultdict(set)
    for f in sorted(carpeta.glob('[0-9][0-9].json')):
        r = json.loads(f.read_text(encoding='utf-8'))
        i = r['perfil']
        if 'excepcion' in r:
            filas.append(f"| {i} | {r['equipo']} | | {r['letra']} | | excepción: {r['excepcion'][:60]} |")
            unicos['excepción del script'].add(i)
            continue
        cuenta = defaultdict(int)
        for pantalla, a in r['pantallas'].items():
            base = pantalla.split('_p')[0]
            celdas = [min(p['dp']) for p in a.get('pequenos', []) if p['nombre'].startswith('Día')]
            if celdas and min(celdas) < 44:
                cuenta['celdas < 44'] += 1
                unicos[f'celdas del calendario bajo 44 dp (mín. {min(celdas)} dp)'].add(i)
            for p in a.get('pequenos', []):
                if p['nombre'].startswith('Día'):
                    continue
                cuenta['toque'] += 1
                unicos[f"toque < 48 dp: «{p['nombre']}» en {base}"].add(i)
            for _ in a.get('sin_nombre', []):
                cuenta['sin nombre'] += 1
                unicos[f'control sin nombre en {base}'].add(i)
            for e in a.get('estrechos', []):
                cuenta['estrecho'] += 1
                unicos[f"texto apretado: «{e['texto']}» en {base}"].add(i)
            for a1, b1 in a.get('choques', []):
                cuenta['choque'] += 1
                unicos[f'textos montados: «{a1}» / «{b1}» en {base}'].add(i)
            for e in a.get('etiquetas_raras', []):
                cuenta['etiqueta'] += 1
                unicos[f'etiqueta con símbolo: «{e}»'].add(i)
            for e in a.get('errores', []):
                cuenta['error'] += 1
                unicos[f'pantalla de error «{e}» en {base}'].add(i)
        for t in r.get('fallos_navegacion', []):
            cuenta['navegación'] += 1
            unicos[f'no se encontró «{t}» para avanzar'].add(i)
        detalle = ', '.join(f'{k} {v}' for k, v in sorted(cuenta.items())) or 'sin hallazgos'
        filas.append(f"| {i} | {r['equipo']} | {r['dp'][0]}×{r['dp'][1]} @{r['dpi']} | {r['letra']} | "
                     f"{r['apertura_s']} | {detalle} |")
    print('| # | Equipo | dp y densidad | Letra | Apertura (s) | Hallazgos |')
    print('|---|---|---|---|---|---|')
    print('\n'.join(filas))
    print('\n## Hallazgos distintos\n')
    if not unicos:
        print('Ninguno.')
    for texto, perfiles in sorted(unicos.items(), key=lambda kv: -len(kv[1])):
        print(f"- {texto} — {len(perfiles)} perfiles ({', '.join(map(str, sorted(perfiles)))})")


if __name__ == '__main__':
    main()
