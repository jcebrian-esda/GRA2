# Un juego, no un formulario con decorado

1 de diciembre de 2026.

## La decisión

Jorge, textualmente: *"Lo quiero ya. Quiero un juego jugable y de calidad. No
una prueba piloto. Ya sé hacer test en formato digital. Lo que quiero es una
experiencia jugable y fluida."*

Se construye la experiencia completa antes de pilotar.

## Por qué tiene razón, y no es una cuestión de gusto

Yo había propuesto pilotar primero para medir la duración, porque el abandono
sesga la muestra. El argumento sigue siendo cierto, pero es secundario frente a
este otro:

**El estudio compara un cuestionario tradicional con su versión en juego. Si
el juego es mediocre, lo que se compara no es "juego contra formulario", sino
"mal juego contra formulario".** La calidad de la experiencia no es el envoltorio
del experimento: es la manipulación experimental. Un juego tosco no pone a
prueba la hipótesis, la responde de antemano y en contra.

Así que construir la experiencia es trabajo metodológico, no acabado estético.

## Lo que sigue siendo verdad

La duración sigue siendo el riesgo. Animaciones de puerta, cambios de posición
y un botón más por objeto suman minutos, y nadie ha cronometrado todavía una
partida entera. **La duración se mide en cuanto haya experiencia completa**, y
si se dispara, se recorta de las transiciones y nunca de los instrumentos.

## Lo que se construye

1. **Una sola escena de Unity con los cuatro módulos.** No porque las escenas
   separadas causen el fundido a negro (no lo causan: el fundido lo pone el
   navegador y se quita sin tocar Unity), sino porque para que la cámara cruce
   la puerta y por el vano se vea ya el módulo siguiente, los dos tienen que
   existir en el mismo espacio. Eso no se finge con escenas separadas.
2. **Puertas que se abren y se cierran.** El kit trae el panel y el marco por
   separado, así que es animar el panel dentro del marco. Con sonido.
3. **El rótulo de la puerta dice su estado**, cerrada o abierta.
4. **Varias posiciones del jugador por sala**, con perspectivas distintas. Se
   cambia de posición al terminar con un objeto.
5. **Movimiento con cuerpo**: pisadas, cabeceo de cámara, y el clip de vídeo
   por recorrido que ya estaba decidido para la fluidez.
6. **El objeto cuenta su historia y luego pregunta**, con un botón de por medio.
7. **La narrativa, reescrita** sobre el canon de `04-narrativa.md`.

## La regla que no se toca

**Ninguna posición del jugador puede dejar un objeto fuera de alcance.** La
posición cambia la perspectiva, nunca lo alcanzable. Si un objeto solo se viera
desde una posición y el participante acabara en otra, se perderían ítems sin
que nadie se enterara: datos perdidos en silencio, que es la peor clase.
Confirmado con Jorge el 1 de diciembre.
