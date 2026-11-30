# La web es donde se comprueba el trabajo, no Unity

Fecha: 2026-11-30

## El problema

Jorge: *"No entiendo porque estamos trabajando elementos en unity, si en la URL
en la que hago las pruebas no se ve."*

Tenía razón y el error era de orden, no de criterio. Unity es la herramienta de
autoría: ahí se montan las salas, se ilumina y se renderiza. Pero el participante
nunca abre Unity. Abre una página. Si lo que se hace en Unity no llega a esa
página, para cualquiera que mire desde fuera no se ha hecho nada.

Se habían producido dos renders del módulo de criogenización y seguían dentro del
proyecto de Unity. Peor: `assets/render/` estaba en el `.gitignore`, con lo que
ni siquiera habrían llegado a un despliegue.

## La regla

**Cada render se coloca en el juego el mismo día que sale.** Antes de montar la
siguiente sala, la anterior tiene que verse en la web. Un render que no está
servido no cuenta como terminado.

En concreto:

- Cada sala del guion lleva un campo `fondo` con la ruta de su render.
- El motor pinta ese fondo al entrar en la sala. Si una sala todavía no tiene
  render, se queda en negro: mejor nada que la imagen de otro sitio.
- `assets/render/` entra en el control de versiones. Los kits de Unity no: son
  material de autoría, pesan y ya están publicados por Quaternius.

## Consecuencia para el velo

El velo sobre la escena estaba al 0.82 uniforme, que es tanto como no poner
render. Ahora el velo general sólo quita brillo (0.40 en el menú, 0.30 en el
juego) y el contraste lo garantiza el fondo propio de la columna donde vive el
texto, siempre por encima de 0.90.

Peor caso, con un fotograma blanco detrás: fondo efectivo 0.94, más de 13:1 con
el texto principal. Sigue sobrando margen sobre el 7:1 que nos habíamos fijado.
Los números y el cálculo están en `docs/02-direccion-visual.md`.
