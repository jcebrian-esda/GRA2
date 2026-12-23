# GRA Accesible

Instrumento de evaluación psicométrica presentado como juego narrativo de ciencia
ficción. Mide BFI-2-S, autoeficacia creativa (Carmeli) y engagement (UWES) en
español. Objetivo de investigación: demostrar equivalencia de fiabilidad y validez
entre la versión tradicional y la gamificada.

Se llama **VASSIP**, como la versión anterior.

Runtime: página web estática (HTML/CSS/JS). Desde el 23 de diciembre las salas,
los clips y los personajes se renderizan en Blender con `tools/blender/`, y la web
los compone. Unity ya no interviene: `tools/unity/`, `assets/render/`,
`puntos.json` y los clips antiguos de `assets/video/` son de la versión anterior y
el juego no los usa. Ver `docs/decisiones/2026-12-23-rediseno-de-las-salas.md`.

## Reglas duras

**La narrativa envuelve el bloque, nunca el ítem.** El enunciado, el número de
puntos, las etiquetas de las anclas y el orden de cada instrumento se presentan
literales, en su redacción validada en español. Reformular un ítem convierte el
instrumento en otro distinto y anula la validación. Esto no tiene excepciones.

**La narrativa no nombra el constructo.** Puede cambiar de sala, de tono y de
ambientación cuanto quiera, pero no anuncia qué atributo psicológico se va a medir
ni sugiere qué respuesta se considera deseable. Eso es priming y rompe la
equivalencia con la versión tradicional, que es justo lo que el estudio contrasta.

**Paridad de instrucciones.** La versión gamificada dice exactamente lo mismo que
la tradicional sobre cómo responder. Ni una palabra más.

**El juego se sirve desde GitHub Pages y `config.json` entra en git.** Decidido
el 2026-11-30. El endpoint no puede ser secreto: la página lo pide al cargar,
así que cualquiera que abra el juego lo ve en las herramientas del navegador.
Tenerlo fuera no lo protegía, sólo dejaba el despliegue sin sitio al que
enviar. El esfuerzo va en que la hoja aguante respuestas basura, no en esconder
una URL que está a la vista. Ver `docs/07-endpoint.md`.

**El repositorio es público y los ítems entran en git.** Revisado el 2026-11-29:
los ítems del BFI-2, de Carmeli y del UWES están publicados en abierto por sus
titulares, así que el problema nunca fue la privacidad sino la redistribución
comercial. Los tres prohíben el uso comercial sin permiso, y eso se declara en
`docs/03-licencias-assets.md`. En los créditos no: la obligación es no usarlos
comercialmente, no anunciárselo al participante, que no es quien la tiene. Lo que sigue fuera de git es
`Instrumentos/`, el docx de trabajo, porque lleva un formulario escaneado.

**El veredicto final es aleatorio.** No depende de las puntuaciones y nunca se
devuelve al participante como evaluación de su persona.

**Nada se transmite sin que el participante pulse enviar.** El progreso se guarda
en el navegador para poder retomar; el envío a la hoja de cálculo es un acto
explícito suyo al final.

## Accesibilidad

Es requisito de diseño, no capa posterior. Antes de tocar la interfaz, leer
`docs/00-accesibilidad.md`. Los tres innegociables:

- Todo ítem es un control de formulario real en el DOM. Nada de medida ocurre
  dentro de un canvas.
- Ningún color transporta información por sí solo.
- El audio es un ajuste reversible en cualquier momento, nunca una puerta al
  entrar, y su estado se registra como variable.

## Arquitectura

Tres capas que no se mezclan:

- `src/engine/` sabe mostrar bloques, registrar respuestas, reproducir escenas y
  gestionar audio y accesibilidad. No sabe nada del BFI-2.
- `data/items/` los instrumentos como datos: enunciado, anclas, puntos, inversos,
  escala de pertenencia.
- `src/escenas/` el guion narrativo: escenas, textos de la IA, qué bloque va en
  qué sala. `planos.json` dice qué imagen tiene cada sala, dónde se pulsa cada
  objeto y qué clips lleva; lo escribe `tools/blender/montar_assets.py`.
  `puzles.json` trae los dos puzles.

## La sala es la pantalla

Cada sala se ve **desde un solo sitio**, entera, en un marco de 16:9. Las zonas
pulsables ocupan ese mismo marco, se ven siempre y no se solapan. Al pulsar un
objeto la cámara va hasta él sin cortes y vuelve por el mismo camino. Se lee y se
responde en un único panel opaco, con el objeto a la vista al lado. Con
movimiento reducido no hay clips.

**No se sabe qué es el jugador hasta el final.** No se ven sus manos ni su
reflejo, ni se oye su respiración.

**Al jugador se le trata de usted**, salvo en el consentimiento, que tiene la
redacción literal que aprobó el CEICA y no se cambia sin consultarlo.

## Convenciones

- Español en la interfaz, el contenido y los nombres de archivo de documentación.
- Inglés en identificadores de código.
- Sin framework. JavaScript a secas.
- Una decisión relevante, un archivo fechado en `docs/decisiones/`.
- **Un cambio que contradiga lo escrito se corrige en el MD, en el mismo
  commit.** Un documento que describe algo que ya no está en el código es peor
  que no tenerlo: el siguiente que lo lea actuará sobre una regla muerta. Pasó
  dos veces en un solo día, con el anclaje de los rótulos y con la lona de las
  pertenencias, que seguía escrita cuando el objeto ya era una caja.
