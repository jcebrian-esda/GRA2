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
