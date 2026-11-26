"""Genera docs/entrega/informe_U3.pdf desde informe_U3.html (Racha Salud v2).

Uso (desde la raíz del repositorio):  python docs/entrega/generar_pdf.py  [--entrega: PDF con el RUT, fuera de git]
Requiere Google Chrome o Microsoft Edge (modo sin interfaz) y Poppler (pdftotext, pdfunite).

Cómo funciona (la pauta pide numerar las páginas desde la introducción):
1. Parte el HTML en dos: lo previo (portada e índice, sin número) y el cuerpo (con número desde 1).
2. Imprime el cuerpo, busca en qué página empieza cada título del índice y escribe esos números.
3. Imprime lo previo y une los dos PDF con pdfunite.
4. Avisa si el desarrollo pasa de 5 páginas.

- Escapa el código de los bloques <pre data-archivo="..."> y les agrega su pie.
- Inserta las referencias APA desde docs/investigacion/bibliografia.md:
  <!-- BIBLIOGRAFIA --> pone solo las citadas (lista CITADAS); <!-- FUENTES_CATALOGO --> pone las 50 del catálogo.
"""
import html
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parents[1]
FUENTE = AQUI / "informe_U3.html"
SALIDA = AQUI / "informe_U3.pdf"
# Versión para el correo: con el RUT, que no va al repositorio público. `--entrega` lo lee de rut.local (fuera de git).
ENTREGA = "--entrega" in sys.argv
RUT_LOCAL = AQUI / "rut.local"
if ENTREGA:
    SALIDA = AQUI / "informe_U3_entrega.pdf"
BIBLIO = RAIZ / "docs" / "investigacion" / "bibliografia.md"
MAX_DESARROLLO = 5

# Grafías confirmadas en los PDF (docs/estado/VERIFICAR.md).
CORRECCIONES = {"Marban-Castro": "Marbán-Castro"}

# Inicio de cada referencia citada en el texto del informe (apellido del primer autor y año).
CITADAS = [
    "alphaXiv. (2026)", "Borges, P.", "Fang, J.", "Gaviria Lopez, J.", "Ghergan, A.", "Google. (2026)",
    "Iurchenko, A.", "Khamesian, S.", "Vazquez Galvez, A.", "World Health Organization. (2020)", "Yfantidou, S.",
]

NAVEGADORES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    "google-chrome", "chromium", "msedge",
]
POPPLER = Path(os.environ.get("LOCALAPPDATA", "")) / "Microsoft/WinGet/Packages"


def herramienta(nombre: str) -> str:
    ruta = shutil.which(nombre)
    if ruta:
        return ruta
    for p in POPPLER.glob(f"*Poppler*/*/Library/bin/{nombre}.exe"):
        return str(p)
    sys.exit(f"No se encontró {nombre} (Poppler)")


def navegador() -> str:
    for n in NAVEGADORES:
        ruta = n if os.path.isabs(n) else shutil.which(n)
        if ruta and os.path.exists(ruta):
            return ruta
    sys.exit("No se encontró Chrome ni Edge")


def bloques_codigo(texto: str) -> str:
    def reemplazar(m: re.Match) -> str:
        pie, codigo = m.group(1), m.group(2).strip("\n")
        return (f'<figure class="codigo"><figcaption>{pie}</figcaption>'
                f'<pre>{html.escape(codigo, quote=False)}</pre></figure>')
    return re.sub(r'^<pre data-archivo="([^"]*)">\n?(.*?)^</pre>', reemplazar, texto, flags=re.S | re.M)


def referencias() -> list[str]:
    refs = []
    for linea in BIBLIO.read_text(encoding="utf-8").splitlines():
        if not linea.startswith("- "):
            continue
        r = linea[2:].strip()
        r = re.sub(r"\s*\(ISBN[^)]*\)", "", r)  # notas locales de bibliografia.md, no van al APA
        for mal, bien in CORRECCIONES.items():
            r = r.replace(mal, bien)
        refs.append(r)
    return sorted(refs, key=str.casefold)


def a_html(r: str) -> str:
    r = html.escape(r, quote=False)
    r = re.sub(r"\*([^*]+)\*", r"<i>\1</i>", r)
    return re.sub(r"(https?://[^\s<]+)", r'<a href="\1">\1</a>', r)


