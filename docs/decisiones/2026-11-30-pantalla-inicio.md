# La pantalla de inicio imita a VASSIP, y por qué

Fecha: 2026-11-30

## El problema

Jorge: *"La pantalla de inicio no funciona, para mí debería imitar lo que ya se
hacía en el proyecto anterior VASSIP. Ahora es un vídeo y un texto encima."*

Dos cosas distintas, las dos ciertas.

## 1. No funcionaba, literalmente

El arranque hacía esto:

```js
if (S.respuestas && Object.keys(S.respuestas).length) fase = "apertura";
```

Es decir: si quedaban respuestas guardadas en el navegador de alguna prueba
anterior, el juego saltaba directo a la ficción y **el menú no aparecía nunca**.
Quien hubiera probado los ítems una sola vez ya no volvía a ver la pantalla de
inicio.

Ahora el menú se ve siempre. Si hay una partida a medias aparece **Continuar**,
que deduce la sala por los objetos ya hechos y vuelve ahí, y **Empezar de nuevo**,
que vuelve a pedir consentimiento. Nunca se entra al juego sin pasar por la
puerta: el consentimiento informado está en esa puerta.

## 2. Un vídeo con texto encima no es un menú

Lo que había era el título centrado, el subtítulo debajo y una pila de botones
centrada, todo sobre un velo del 0.82 que dejaba el vídeo casi invisible.

Lo que hace VASSIP, mirando la escena `MainMenu.unity` del proyecto anterior:

| Elemento | VASSIP (lienzo 1920×1080) |
|---|---|
| Vídeo | pantalla completa, en bucle, con audio |
| Velo | capa oscura sobre el vídeo, no sobre el texto |
| Logo | x = −600, y = +350 |
| Botones | x = −600, 400×80, cada 125 px: Jugar, Cómo jugar, Créditos, Salir |
| Paneles | Cómo jugar y Créditos sustituyen al menú **sin cortar el vídeo** |

O sea: columna a la izquierda, botones todos del mismo tamaño apilados, y los
paneles como cajas centradas sobre el vídeo que sigue corriendo. Eso es lo que
se ha reproducido, con nuestra paleta y nuestros botones.

Salir no existe aquí: en navegador no se puede cerrar la pestaña desde la
página, y VASSIP ya ocultaba ese botón en WebGL. Su sitio lo ocupa Accesibilidad.

## 3. El audio del vídeo

Jorge: *"recuerda que en VASSIP el video tiene audio y eso gana calidad a la
hora de iniciar el juego."*

El archivo que ya teníamos trae pista de audio (AAC, 41,5 s). Estaba silenciada
por el atributo `muted` del elemento. Las reglas completas están en
`docs/00-accesibilidad.md`; en corto: arranca activado, control visible siempre,
se desvanece al entrar al juego, y nada de audio con movimiento reducido.

## Lo que se encontró de paso

Revisar esto destapó tres cosas que no tenían que ver con el menú:

1. **Cada opción de respuesta se dibujaba como una caja dentro de otra caja.**
   El selector era `.opcion span`, descendiente, y dentro del recuadro hay más
   `<span>` (el valor, la etiqueta, la aclaración). Cada uno se pintaba su propio
   borde. Corregido con el combinador de hijo directo.
2. **La escala de 5 puntos se partía en dos líneas**, cuatro arriba y uno abajo.
   Eso no es un problema estético: una escala de respuesta tiene que leerse como
   un continuo, con todos los puntos del mismo tamaño. Ahora es una rejilla de
   tantas columnas como puntos tenga el instrumento, y el cuerpo de letra baja
   con el número de puntos para que ninguna etiqueta se rompa.
3. **Dos de las cuatro pruebas llevaban días en rojo** sin que nadie las
   lanzara: `prueba-motor` seguía buscando las tres figuras que se habían
   cambiado por efectos personales, y `prueba-duracion` entraba a los ítems como
   si estuvieran en una pantalla suelta y no dentro de un objeto de la sala. Por
   eso ahora hay un `tools/pruebas.sh` que las lanza las cuatro.
