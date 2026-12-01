#!/bin/sh
# Reencoda un video de fondo a 1280x720 y le quita la pista de audio.
#
#   sh tools/optimizar-video.sh assets/video/inicio.mp4
#
# Por que: el video de la pantalla de inicio pesaba 10,6 MB, mas que los
# ochenta y cuatro clips de recorrido juntos, y es lo PRIMERO que descarga un
# participante, antes de haber respondido nada. A 1280x720 y crf 26 baja a
# 2,8 MB con una diferencia media de 0,75 sobre 255 respecto al original, o
# sea imperceptible, y sin bandeado en las zonas oscuras, que es el riesgo
# real al bajar la tasa en un video de espacio.
#
# -an quita el audio a proposito: estos videos traen una pista muda heredada
# de VASSIP (-91 dB) y la musica va en un elemento de audio aparte. Ver el
# comentario de arriba de src/engine/escena.js.
#
# El original esta en git, asi que revertir es un git checkout.
[ -n "$1" ] || { echo "Uso: sh tools/optimizar-video.sh <archivo.mp4>"; exit 1; }
[ -f "$1" ] || { echo "No existe $1"; exit 1; }
command -v ffmpeg >/dev/null || { echo "Falta ffmpeg: brew install ffmpeg"; exit 1; }
tmp="$(mktemp -t video).mp4"
antes=$(wc -c < "$1")
ffmpeg -loglevel error -y -i "$1" -vf "scale=1280:720:flags=lanczos" \
       -c:v libx264 -pix_fmt yuv420p -crf 26 -preset slow -an \
       -movflags +faststart "$tmp" || exit 1
mv "$tmp" "$1"
despues=$(wc -c < "$1")
echo "$1: $(($antes/1000)) KB -> $(($despues/1000)) KB"
