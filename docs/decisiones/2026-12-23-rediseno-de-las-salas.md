# Rediseño de las salas y vídeo

23 de diciembre de 2026. Todas las decisiones son de Jorge.

## Por qué

El juego no funcionaba: *"El movimiento no es fluido. La vista desde diferentes
ángulos es falsa. La disposición de objetos y hacer clic en ellos falla. Hace
falta un rediseño."* Al revisarlo se confirmó: la vuelta de cada objeto se
ejecutaba dos veces, los 57 clips empezaban en una vista distinta de la que se
tenía delante, y había 17 solapes entre zonas pulsables.

## Lo decidido

- Un solo ángulo por sala, con todos los objetos enteros, señalados y sin solapes.
- Las salas se hacen en Blender, con las piezas glTF de los kits de Quaternius.
- "Instrumental" pasa a llamarse "Mapas". Nada de la Tierra en esa mesa: es el
  planeta del que huyen. El mapa y los globos son de un planeta inventado.
- VASSIP es el nombre de la nave. Va en el arcón, sin iniciales de nadie.
- La taquilla lleva el 12, como la cápsula del jugador.
- El despertar: lo primero que se ve de la nave, desde los ojos del jugador, al
  pulsar "Entrar en la nave". La pantalla de carga y la introducción no cambian.
- Al cambiar de sala se abre la puerta y después se avanza. Ese cruce es la
  entrada a la sala siguiente; no hay otro vídeo.
- La IA habla primero, un mensaje cada vez, y los objetos aparecen después.
- Tres finales: ser humano, robot y organismo no identificado. Escáner, personaje
  siempre en silueta y dictamen. Se asigna al azar, como antes.
- Dos puzles, en Mapas (laberinto) y en Pertenencias (cuerdas). Son opcionales, no
  puntúan, no llevan aviso y **no guardan ningún dato**. El de Pertenencias se
  abre después de contestar Taquilla y Turnos, para no influir en las respuestas.
- Siempre de usted, salvo el consentimiento, que se queda como lo aprobó el CEICA.

## La nave en cruz

Decidido el mismo día por la noche. En línea recta, una sala detrás de otra,
aburría.

- La sala común es el centro: el laboratorio está a su izquierda y el camarote a
  su derecha. Al acabar el laboratorio se vuelve a cruzar la sala común.
- Al entrar en el laboratorio se ven los objetos por detrás, se llega al fondo y
  uno se gira: la puerta se cierra y queda a la vista, entre los objetos.
- En la sala común hay dos puertas. La del camarote está casi apagada, porque no
  se usa hasta después del laboratorio.
- Las puertas no llevan nombre. El rótulo solo dice "Puerta cerrada" o "Puerta
  abierta". De oído, las dos de la sala común se distinguen por el lado.
- La meta del jugador es la sala de mandos. La IA lo dice al principio. El juego
  termina en el escáner, que hace de control de acceso: la sala no se ve.
- La IA no anuncia los cambios de escala: rompía la historia, y la escala ya se ve
  en cada pregunta. Las instrucciones de los instrumentos no se han tocado.
- Al elegir una respuesta con el ratón o el dedo se pasa a la siguiente pregunta.
  Se avisa antes y se puede quitar. "Atrás" enseña la respuesta guardada.

## Nitidez y encuadre

24 de diciembre. Al jugar la versión publicada, dos fallos:

- El vídeo llenaba la ventana y la sala se dibujaba más pequeña, con franjas. Al
  acabar cada vídeo había un salto. Era del CSS: `.escena video` ganaba a
  `.video-recorrido`. Ahora sala y vídeos comparten regla y ocupan toda la ventana
  hasta una proporción de 2,19:1. `prueba-planos.mjs` lo vigila.
- Los vídeos se veían borrosos y mareaban. Iban a 800x450 y 960x540, ampliados por
  el navegador, con fotogramas intermedios inventados. Se han rehecho a 1080p y 60.

Pesan unas tres veces más. Un equipo que no pueda con ellos, o una red lenta, recibe
los de `assets/salas/ligero` (720p a 30). Lo decide `elegirCalidad` al empezar y
`medirCalidad` después de cada clip, según las imágenes perdidas.

Los tres finales y el vídeo de la portada siguen a 1280x720.

## Las pisadas vuelven, sólo en los trayectos

24 de diciembre. Jorge las había quitado el 1 de diciembre: eran dos muestras que se
alternaban en cada recorrido corto. Ahora un trayecto dura hasta 19 segundos andando y
el silencio se nota. Hay 12, 19 y 23 pisadas, cada una en el instante en que la cámara
da el paso: más seguidas cuando anda deprisa, más espaciadas al frenar.

La primera versión añadía una resonancia de plancha metálica y a Jorge le sonó artificial.
Ahora son grabaciones de zapato sobre suelo firme (Oculus Audio Pack 01, CC BY 4.0), sin
resonancia y unos 10 dB por debajo de la puerta. La cadencia no sale de la zancada real (la
cámara va a 2,4 m/s y daba 143 pasos por minuto, que Jorge notó acelerados): va más
pausada, a unos 93, porque la imagen se desliza y se percibe como un paseo. La compuerta es la misma de siempre y va
en la pista del vídeo, así que lo que se oye en la muestra es lo que se oye en el juego.

## Un fallo que afectaba a la medida

La instrucción del UWES estaba solo en Taquilla. Quien abría antes Turnos
respondía los nueve primeros ítems sin haberla leído. Ahora la instrucción es de
la sala y sale con cualquier objeto. Lo vigila `tools/prueba-motor.mjs`.

También se ha corregido que el cursor cayera sobre la opción 1 al abrirse la
primera pregunta, y que "Yo soy alguien…" saliera después de la frase.

## Lo que queda

- Probar en Safari, en Firefox y con un lector de pantalla real.
- Revisar las descripciones de las salas para lector de pantalla.
- Cronometrar: el consentimiento anuncia entre quince y veinte minutos.
- Decidir si se borran los archivos de la versión anterior, que ya no se usan.
