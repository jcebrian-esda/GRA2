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

Tres perfiles de procesado:

  ia_fuerte   La IA de la nave en narrativa y encuadre. Suena sintetica.
  ia_suave    La IA leyendo ITEMS. Procesado minimo: en el unico sitio donde se
              mide, manda la inteligibilidad y no el caracter.
  limpia      Voz de audiodescripcion. Sin procesar, normalizada.
"""
import argparse, json, subprocess, sys, unicodedata, re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
BANCO = RAIZ / "data" / "items" / "es-v1.json"
SALIDA = RAIZ / "data" / "audio"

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


def lineas_del_banco():
    """Devuelve (id, texto, perfil, carpeta) para todo lo que hay que locutar."""
    banco = json.loads(BANCO.read_text(encoding="utf-8"))
    out = []
    for eid, esc in banco["escalas"].items():
        partes = []
        for pt in esc["puntos"]:
            e = f'{pt["valor"]}, {pt["etiqueta"]}'
            if pt.get("aclaracion"):
                e += f', {pt["aclaracion"]}'
            partes.append(e)
        out.append((f"escala-{eid}", "Escala de respuesta. " + ". ".join(partes) + ".",
                    "ia_suave", "escalas"))
    for bloque in banco["bloques"]:
        bid = bloque["id"]
        if bloque.get("raiz"):
            out.append((f"{bid}-raiz", bloque["raiz"], "ia_suave", bid))
        for it in bloque["items"]:
            texto = it["enunciado"]
            out.append((it["id"], texto, "ia_suave", bid))
            for i, op in enumerate(it.get("opciones", []), 1):
                out.append((f'{it["id"]}-op{i}', op, "ia_suave", bid))
    return out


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

    if not BANCO.exists():
        sys.exit(f"No encuentro el banco de items en {BANCO}")

    lineas = lineas_del_banco()
    manifiesto, nuevos = {}, 0
    for lid, texto, perfil, carpeta in lineas:
        destino = SALIDA / "ia" / carpeta / f"{lid}_{slug(texto)}.mp3"
        if sintetizar(texto, VOZ_IA, perfil, destino, args.forzar):
            nuevos += 1
            print(f"  {lid}")
        manifiesto[lid] = {"archivo": str(destino.relative_to(RAIZ)),
                           "texto": texto, "perfil": perfil, "voz": VOZ_IA}

    (SALIDA / "manifiesto.json").write_text(
        json.dumps(manifiesto, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n{len(lineas)} lineas, {nuevos} generadas ahora.")
    print(f"Manifiesto: {SALIDA / 'manifiesto.json'}")


if __name__ == "__main__":
    main()
