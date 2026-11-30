#!/bin/sh
# Publica en GitHub lo que haya pendiente, en los dos repositorios.
#
# Hay dos porque son dos cosas distintas: el juego que se sirve y el proyecto
# de Unity del que salen los planos. Un cambio visual (mover un objeto, la luz
# de una sala, una sala nueva) toca los dos: el script en Unity, y las imagenes
# y los puntos interactuables en el juego. Un cambio de jugabilidad toca solo
# el juego. Acordarse de eso cada vez es lo que se olvida, asi que esto lo
# comprueba solo.
#
#   sh tools/subir.sh
#
# El repositorio del juego sale de donde esta este guion, asi que da igual
# desde que carpeta se lance. El de Unity se busca en los sitios de costumbre,
# y si estuviera en otro, se le dice:  UNITY=/ruta/al/proyecto sh tools/subir.sh
JUEGO=$(cd "$(dirname "$0")/.." && pwd)
if [ -z "$UNITY" ]; then
  for c in "$HOME/Unity Projects/GRA2" "$JUEGO/../Unity Projects/GRA2"; do
    [ -d "$c/.git" ] && { UNITY=$(cd "$c" && pwd); break; }
  done
fi

subir() {
  nombre="$1"; ruta="$2"
  printf '\n== %s ==\n' "$nombre"
  if [ -z "$ruta" ] || [ ! -d "$ruta/.git" ]; then
    echo "  No encuentro el repositorio. Si esta en otro sitio:"
    echo "    UNITY=/ruta/al/proyecto sh tools/subir.sh"
    return
  fi
  cd "$ruta" || return
  if [ -n "$(git status --porcelain)" ]; then
    echo "  Hay cambios sin confirmar. No los subo: mira primero que son."
    git status --short | sed 's/^/    /'
    return
  fi
  if ! git rev-parse --abbrev-ref '@{u}' >/dev/null 2>&1; then
    echo "  Esta rama no apunta a ningun remoto todavia."
    return
  fi
  pendientes=$(git log --oneline '@{u}..' | wc -l | tr -d ' ')
  if [ "$pendientes" = "0" ]; then
    echo "  Nada que subir."
  else
    echo "  $pendientes commit(s) por subir:"
    git log --oneline '@{u}..' | sed 's/^/    /'
    git push
  fi
}

subir "Juego" "$JUEGO"
subir "Unity" "$UNITY"
printf '\nListo.\n'
