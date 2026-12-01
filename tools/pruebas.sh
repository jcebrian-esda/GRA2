#!/bin/sh
# Todas las pruebas de una vez.
#
#   npm install && sh tools/pruebas.sh
#
# Ojo con el lanzador, no solo con las pruebas: la version anterior hacia
#   node tools/x.mjs | grep -v ... || fallo=1
# y en una tuberia el estado que vale es el del ultimo mandato, que era el
# grep. Como el grep casi siempre imprime algo, devolvia 0 y el lanzador
# cantaba "Todo en verde" con una prueba reventada debajo. Por eso aqui el
# node va suelto, se guarda su salida y se filtra despues.
cd "$(dirname "$0")/.." || exit 1
fallo=0
salida=$(mktemp)
for p in prueba-inicio prueba-identificador prueba-planos prueba-sonido prueba-intro prueba-retomar prueba-motor prueba-duracion prueba-imagenes prueba-descripcion prueba-puerta prueba-rotulos prueba-ancho prueba-voz prueba-apertura prueba-narracion prueba-puestos prueba-efectos; do
  printf '\n\033[1m== %s ==\033[0m\n' "$p"
  if node "tools/$p.mjs" >"$salida" 2>&1; then :; else fallo=1; fi
  grep -v "Not implemented" "$salida"
  # Una prueba puede imprimir un fallo y salir con 0. Tambien cuenta.
  grep -q "✗" "$salida" && fallo=1
done
rm -f "$salida"
if [ "$fallo" = 0 ]; then printf '\nTodo en verde.\n'; else printf '\n\033[1mHAY PRUEBAS EN ROJO.\033[0m\n'; fi
exit "$fallo"
