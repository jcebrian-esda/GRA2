#!/usr/bin/env python3
"""
Borra las imagenes que ya no referencia nadie.

    python3 tools/limpiar-render.py --ver      # solo listar
    python3 tools/limpiar-render.py --borrar

Hace falta porque el juego se sirve entero por web: una imagen que no
reproduce nada sigue ocupando sitio en el repositorio y confunde a quien mire
la carpeta buscando cual es la buena. Paso al cambiar los recorridos de tres
imagenes sueltas a un clip de video: quedaron 59 WebP de paso sin usar.

No adivina: lee puntos.json y el guion, y lo que no salga ahi sobra.
"""
import glob, json, os, sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent

def usadas():
    out = set()
    p = json.loads((RAIZ / "src/escenas/puntos.json").read_text(encoding="utf-8"))["salas"]
    for bloque in p.values():
        out.update(bloque.get("fondos", []))
        for puesto in bloque.get("puestos", []):
            for o in puesto.values():
                if o.get("cerca"): out.add(o["cerca"])
                out.update(o.get("pasos") or [])
                out.update(o.get("abre") or [])
    g = json.loads((RAIZ / "src/escenas/guion-es.json").read_text(encoding="utf-8"))["salas"]
    salas = g.values() if isinstance(g, dict) else g
    for s in salas:
        f = s.get("fondo")
        if f and f != "video":
            out.add(f)
            out.add(f.replace(".webp", "__transito.webp"))
    return out

def main():
    borrar = "--borrar" in sys.argv
    if not borrar and "--ver" not in sys.argv:
        print(__doc__); return
    os.chdir(RAIZ)
    u = usadas()
    sobran = sorted(set(glob.glob("assets/render/*.webp")) - u)
    peso = sum(os.path.getsize(f) for f in sobran)
    if not sobran:
        print("No sobra ninguna imagen."); return
    for f in sobran:
        print(("borrada  " if borrar else "sobra    ") + f)
        if borrar: os.remove(f)
    print(f"\n{len(sobran)} imagenes, {peso/1e6:.1f} MB"
          + ("" if borrar else "  (ejecuta con --borrar)"))

if __name__ == "__main__":
    main()
