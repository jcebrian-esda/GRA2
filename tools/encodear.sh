#!/bin/sh
# Convierte los fotogramas de recorrido en clips de video, y los borra.
#
#   cd ~/GRATest
#   sh tools/encodear.sh
#
# Por que video y no imagenes sueltas: para que un recorrido se lea como
# moverse hacen falta 25 o 30 imagenes por segundo. Veintisiete PNG a 1280x720
# son 22 MB; el clip equivalente, 84 KB. El video comprime en el tiempo, que es
# justo lo que un travelling tiene de sobra, fotogramas casi iguales.
#
# H.264 y no VP9 ni AV1: lo reproduce cualquier navegador sin excepciones, y
# aqui salio ademas mas pequeño. En un estudio no se puede dejar fuera a nadie
# por su navegador.
#
# -movflags +faststart pone el indice al principio del archivo, para que el
# navegador empiece a reproducir sin bajarselo entero.
cd "$(dirname "$0")/.." || exit 1
CRUDOS=assets/crudos
SALIDA=assets/video
command -v ffmpeg >/dev/null || { echo "Falta ffmpeg: brew install ffmpeg"; exit 1; }
[ -d "$CRUDOS" ] || { echo "No hay $CRUDOS. Renderiza primero en Unity."; exit 1; }
mkdir -p "$SALIDA"

n=0
for d in "$CRUDOS"/*/; do
  [ -d "$d" ] || continue
  nombre=$(basename "$d")
  ffmpeg -loglevel error -y -framerate 30 -i "$d%03d.png" \
         -c:v libx264 -pix_fmt yuv420p -crf 26 -preset medium \
         -movflags +faststart "$SALIDA/$nombre.mp4" || { echo "fallo en $nombre"; exit 1; }
  rm -rf "$d"
  n=$((n+1))
  printf '.'
done
echo ""
echo "$n clips en $SALIDA"
du -sh "$SALIDA"
rmdir "$CRUDOS" 2>/dev/null
