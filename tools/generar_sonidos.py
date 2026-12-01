#!/usr/bin/env python3
"""
Los efectos de sonido del juego, sintetizados con ffmpeg.

    python3 tools/generar_sonidos.py

Por que sintetizados y no descargados:

  - Licencias. Lo descargado obliga a atribuir, a comprobar condiciones y a
    confiar en que el repositorio de origen siga ahi dentro de dos anos. Esto
    se regenera desde este archivo.
  - El documento de accesibilidad pide que el estimulo sea identico para todos
    los participantes. Un archivo generado una vez, servido como archivo, lo
    cumple sin depender del sistema de nadie.
  - Son sonidos de nave: pisadas sobre metal, servomotores y avisos de consola.
    Eso es ruido filtrado y tonos, que es justamente lo que ffmpeg sabe hacer.

Reglas que cumplen, de 00-accesibilidad.md:

  - Detras de una pantalla de items no suena nada. Lo hace cumplir sonido.js,
    no estos archivos.
  - Ningun sonido es el unico canal: todos acompanan algo que ya se ve.
  - Todos salen al mismo nivel y por debajo de la voz, para que no haya que
    tocar el volumen segun que suene.
"""
import subprocess, sys, shutil
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "assets" / "audio" / "efectos"

# Nivelado por PICO, no por sonoridad media.
#
# loudnorm mide sonoridad integrada, y en un golpe de 0,26 segundos la mayor
# parte es la cola casi muda, que arrastra la media hacia abajo. Resultado del
# primer intento: la puerta salia de 9 a 15 dB por encima de las pisadas, aun
# estando "normalizadas" las cuatro al mismo valor.
#
# Asi que se mide el pico real de cada uno y se ajusta a un objetivo propio.
# Los objetivos no son iguales a proposito: una pisada suena dos o tres veces
# por recorrido y tiene que quedar debajo; la puerta pasa una vez por modulo y
# es un acontecimiento.
PICOS = {
    "paso1":  -20.0,
    "paso2":  -20.0,
    "objeto": -18.0,
    "puerta": -15.0,
}
# Los de objeto, todos al mismo pico: ninguno debe destacar sobre otro, porque
# llamar mas la atencion sobre un objeto que sobre otro es empujar al jugador
# hacia unos items y no hacia otros.
PICO_OBJETO = -18.0

def env(caida):
    """Envolvente de percusion: ataque instantaneo y caida exponencial."""
    return f"volume='exp(-t*{caida})':eval=frame"

# Pisada sobre plancha metalica: un golpe grave de la bota y encima el
# repique agudo de la chapa. Dos variantes para que al encadenarlas no suene
# a metralleta, que es lo que delata un solo archivo repetido.
def pisada(agudo, grave, caida, dur=0.22):
    return (
        f"anoisesrc=d={dur}:c=pink:a=0.8[n];"
        f"sine=f={grave}:d={dur}[s];"
        f"[n]highpass=f=200,lowpass=f={agudo},{env(caida)}[na];"
        f"[s]{env(caida * 1.5)}[sa];"
        f"[na][sa]amix=inputs=2:weights=1 0.7"
    )


# --- un sonido por objeto, por familias ---
#
# Dieciseis sonidos sueltos sin parentesco harian que la nave sonase a
# jugueteria. Se construyen por familias, cambiando solo el tono y la duracion
# dentro de cada una: asi un terminal suena a hermano de otro terminal y
# distinto de un arcon, que es la informacion util.
#
# El sonido NO es el unico canal: el rotulo y lo que dice la IA siguen ahi, y
# nadie necesita oir nada para saber que ha abierto. Ver 00-accesibilidad.md.

def consola(f1, f2, caida=26, dur=0.16, hueco=70):
    """Pantallas y terminales: dos tonos cortos, el segundo encadenado."""
    return (
        f"sine=f={f1}:d={dur}[a];"
        f"sine=f={f2}:d={dur}[b];"
        f"[a]{env(caida)},adelay=0|0[aa];"
        f"[b]{env(caida)},adelay={hueco}|{hueco}[bb];"
        "[aa][bb]amix=inputs=2:weights=1 0.8"
    )


def cierre(tono, caida=16, dur=0.45, roce=1400):
    """Arcones y taquillas: el chasquido del cierre y el roce de la tapa."""
    return (
        f"anoisesrc=d={dur}:c=pink:a=0.8[r];"
        f"sine=f={tono}:d={dur}[c];"
        f"[r]highpass=f=600,lowpass=f={roce},volume='min(1,t*9)*exp(-t*5)':eval=frame[ra];"
        f"[c]{env(caida)}[ca];"
        "[ra][ca]amix=inputs=2:weights=0.75 1"
    )


def golpe(tono, caida=30, dur=0.3, brillo=3200):
    """Lo que se toca con la mano: un toque seco sobre una superficie."""
    return (
        f"anoisesrc=d={dur}:c=white:a=0.6[n];"
        f"sine=f={tono}:d={dur}[s];"
        f"[n]highpass=f=900,lowpass=f={brillo},{env(caida * 1.6)}[na];"
        f"[s]{env(caida)}[sa];"
        "[na][sa]amix=inputs=2:weights=0.5 1"
    )


def cristal(tono, dur=0.7):
    """Ventanas y capsulas: una resonancia larga tras el toque."""
    return (
        f"sine=f={tono}:d={dur}[a];"
        f"sine=f={tono * 2.02:.0f}:d={dur}[b];"
        f"[a]volume='exp(-t*4)':eval=frame[aa];"
        f"[b]volume='exp(-t*7)':eval=frame[bb];"
        "[aa][bb]amix=inputs=2:weights=1 0.55"
    )


