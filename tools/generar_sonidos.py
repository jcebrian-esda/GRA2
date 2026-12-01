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
    for nombre, cadena in SONIDOS.items():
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
    print(f"\n{len(SONIDOS)} efectos en {SALIDA.relative_to(RAIZ)}")

if __name__ == "__main__":
    main()
