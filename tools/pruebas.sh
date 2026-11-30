#!/bin/sh
# Todas las pruebas de una vez. Dos de ellas se habian quedado desfasadas sin
# que nadie se enterara, asi que conviene lanzarlas juntas antes de cada commit.
#
#   npm install && sh tools/pruebas.sh
cd "$(dirname "$0")/.." || exit 1
fallo=0
for p in prueba-inicio prueba-identificador prueba-planos prueba-sonido prueba-intro prueba-retomar prueba-motor prueba-duracion; do
  printf '\n\033[1m== %s ==\033[0m\n' "$p"
  node "tools/$p.mjs" 2>&1 | grep -v "Not implemented" || fallo=1
done
[ "$fallo" = 0 ] && echo "\nTodo en verde." || echo "\nHay pruebas en rojo."
exit "$fallo"
