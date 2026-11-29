# Pantalla de inicio y elección del kit

Fecha: 2026-11-29

## Pantalla de inicio

Fuera de la ficción, con un vídeo de la nave en bucle de fondo y tres botones
encima: jugar, accesibilidad y créditos. Detalle en `docs/00-accesibilidad.md`.

Razones:

**Separar mundo real y ficción.** El consentimiento informado no puede leerse como
parte de la narrativa. Si la capa de mundo real tiene su propio espacio visual, el
problema se resuelve de una vez en lugar de caso por caso.

**Los créditos son una obligación, no un detalle.** CC-BY exige atribución. Sin
pantalla de créditos solo se podrían usar assets CC0. Con ella, se abre el
catálogo.

**El registro de licencias deja de ser burocracia.** Pasa a ser la fuente de datos
de una pantalla real del juego, lo que da un motivo inmediato para mantenerlo al
día. Regla derivada: un asset sin fila en el registro no aparece en los créditos, y
por tanto no puede usarse.

Consecuencia para el motor: los créditos se construyen desde datos, no se escriben
a mano en el HTML.

## Kit elegido

Quaternius, Modular Sci-Fi MegaKit más Sci-Fi Essentials Kit. Ambos CC0.

Razones:

1. **Mismo autor y diseñados para encajar entre sí.** La regla del kit único de
   `docs/02-direccion-visual.md` se cumple por construcción, que es la regla que
   más protege el resultado visual.
2. **CC0.** Riesgo legal cero, uso comercial incluido. Dado que los instrumentos ya
   imponen restricciones comerciales, no conviene añadir una segunda fuente de
   problemas.
3. **Cobertura.** 270 más 65 piezas cubren las ocho escenas con holgura.

Contrapartida asumida: es estilizado low poly, no fotorrealista. Se acepta porque
el modo de fallo del estilizado es "simple" y el del fotorrealista es "malo", y en
un proyecto de una sola persona eso pesa más que el techo de calidad. Una escena
estilizada con buena iluminación se lee como dirección de arte deliberada.

Esta decisión es cara de revertir: cambiar de kit con varias escenas montadas
obliga a rehacerlas.


## Aprobación ética

Obtenida. Comité de Ética de la Investigación de la Comunidad Autónoma de Aragón
(CEICA), referencia **PI23/559**. Deja de ser un punto abierto del calendario.

La referencia va en la sección "Sobre el estudio" de los créditos y en la
configuración de cada despliegue.
