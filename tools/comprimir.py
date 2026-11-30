#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Pasa los renders de Unity a WebP.

Unity escribe PNG porque es lo que sabe escribir. El juego sirve WebP porque el
conjunto en PNG pesaba 42,8 MB y eso se lo descarga entero quien juegue entero.
En WebP de calidad 92 son 2,4 MB, dieciocho veces menos, sin bandas en las zonas
oscuras (comprobado ampliando el brillo por cinco y comparando).

El peso no es cosmetica en este proyecto: quien juega con datos moviles no
abandona al azar, y el abandono sesga la muestra justo en la comparacion que el
estudio quiere hacer.

   python3 tools/comprimir.py           convierte lo que haga falta
   python3 tools/comprimir.py --todo    reconvierte todo
"""
import sys, os, glob
from PIL import Image

CALIDAD = 92
RAIZ = os.path.join(os.path.dirname(__file__), "..", "assets", "render")

def main():
    todo = "--todo" in sys.argv
    pngs = sorted(glob.glob(os.path.join(RAIZ, "*.png")))
    if not pngs:
        print("No hay PNG que convertir. ¿Has renderizado desde Unity?")
        return 1
    hechos = pesoP = pesoW = 0
    for f in pngs:
        destino = f[:-4] + ".webp"
        # Solo si el PNG es mas nuevo que el WebP, para no rehacer el trabajo.
        if not todo and os.path.exists(destino) and os.path.getmtime(destino) >= os.path.getmtime(f):
            pesoP += os.path.getsize(f); pesoW += os.path.getsize(destino)
            continue
        Image.open(f).convert("RGB").save(destino, "WEBP", quality=CALIDAD, method=6)
        hechos += 1
        pesoP += os.path.getsize(f); pesoW += os.path.getsize(destino)
    print(f"{hechos} convertidos de {len(pngs)}.")
    print(f"PNG {pesoP/1048576:.1f} MB  ->  WebP {pesoW/1048576:.1f} MB"
          f"  ({pesoP/pesoW:.0f} veces menos)")
    return 0

if __name__ == "__main__":
    sys.exit(main())
