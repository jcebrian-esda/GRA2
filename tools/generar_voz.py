#!/usr/bin/env python3
"""
Generador de audio del juego.

Se ejecuta en macOS, porque usa `say`. No funciona en Linux.

    python3 tools/generar_voz.py --muestras      # una frase en cada voz candidata
    python3 tools/generar_voz.py --todo          # todo el banco de items

Por que `say` y no un servicio en la nube: el documento de accesibilidad exige
que el estimulo auditivo sea identico para todos los participantes. Un solo
motor, generado una vez, servido como archivos. Nada de sintesis en el navegador,
que varia segun el sistema operativo de cada persona.

Que se locuta y que no (00-accesibilidad.md, 30 de noviembre):

  SI   Lo que dice la IA de a bordo: apertura, entrada a cada modulo, la
       presentacion de cada objeto, los contenidos opcionales, el cierre.
  SI   Las descripciones espaciales de los modulos, que son el otro sitio donde
       la voz ayuda a quien no ve el plano.
  NO   Los enunciados de los items ni sus opciones de respuesta. Nunca. Es lo
       unico que el estudio mide, y cambiar como se entrega cambia lo medido.
  NO   Las instrucciones de los instrumentos, por lo mismo: son texto del
       instrumento, no de la ficcion.

Hasta el 1 de diciembre este guion recorria el banco de items y locutaba cada
enunciado y cada opcion, o sea exactamente lo que la decision prohibe. Las 91
lineas que figuraban en la lista de tareas eran esas. Las de verdad son 47.

Tres perfiles de procesado:

  ia_fuerte   La IA de la nave en narrativa y encuadre. Suena sintetica.
  ia_suave    La IA en momentos de menos presencia: contenidos opcionales.
  limpia      Sin procesar, normalizada. Descripciones de modulo y las lineas
              que ya estan fuera de la ficcion.
"""
import argparse, json, subprocess, sys, unicodedata, re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
GUION = RAIZ / "src" / "escenas" / "guion-es.json"
SALIDA = RAIZ / "data" / "audio"
MANIFIESTO = SALIDA / "manifiesto.json"

VOZ_IA = "Reed"          # cambiar tras escuchar las muestras
VOZ_ACCESIBILIDAD = "Mónica"
VELOCIDAD = 175          # palabras por minuto

PERFILES = {
    "ia_fuerte": ("highpass=f=220,lowpass=f=5200,"
                  "chorus=0.6:0.9:50|60:0.4|0.32:0.25|0.4:2|1.3,"
                  "aphaser=type=t:speed=1.2:decay=0.35,"
                  "acompressor=threshold=-18dB:ratio=4,"
                  "aecho=0.8:0.85:28:0.22,volume=1.6"),
    "ia_suave":  ("highpass=f=180,lowpass=f=6800,"
                  "chorus=0.7:0.9:45:0.25:0.3:1.6,"
                  "acompressor=threshold=-16dB:ratio=3,volume=1.2"),
    "limpia":    ("highpass=f=85,acompressor=threshold=-18dB:ratio=2.5,"
                  "loudnorm=I=-18:TP=-2:LRA=9"),
}

CANDIDATAS_IA = ["Reed", "Rocko", "Eddy", "Flo", "Sandy", "Shelley"]
FRASE_MUESTRA = ("Detecto una anomalia en la camara de criogenizacion. "
                 "Identifiquese, tripulante.")


def slug(texto, limite=48):
    t = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode()
    t = re.sub(r"[^a-zA-Z0-9]+", "-", t).strip("-").lower()
    return t[:limite] or "linea"


def sintetizar(texto, voz, perfil, destino: Path, forzar=False):
    if destino.exists() and not forzar:
        return False
    destino.parent.mkdir(parents=True, exist_ok=True)
    crudo = destino.with_suffix(".aiff")
    subprocess.run(["say", "-v", voz, "-r", str(VELOCIDAD), "-o", str(crudo), texto],
                   check=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(crudo),
                    "-af", PERFILES[perfil], "-ar", "44100", "-b:a", "96k",
                    str(destino)], check=True)
    crudo.unlink()
    return True


