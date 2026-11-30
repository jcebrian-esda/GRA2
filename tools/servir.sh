#!/bin/sh
# Levanta el juego en local. El juego carga sus datos con fetch(), asi que
# abrir index.html con doble clic (file://) no funciona: el navegador lo
# bloquea. Hay que servirlo.
#
#   sh tools/servir.sh          y abrir http://localhost:8080
#
# Para probar con un identificador de Prolific, como lo vera el participante:
#   http://localhost:8080/?PROLIFIC_PID=abcdefghij0123456789ABCD
cd "$(dirname "$0")/.." || exit 1
echo "Juego en http://localhost:8080  (Ctrl+C para parar)"
python3 -m http.server 8080
