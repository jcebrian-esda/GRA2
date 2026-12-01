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

Que se locuta y que no (00-accesibilidad.md):

  SI   Lo que dice la IA de a bordo, y solo eso: apertura, entrada a cada
       modulo, presentacion de cada objeto, contenidos opcionales, sus avisos.
  NO   Los enunciados de los items ni sus opciones de respuesta. Nunca. Es lo
       unico que el estudio mide, y cambiar como se entrega cambia lo medido.
  NO   Las instrucciones de los instrumentos, por lo mismo: son texto del
       instrumento, no de la ficcion.
  NO   Las descripciones de modulo. Quien no ve el plano pulsa el boton, sale
       el texto, y lo lee su propio lector de pantalla. Grabarlas seria darle
       una version peor de lo que ya tiene: mas lenta, sin poder releer, y
       chocando con su lector si lo lleva encendido.
  NO   Las lineas de fuera de ficcion del cierre, que no las dice la IA sino
       el estudio.

Hasta el 1 de diciembre este guion recorria el banco de items y locutaba cada
enunciado y cada opcion, o sea exactamente lo que la decision prohibe. Las 91
lineas que figuraban en la lista de tareas eran esas. Las de verdad son 47.

Tres perfiles de procesado:

  ia_fuerte   La IA de la nave en narrativa y encuadre. Suena sintetica.
  ia_suave    La IA en momentos de menos presencia: contenidos opcionales.

