#!/bin/sh
# Convierte los fotogramas de recorrido en clips de video, y los borra.
#
#   cd ~/GRATest
#   sh tools/encodear.sh
#
# Por que video y no imagenes sueltas: para que un recorrido se lea como
# moverse hacen falta muchas imagenes por segundo; aqui van a 60, que es lo
# que hizo falta para que el movimiento dejase de verse a escalones. Veintisiete PNG a 1280x720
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

# Reanudable, y por dos motivos.
#
# Uno: codificar ocho mil fotogramas lleva su rato, y si se corta a la mitad
# (se cierra la terminal, se va la luz) no tiene sentido rehacer lo hecho.
#
# Dos: el `rm -rf` de abajo puede fallar sin que sea culpa de nadie. En una
# carpeta conectada a una sesion de Claude, borrar esta prohibido por defecto y
# falla con "Operation not permitted". Antes eso dejaba los crudos puestos y la
# siguiente pasada los volvia a codificar enteros.
#
# Asi que lo que manda no es que la carpeta siga ahi, sino si el clip ya esta
# hecho y es mas nuevo que sus fotogramas.
hecho() {
  [ -f "$2" ] || return 1
  [ -z "$(find "$1" -name '*.png' -newer "$2" -print -quit 2>/dev/null)" ]
}

n=0; saltados=0
for d in "$CRUDOS"/*/; do
  [ -d "$d" ] || continue
  nombre=$(basename "$d")
  if hecho "$d" "$SALIDA/$nombre.mp4"; then
    saltados=$((saltados+1)); printf '='
    rm -rf "$d" 2>/dev/null
    continue
  fi
  ffmpeg -loglevel error -y -framerate 60 -i "$d%03d.png" \
         -c:v libx264 -pix_fmt yuv420p -crf 26 -preset medium \
         -movflags +faststart "$SALIDA/$nombre.mp4" || { echo "fallo en $nombre"; exit 1; }

  # La vuelta: los mismos fotogramas al reves.
  #
  # Volver del objeto a la sala era un corte seco, y encima cambiaba el puesto,
  # asi que saltaban dos cosas a la vez. Con el clip invertido la camara
  # retrocede de verdad. No hace falta renderizar nada: el camino de vuelta es
  # el de ida al reves, y asi ademas empalma exacto por los dos extremos.
  #
  # Los traslados entre puestos ya traen su propio sentido contrario renderizado,
  # porque ahi la camara tambien gira y girar al reves no es lo mismo.
  case "$nombre" in
    *__paso_p*) ;;
    # El cruce entre salas no tiene vuelta: del pasillo no se regresa.
    *__cruce) ;;
    *) ffmpeg -loglevel error -y -framerate 60 -i "$d%03d.png" \
              -vf reverse -c:v libx264 -pix_fmt yuv420p -crf 26 -preset medium \
              -movflags +faststart "$SALIDA/${nombre}__vuelta.mp4" \
         || { echo "fallo en la vuelta de $nombre"; exit 1; } ;;
  esac
  # Si borrar esta prohibido, no es un fallo: los crudos se quedan y la
  # proxima pasada los saltara por la comprobacion de arriba.
  rm -rf "$d" 2>/dev/null
  n=$((n+1))
  printf '.'
done
echo ""
echo "$n clips nuevos en $SALIDA ($saltados ya estaban hechos)"
du -sh "$SALIDA"
rmdir "$CRUDOS" 2>/dev/null