def bibliografia(refs: list[str]) -> str:
    elegidas = [r for r in refs if any(r.startswith(c.replace("Marban", "Marbán")) for c in CITADAS)]
    faltan = [c for c in CITADAS if not any(r.startswith(c) for r in refs)]
    if faltan:
        sys.exit(f"Citas sin referencia en bibliografia.md: {faltan}")
    return "\n".join(f"<p>{a_html(r)}</p>" for r in elegidas)


def imprimir(doc: str, pdf: Path, tmp: Path, nombre: str) -> None:
    armado = tmp / f"{nombre}.html"
    armado.write_text(doc, encoding="utf-8")
    subprocess.run([
        navegador(), "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
        f"--user-data-dir={tmp / ('perfil-' + nombre)}", "--no-pdf-header-footer",
        f"--print-to-pdf={pdf}", armado.as_uri(),
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)


def paginas(pdf: Path) -> list[str]:
    texto = subprocess.run([herramienta("pdftotext"), "-layout", "-enc", "UTF-8", str(pdf), "-"],
                           check=True, capture_output=True, text=True, encoding="utf-8").stdout
    return texto.split("\f")


def pagina_de(titulo: str, pags: list[str]) -> int:
    patron = re.compile(r"^\s*" + re.escape(titulo) + r"\s*$", re.M)
    for i, p in enumerate(pags, 1):
        if patron.search(p):
            return i
    sys.exit(f"No se encontró el título «{titulo}» en el PDF")


def main() -> None:
    texto = bloques_codigo(FUENTE.read_text(encoding="utf-8"))
    refs = referencias()
    texto = texto.replace("<!-- BIBLIOGRAFIA -->", bibliografia(refs))
    texto = texto.replace("<!-- FUENTES_CATALOGO -->", "\n".join(f"<p>{a_html(r)}</p>" for r in refs))
    texto = texto.replace("<head>", f'<head>\n<base href="{AQUI.as_uri()}/">', 1)
    if ENTREGA:
        if not RUT_LOCAL.exists():
            sys.exit("Falta docs/entrega/rut.local con el RUT (no se sube a git)")
        rut = RUT_LOCAL.read_text(encoding="utf-8").strip()
        texto = re.sub(r'<span class="rut">[^<]*</span>', html.escape(rut), texto)
    cabeza, resto = texto.split("<body>", 1)
    previo, cuerpo = resto.split("<!-- CUERPO -->", 1)
    cuerpo = cuerpo.replace("</body>", "").replace("</html>", "")

    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
        tmp = Path(t)
        pdf_cuerpo, pdf_previo = tmp / "cuerpo.pdf", tmp / "previo.pdf"
        imprimir(f'{cabeza}<body class="cuerpo">{cuerpo}</body></html>', pdf_cuerpo, tmp, "cuerpo")
        pags = paginas(pdf_cuerpo)

        numeros = {}
        def numerar(m: re.Match) -> str:
            titulo = html.unescape(re.sub(r"<[^>]+>", "", m.group(2))).strip()
            n = pagina_de(titulo, pags)
            numeros[titulo] = n
            return f'<li class="{m.group(1)}"><span>{m.group(2)}</span><span class="pag">{n}</span></li>'
        previo = re.sub(r'<li class="(n\d)" data-indice>(.*?)</li>', numerar, previo)
        imprimir(f"{cabeza}<body>{previo}</body></html>", pdf_previo, tmp, "previo")
        subprocess.run([herramienta("pdfunite"), str(pdf_previo), str(pdf_cuerpo), str(SALIDA)], check=True)

    inicio = next(n for t, n in numeros.items() if t.startswith("2."))
    fin = next(n for t, n in numeros.items() if t.startswith("3."))
    # El desarrollo termina en la página anterior a la conclusión, o en la misma si comparten página.
    largo = fin - inicio + (0 if pags[fin - 1].lstrip().startswith("3.") else 1)
    print(f"PDF generado: {SALIDA}")
    print(f"Cuerpo: {len(pags) - (1 if not pags[-1].strip() else 0)} páginas numeradas; "
          f"desarrollo: páginas {inicio} a {fin} ({largo} de máximo {MAX_DESARROLLO})")
    if largo > MAX_DESARROLLO:
        sys.exit("El desarrollo pasa de 5 páginas: mover detalle a los anexos")


if __name__ == "__main__":
    main()