def motor(tono, dur=0.5):
    """Lo que tiene mecanismo dentro: un servo corto."""
    return (
        f"sine=f={tono}:d={dur}[m];"
        f"anoisesrc=d={dur}:c=brown:a=0.5[r];"
        "[m]vibrato=f=22:d=0.5,volume='min(1,t*8)*max(0,1-t*1.9)':eval=frame[ma];"
        "[r]highpass=f=400,lowpass=f=2200,volume='min(1,t*6)*max(0,1-t*2)*0.6':eval=frame[ra];"
        "[ma][ra]amix=inputs=2:weights=1 0.8"
    )


# Uno por objeto interactuable. El tono sube o baja dentro de la familia para
# que dos hermanos no se confundan: los tres registros de a bordo suenan
# parecidos entre si, como debe ser, pero no identicos.
OBJETOS = {
    # Pantallas
    "terminal":        consola(760, 1140),
    "registro_turnos": consola(700, 1050),
    "diario1":         consola(560, 840, hueco=90),
    "diario2":         consola(600, 900, hueco=90),
    "diario3":         consola(640, 960, hueco=90),
    "puerta4":         consola(520, 1300, caida=18, hueco=110),   # la salida
    # Contenedores
    "arcon":           cierre(150),
    "taquilla":        cierre(120, roce=1800),
    "pertenencias":    cierre(95, caida=12, dur=0.55, roce=1100),
    "muestras":        cierre(180, caida=20, dur=0.4, roce=2200),
    # Lo que se toca con la mano
    "taza":            golpe(520, caida=34, dur=0.25, brillo=4200),
    "mesa1":           golpe(220, caida=26),
    "banco":           golpe(190, caida=24, dur=0.35),
    # Cristal
    "ventana2":        cristal(430),
    "capsulas4":       cristal(330, dur=0.85),
    # Mecanismo
    "maqueta":         motor(240, dur=0.45),
}

SONIDOS = {
    # Las dos pisadas, con la derecha un pelo mas grave y mas lenta: nadie
    # pisa dos veces exactamente igual.
    "paso1": pisada(agudo=2800, grave=78, caida=24),
    "paso2": pisada(agudo=2400, grave=68, caida=20),

    # Aviso de consola al tocar un objeto: dos tonos cortos, el segundo mas
    # agudo. Es el sonido de "recibido", no de alarma.
    "objeto": (
        "sine=f=760:d=0.16[a];"
        "sine=f=1140:d=0.16[b];"
        f"[a]{env(26)},adelay=0|0[aa];"
        f"[b]{env(26)},adelay=70|70[bb];"
        "[aa][bb]amix=inputs=2:weights=1 0.8"
    ),

    # La compuerta subiendo: un servomotor que arranca, sube de tono y para
    # con un golpe seco al encajar arriba.
    "puerta": (
        "sine=f=55:d=0.9[m];"
        "anoisesrc=d=0.9:c=brown:a=0.6[r];"
        "[m]vibrato=f=18:d=0.6,volume='min(1,t*6)*max(0,1-t*0.9)':eval=frame[ma];"
        "[r]highpass=f=300,lowpass=f=1800,volume='min(1,t*4)*max(0,1-t)*0.5':eval=frame[ra];"
        "sine=f=120:d=0.9[g];"
        "[g]volume='if(lt(t,0.78),0,exp(-(t-0.78)*30))':eval=frame[ga];"
        "[ma][ra][ga]amix=inputs=3:weights=1 0.8 0.9"
    ),
}

def pico_de(archivo):
    """El pico real en dBFS, que es lo que decide si un golpe suena fuerte."""
    e = subprocess.run(["ffmpeg", "-i", str(archivo), "-af", "volumedetect",
                        "-f", "null", "-"], capture_output=True, text=True).stderr
    for l in e.splitlines():
        if "max_volume" in l:
            return float(l.split(":")[-1].replace("dB", "").strip())
    return -18.0


def main():
    if not shutil.which("ffmpeg"):
        sys.exit("Falta ffmpeg: brew install ffmpeg")
    SALIDA.mkdir(parents=True, exist_ok=True)
    todos = dict(SONIDOS)
    for oid, cadena in OBJETOS.items():
        todos["obj-" + oid] = cadena
        PICOS["obj-" + oid] = PICO_OBJETO
    for nombre, cadena in todos.items():
        destino = SALIDA / f"{nombre}.mp3"
        crudo = SALIDA / f"_{nombre}.wav"
        # Primera pasada: el sonido sin nivelar, en wav para no perder nada.
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y",
                        "-filter_complex", cadena + "[out]", "-map", "[out]",
                        "-ar", "44100", str(crudo)], check=True)
        pico = pico_de(crudo)
        objetivo = PICOS.get(nombre, -18.0)
        ganancia = objetivo - pico
        # Segunda: con la ganancia que lo lleva a su pico objetivo, y un
        # limitador por si algun transitorio se pasa al codificar.
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(crudo),
                        "-af", f"volume={ganancia:.2f}dB,alimiter=limit=0.95",
                        "-ar", "44100", "-b:a", "96k", str(destino)], check=True)
        crudo.unlink()
        print(f"  {nombre}.mp3  pico {pico:+.1f} -> {objetivo:+.1f} dB  "
              f"({destino.stat().st_size // 1024} KB)")
    # Un manifiesto con los nombres, para que el motor sepa cual existe sin
    # pedirle al servidor veinte archivos al arrancar.
    import json
    (SALIDA / "manifiesto.json").write_text(
        json.dumps(sorted(todos), ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"\n{len(todos)} efectos en {SALIDA.relative_to(RAIZ)}")

if __name__ == "__main__":
    main()