Los dos acaban normalizados al mismo volumen, para que no haya que tocar el
control segun que linea suene.
"""
import argparse, json, subprocess, sys, unicodedata, re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
GUION = RAIZ / "src" / "escenas" / "guion-es.json"
SALIDA = RAIZ / "data" / "audio"
MANIFIESTO = SALIDA / "manifiesto.json"

# Sin elegir todavia. --muestras la pone a sonar; se escribe aqui el nombre
# exacto tal como lo imprime `say -v '?'`, con sus parentesis si los lleva.
#
# Una sola voz, y para una sola cosa: los dialogos de la IA de la nave. Las
# descripciones de modulo NO se locutan. Quien no ve el plano pulsa el boton,
# sale el texto y lo lee su propio lector de pantalla, a su velocidad, con su
# voz, pudiendo releerlo y sin solaparse con nada. Grabarlas seria darle una
# version peor de lo que ya tiene.
# Elegida el 1 de diciembre de 2026 por Jorge, despues de probar Grandpa y
# cambiarla al oirla: Grandpa acentua mal las palabras con tilde, y con 28
# lineas eso no suena a personaje sintetico, suena a sintetizador malo. Monica
# es la voz clasica de español de España, hecha para leer texto.
#
# El nombre va exactamente como lo imprime `say -v '?'`, parentesis incluidos.
VOZ_IA = "Mónica (Español (España))"
VELOCIDAD = 175          # palabras por minuto

# Los tres perfiles terminan igual, normalizados al mismo volumen.
#
# Antes no: "limpia" se normalizaba y los dos de la IA llevaban una ganancia
# fija (volume=1.6 y 1.2). Medido sobre las muestras, eso dejaba la voz de la
# IA entre 14 y 20 dB por debajo de la de las descripciones, y la diferencia
# cambiaba ademas segun la voz: con Grandpa el perfil ia_fuerte salia 6 dB mas
# bajo que con Monica. Dos consecuencias malas: quien encienda narracion y
# descripcion oye dos volumenes distintos y tiene que ir tocando el control,
# y al elegir voz se juzgaria mas alta como mejor, que es un sesgo del
# procesado y no de la voz.
NORMALIZA = "loudnorm=I=-18:TP=-2:LRA=9"

# Cuánto se procesa la voz de la IA. De menos a más:
#
#   nada    La voz tal cual, solo nivelada. Suena a quien se eligió.
#   leve    Un apagado de agudos y compresión. Se nota "de altavoz" sin
#           dejar de ser la misma voz.
#   medio   Lo anterior más un coro ligero, que es lo que da el aire sintético
#           sin deformar. Sin eco ni phaser.
#   fuerte  Lo que había el 1 de diciembre: coro ancho, phaser, eco y banda
#           estrecha. Es el que sonaba "muy diferente a lo que hay ahora".
MODULACIONES = {
    "nada":   NORMALIZA,
    "leve":   "highpass=f=140,lowpass=f=7000,acompressor=threshold=-18dB:ratio=3," + NORMALIZA,
    "medio":  ("highpass=f=170,lowpass=f=6200,"
               "chorus=0.7:0.9:40:0.22:0.25:1.4,"
               "acompressor=threshold=-18dB:ratio=3.5," + NORMALIZA),
    "fuerte": ("highpass=f=220,lowpass=f=5200,"
               "chorus=0.6:0.9:50|60:0.4|0.32:0.25|0.4:2|1.3,"
               "aphaser=type=t:speed=1.2:decay=0.35,"
               "acompressor=threshold=-18dB:ratio=4,"
               "aecho=0.8:0.85:28:0.22," + NORMALIZA),
}

# Elegido tras comparar. Cambiar aquí y volver a generar con --todo --forzar.
# Fuerte, elegido con Monica delante. Con Grandpa sonaba a exceso, pero lo que
# sobraba era la suma: procesado pesado sobre una voz que ya acentuaba raro.
# Con una voz clara debajo, el coro y el eco dan caracter sin deformar.
MODULACION = "fuerte"
NIVELES_IA = MODULACIONES[MODULACION]

PERFILES = {
    # El carácter sintético lo ponía tanto procesado que la voz dejaba de
    # parecer la que se eligió. Jorge lo dijo al oírlo: "muy diferente a lo que
    # hay ahora, modulada en exceso". Lo que más deformaba era el eco y el
    # phaser; la banda estrecha (220-5200) hacía además que sonase a radio.
    #
    # Hay tres niveles para comparar con --perfiles. El que se usa es MODULACION.
    "ia_fuerte": NIVELES_IA,
    "ia_suave":  ("highpass=f=180,lowpass=f=6800,"
                  "acompressor=threshold=-16dB:ratio=3,"
                  + NORMALIZA),
}

# Lo que lleva estas voces en el guion y no se locuta. No se ignora en
# silencio: el generador las nombra al terminar, para que no desaparezcan sin
# que nadie se entere, que es como esto acabo locutando items.
NO_LOCUTADAS = {"limpia"}

# La frase de muestra lleva tildes a proposito: sin ellas una voz en espanol
# acentua mal y se juzgaria la voz por un error del texto.
FRASE_MUESTRA = ("Detecto una anomalía en la cámara de criogenización. "
                 "Identifíquese, tripulante.")


def voces_en_espanol():
    """Las voces en espanol instaladas en este Mac, preguntandoselo a el.

    Antes habia aqui una lista fija de nombres ingleses (Reed, Rocko, Eddy...)
    que leyendo espanol suenan mal, y ademas no tiene por que estar instalada
    la misma lista en dos ordenadores. Mejor preguntar.

    `say -v '?'` imprime una linea por voz: nombre, codigo de idioma y un
    ejemplo tras una almohadilla. El nombre puede llevar espacios y parentesis,
    asi que se corta por la almohadilla y el idioma es la ultima palabra de lo
    que queda.
    """
    salida = subprocess.run(["say", "-v", "?"], capture_output=True, text=True).stdout
    voces = []
    for linea in salida.splitlines():
        izq = linea.split("#")[0].rstrip()
        if not izq:
            continue
        partes = izq.split()
        idioma, nombre = partes[-1], " ".join(partes[:-1])
        if idioma.startswith("es") and nombre:
            voces.append((nombre, idioma))
    return voces


def slug(texto, limite=48):
    t = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode()
    t = re.sub(r"[^a-zA-Z0-9]+", "-", t).strip("-").lower()
    return t[:limite] or "linea"


def sintetizar(texto, voz, perfil, destino: Path, forzar=False, firma_vieja=None):
    # Se rehace si el texto ha cambiado, aunque el mp3 ya este.
    #
    # Antes bastaba con que el archivo existiera para saltarlo. Eso convertia
    # una reescritura del guion en una trampa silenciosa: se ejecutaba --todo,
    # no se generaba nada, y en el juego esas lineas se quedaban mudas, porque
    # voz.js calla cuando la firma del manifiesto no cuadra con el texto. El
    # fallo era correcto (mejor mudo que decir la version vieja) pero la causa
    # no se veia por ninguna parte.
    cambiado = firma_vieja is not None and firma_vieja != firma(texto)
    if destino.exists() and not forzar and not cambiado:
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
    out, desconocidos, fuera, sin_id = [], [], [], []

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
                elif ruta.startswith("/contenidos_opcionales/"):
                    # Diarios, fichas y registros: documentos que el jugador
                    # lee, no cosas que diga la IA. Quien no pueda leerlos los
                    # oye con su lector de pantalla.
                    fuera.append((ruta, nodo["voz"]))
                elif nodo["voz"] in NO_LOCUTADAS:
                    fuera.append((ruta, nodo["voz"]))
                elif nodo["voz"] not in PERFILES:
                    desconocidos.append((ruta, nodo["voz"]))
                elif not nodo.get("id"):
                    sin_id.append(ruta)
                else:
                    out.append((nodo["id"], nodo["texto"], nodo["voz"]))
            for k, v in nodo.items():
                anda(v, f"{ruta}/{k}")
        elif isinstance(nodo, list):
            for n, v in enumerate(nodo):
                anda(v, f"{ruta}[{n}]")

    anda(g, "")

    # Las descripciones de modulo no entran. No por olvido: ver la cabecera.

    # El id es lo que ata el audio a su linea. Derivarlo de la posicion seria
    # perder el audio de media narrativa en cuanto se reordene una frase.
    if sin_id:
        for ruta in sin_id:
            print(f"  ! sin id, no se locuta: {ruta}")
    vistos = {}
    for lid, _, _ in out:
        vistos[lid] = vistos.get(lid, 0) + 1
    repes = [k for k, c in vistos.items() if c > 1]
    if repes:
        raise SystemExit(f"ids repetidos en el guion: {repes}. Dos lineas no "
                         f"pueden compartir archivo de audio.")

    if fuera:
        print(f"  {len(fuera)} lineas con voz no locutada, que es lo correcto:")
        for ruta, voz in fuera:
            print(f"    {voz}: {ruta}")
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
    ap.add_argument("--perfiles", action="store_true",
                    help="la voz elegida en los cuatro niveles de procesado")
    ap.add_argument("--voz", default=None,
                    help="probar otra voz sin tocar el archivo, p.ej. "
                         "--voz 'Mónica (Español (España))'")
    ap.add_argument("--todo", action="store_true")
    ap.add_argument("--forzar", action="store_true")
    args = ap.parse_args()

    if sys.platform != "darwin":
        sys.exit("Esto necesita macOS: usa el comando `say`.")
    import shutil
    if not shutil.which("ffmpeg"):
        sys.exit("Falta ffmpeg, que es lo que aplica el procesado de cada perfil.\n"
                 "Instalalo con:  brew install ffmpeg")

    if args.perfiles:
        voz = args.voz or VOZ_IA
        if not voz:
            sys.exit("Falta elegir voz. Ejecuta --muestras primero.")
        instaladas = [n for n, _ in voces_en_espanol()]
        if voz not in instaladas:
            sys.exit(f"La voz {voz!r} no esta instalada.\nInstaladas:\n  "
                     + "\n  ".join(instaladas))
        d = SALIDA / "_perfiles" / slug(voz)
        # Frases del juego, no una de laboratorio: lo que hay que juzgar es
        # como dice ESTAS, con sus tildes y sus palabras largas.
        frases = [(lid, t) for lid, t, _ in lineas_de_la_ia()
                  if lid in ("ap03", "ap05", "ci03")]
        print(f"La voz {voz} en los cuatro niveles, con frases del juego:")
        for nombre, cadena in MODULACIONES.items():
            PERFILES["_tmp"] = cadena
            for lid, t in frases:
                sintetizar(t, voz, "_tmp", d / f"{nombre}_{lid}.mp3", forzar=True)
            print(f"  {nombre}")
        PERFILES.pop("_tmp", None)
        print(f"\nEn {d}. Para oirlos:")
        print(f"  cd {d}")
        print("  for f in nada leve medio fuerte; do echo \"== $f\"; "
              "for g in $f_*.mp3; do afplay $g; done; done")
        print(f"\nAhora mismo el juego usa: {VOZ_IA}, modulacion {MODULACION}")
        return

    if args.muestras:
        voces = voces_en_espanol()
        if not voces:
            sys.exit("Este Mac no tiene ninguna voz en espanol instalada.\n"
                     "Ajustes del Sistema > Accesibilidad > Contenido hablado > "
                     "Voz del sistema > Gestionar voces.")
        d = SALIDA / "_muestras"
        print(f"{len(voces)} voces en espanol instaladas:")
        for nombre, idioma in voces:
            print(f"  {nombre}  ({idioma})")
            for perfil in ("ia_fuerte", "ia_suave"):
                sintetizar(FRASE_MUESTRA, nombre, perfil,
                           d / f"{slug(nombre)}_{perfil}.mp3", forzar=True)
        print(f"\nMuestras en {d}")
        print("Cada voz suena dos veces, que son los dos momentos de la IA:")
        print("ia_fuerte en narrativa y ia_suave cuando tiene menos presencia.")
        print("Hay una sola decision que tomar: la voz de la IA.")
        return

    if not args.todo:
        ap.print_help(); return

    if not VOZ_IA:
        sys.exit("Falta elegir voz. Ejecuta --muestras, escuchalas, y escribe\n"
                 "VOZ_IA arriba con el nombre exacto que imprime `say -v '?'`.")
    # Que la voz elegida este instalada en ESTE Mac. Si no, say falla linea a
    # linea con un error poco claro despues de haber generado media tanda.
    instaladas = [n for n, _ in voces_en_espanol()]
    if VOZ_IA not in instaladas:
        sys.exit(f"La voz {VOZ_IA!r} no esta instalada en este Mac.\n"
                 "Instaladas en espanol:\n  " + "\n  ".join(instaladas))

    lineas = lineas_de_la_ia()
    # Las firmas de la tanda anterior, para saber que texto ha cambiado.
    viejo = {}
    if MANIFIESTO.exists():
        try: viejo = json.loads(MANIFIESTO.read_text(encoding="utf-8"))
        except Exception: viejo = {}
    manifiesto, nuevas, rehechas = {}, 0, 0
    for lid, texto, perfil in lineas:
        destino = SALIDA / perfil / f"{lid}.mp3"
        antes = (viejo.get(lid) or {}).get("firma")
        existia = destino.exists()
        if sintetizar(texto, VOZ_IA, perfil, destino,
                      forzar=args.forzar, firma_vieja=antes):
            nuevas += 1
            if existia and antes and antes != firma(texto):
                rehechas += 1
                print(f"  ~ texto cambiado, rehecha: {lid}")
        manifiesto[lid] = {"archivo": str(destino.relative_to(RAIZ)),
                           "perfil": perfil, "firma": firma(texto)}
    # Audio que ya no corresponde a ninguna linea. Pasa cada vez que se decide
    # que algo deja de locutarse, y si no se borra queda sirviendose por web un
    # mp3 que nada reproduce. Se avisa y se borra, no se deja ahi en silencio.
    vivos = {lid for lid, _, _ in lineas}
    for carpeta in SALIDA.iterdir():
        if not carpeta.is_dir() or carpeta.name.startswith("_"):
            continue
        for f in carpeta.glob("*.mp3"):
            if f.stem not in vivos:
                print(f"  - sobra y se borra: {f.relative_to(RAIZ)}")
                f.unlink()

    MANIFIESTO.parent.mkdir(parents=True, exist_ok=True)
    MANIFIESTO.write_text(json.dumps(manifiesto, ensure_ascii=False, indent=2) + "\n",
                          encoding="utf-8")
    print(f"{len(lineas)} lineas, {nuevas} generadas "
          f"({rehechas} por texto cambiado). Manifiesto en {MANIFIESTO}")
    return


if __name__ == "__main__":
    main()