def lineas_de_la_ia():
    """Todo lo que la IA dice, leido del guion. Devuelve (id, texto, perfil).

    El selector es el propio campo "voz" del guion: si una linea lo lleva, es
    que habla la IA. Asi no hay dos listas que mantener sincronizadas, que es
    como el generador acabo locutando items sin que nadie se diera cuenta.
    """
    g = json.loads(GUION.read_text(encoding="utf-8"))
    out, desconocidos = [], []

    def anda(nodo, ruta):
        if isinstance(nodo, dict):
            if "voz" in nodo and "texto" in nodo:
                # Lo que es del instrumento no lo locuta la voz de la IA. El
                # guion ya lo declara en "origen", asi que se mira el dato y no
                # el nombre del campo: filtrar por nombre dejaba fuera la linea
                # de la sala 4 en la que la IA avisa de que cambia la escala,
                # que si es suya.
                if nodo.get("origen") == "instrumento":
                    pass
                elif nodo["voz"] not in PERFILES:
                    desconocidos.append((ruta, nodo["voz"]))
                else:
                    out.append((slug(ruta.strip("/").replace("/", "-")), nodo["texto"], nodo["voz"]))
            for k, v in nodo.items():
                anda(v, f"{ruta}/{k}")
        elif isinstance(nodo, list):
            for n, v in enumerate(nodo):
                anda(v, f"{ruta}[{n}]")

    anda(g, "")

    # Las descripciones espaciales de cada modulo, que no llevan campo voz
    # porque no las dice la IA: las lee la voz limpia para quien no ve el plano.
    salas = g["salas"]
    for sala in (salas.values() if isinstance(salas, dict) else salas):
        larga = (sala.get("descripcion") or {}).get("larga")
        if larga:
            out.append((f"descripcion-modulo-{sala['numero']}", larga, "limpia"))

    if desconocidos:
        for ruta, voz in desconocidos:
            print(f"  ! perfil desconocido {voz!r} en {ruta}: esa linea no se locuta")
    return out


def firma(texto):
    """Para saber si el audio se quedo atras cuando cambio el texto."""
    import hashlib
    return hashlib.sha256(texto.encode("utf-8")).hexdigest()[:12]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--muestras", action="store_true")
    ap.add_argument("--todo", action="store_true")
    ap.add_argument("--forzar", action="store_true")
    args = ap.parse_args()

    if sys.platform != "darwin":
        sys.exit("Esto necesita macOS: usa el comando `say`.")

    if args.muestras:
        d = SALIDA / "_muestras"
        for voz in CANDIDATAS_IA:
            for perfil in ("ia_fuerte", "ia_suave"):
                sintetizar(FRASE_MUESTRA, voz, perfil,
                           d / f"{voz}_{perfil}.mp3", forzar=True)
        sintetizar(FRASE_MUESTRA, VOZ_ACCESIBILIDAD, "limpia",
                   d / f"{VOZ_ACCESIBILIDAD}_limpia.mp3", forzar=True)
        print(f"Muestras en {d}")
        print("Escuchalas, elige la voz de la IA y cambia VOZ_IA arriba.")
        return

    if not args.todo:
        ap.print_help(); return

    lineas = lineas_de_la_ia()
    manifiesto, nuevas = {}, 0
    for lid, texto, perfil in lineas:
        destino = SALIDA / perfil / f"{lid}.mp3"
        if sintetizar(texto, VOZ_ACCESIBILIDAD if perfil == "limpia" else VOZ_IA,
                      perfil, destino, forzar=args.forzar):
            nuevas += 1
        manifiesto[lid] = {"archivo": str(destino.relative_to(RAIZ)),
                           "perfil": perfil, "firma": firma(texto)}
    MANIFIESTO.parent.mkdir(parents=True, exist_ok=True)
    MANIFIESTO.write_text(json.dumps(manifiesto, ensure_ascii=False, indent=2) + "\n",
                          encoding="utf-8")
    print(f"{len(lineas)} lineas, {nuevas} generadas. Manifiesto en {MANIFIESTO}")
    return


if __name__ == "__main__":
    main()
