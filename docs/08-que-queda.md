# Qué queda

Estado a 1 de diciembre de 2026, por la mañana. Lista viva: cuando algo se
cierra, se borra de aquí y se escribe donde le toque.

El juego se recorre entero a pantalla completa, con desplazamiento renderizado
por Unity, iluminación medida, rótulos legibles y el endpoint recogiendo
respuestas reales. Lo que queda es lo que hay entre un juego que funciona y un
instrumento con el que se puede recoger datos.

---

## 1. Lo que queda por tu parte

### 1.1 La voz

Ejecutar `python3 tools/generar_voz.py --muestras`, escuchar las tres y elegir
una. Con la elegida genero las 91 líneas. Decidido ya que la narración es sólo
para la IA de a bordo, no para enunciados ni opciones, y que nace apagada: ver
`00-accesibilidad.md`, que explica por qué no se puede detectar un lector de
pantalla y por qué no hay que intentarlo.

### 1.2 Los logotipos de financiación

Están en `sites.google.com/unizar.es/gaepis/inicio`. Hay que bajarlos y
comprobar la resolución; si son versiones de pantalla, pedir los originales.
El texto de financiación ya está en Créditos.

### 1.3 Subir los commits pendientes

Los dos repositorios ya existen y Pages sirve el juego en
`https://jcebrian-esda.github.io/GRA2/`. Lo que no puedo hacer yo es el push:
el entorno desde el que trabajo permite clonar y traer, no subir. Así que cada
tanto hay que ejecutar, en tu terminal:

```
sh ~/GRATest/tools/subir.sh
```

Eso sube el juego. El proyecto de Unity es otro repositorio
(`jcebrian-esda/unity`) y se sube aparte desde esa carpeta.

### 1.4 Borrar las filas de prueba

`PRUEBA-01` y `PRUEBA-02` siguen en las dos pestañas de la hoja.

---

## 2. La construcción del juego

Decidido el 1 de diciembre: se construye la experiencia completa antes de
pilotar. El porqué, en `decisiones/2026-12-01-un-juego-no-un-formulario.md`.
El canon narrativo, en `04-narrativa.md`.

En orden, porque cada uno depende del anterior:

### 2.1 Decidir qué pasa con los rótulos en móvil

**Es tuya, no mía.** Los rótulos se dimensionan en `rem`, que es una medida
absoluta, mientras que su posición es una fracción de la imagen. En un móvil de
390 px cada rótulo ocupa una porción enorme del cuadro. Acortarlos a palabras
clave arregló el escritorio del todo y bajó el móvil de nueve parejas que se
pisaban a tres, pero esas tres son puntos que están de verdad juntos en la
imagen y no se arreglan escribiendo menos.

Las tres salidas que veo, y lo que cuesta cada una:

1. **Encoger la letra en pantallas estrechas.** Barato, pero baja de los 12 px
   y eso es un problema de legibilidad, justo en el formato que el estudio
   quiere defender.
2. **Separar el punto del objeto al que señala.** Rompe lo único que hace que
   pulsar sobre la imagen tenga sentido.
3. **En pantallas estrechas, lista en vez de puntos sobre la imagen.** La lista
   ya existe y es accesible. Pero entonces la condición gamificada se vive
   distinta según el aparato, y eso es una diferencia que el estudio no mide y
   podría confundir con el formato.

Mientras no se decida, `tools/prueba-rotulos.mjs` lo deja como aviso con el
motivo escrito, no como fallo: suspender ahí sólo enseñaría a ignorar el rojo.

### 2.2 Las posiciones del jugador

Varias por sala, cambiando al terminar con un objeto. Obliga a exportar los
puntos por posición y a ampliar la prueba de cobertura.

### 2.3 Movimiento y sonido

Clip de vídeo por recorrido (decidido el 30 de noviembre), pisadas, cabeceo de
cámara, y el sonido de las puertas. Las reglas del sonido no cambian: detrás de
un ítem no suena nada, ningún sonido es el único canal, y todo respeta el
interruptor de audio.

### 2.4 La narrativa reescrita

Textos de objetos y registros sobre el canon. Jorge escribe el canon, yo
escribo los textos.

### 2.5 Un objeto de cyborgs en el módulo de personalidad

Pedido por Jorge: que ahí se entienda que la nave la tripulan también máquinas
pensantes. Sin figuras, que no las hay en el kit: un puesto de carga, una pieza
de repuesto, un terminal con dos protocolos.

### 2.6 Repetir la auditoría de accesibilidad

No se ha podido: la descarga del navegador de `playwright` está bloqueada por
red tanto en tu máquina como en mi entorno. Desde tu terminal:

```
cd ~/GRATest && npx playwright install chromium && node tools/auditoria.mjs
```

Las imágenes han cambiado todas, así que conviene repetirla antes del piloto.

---

## 2bis. Lo que queda de antes

- **Las 91 líneas de voz**, en cuanto haya voz elegida (1.1). Ojo: la narrativa
  se reescribe, así que las voces se generan **después**, o habrá que
  regenerarlas.
- **Cronometrar.** Ya no antes de construir, pero sí en cuanto haya experiencia
  completa. Todo lo de arriba suma minutos y nadie ha medido una partida
  entera.

---

---

## 3. Lo que no se puede automatizar

**La prueba con VoiceOver, de principio a fin, escuchando.** Recorrer el juego
entero con el lector de pantalla encendido y los ojos cerrados. Yo puedo
comprobar que los nombres existen y que el orden es correcto; no puedo comprobar
que se entienda.

**Un piloto con personas.** Antes de Prolific: tres o cuatro personas que no
hayan visto el juego, cronometrando. Si la duración se dispara, el abandono se
dispara, y un abandono alto sesga la muestra justo en la comparación que el
estudio quiere hacer.

---

## 4. El orden que propongo

1. Decidir lo de los rótulos en móvil (2.1), que es tuyo y bloquea el piloto.
2. Las posiciones del jugador (2.2).
3. La narrativa reescrita (2.4) y el objeto de cyborgs (2.5).
4. La voz (1.1), **después** de la narrativa: generarla antes obliga a
   regenerarla entera.
5. Movimiento y sonido (2.3).
6. Repetir la auditoría (2.6), prueba con VoiceOver y piloto cronometrado.
7. Logotipos (1.2) y borrar las filas de prueba (1.4), en cualquier momento.

---

## Cerrado el 1 de diciembre

- El objeto cuenta su historia y **después** pregunta, con un botón de por
  medio. La instrucción del BFI-2 se movió a la pantalla del test.
- La descripción del módulo es un ajuste de accesibilidad, va antes de la
  narrativa y está desde el primer módulo.
- **El techo no existía.** Se colocaba girado 180 grados sobre Y, y un plano
  horizontal girado sobre su propio eje vertical sigue mirando hacia arriba:
  desde dentro se veía su cara trasera, que no se dibuja. Llevaba así desde el
  primer día, el tercio superior negro de los planos era literalmente la nada,
  y los plafones que se pusieron el 30 de noviembre para "iluminar el techo"
  estaban iluminando un agujero. Girado sobre X, el tercio superior pasa de
  24,9 a 38,8 de luz media, casi igual que la imagen entera (42,3). 85 renders
  rehechos.
- La nave entera en una escena, cerrada e iluminada.
- **El juego ya se renderiza desde la nave entera.** La tubería nueva produce
  los mismos nombres de archivo que la vieja y los mismos 19 puntos
  interactuables, ni uno más ni uno menos, así que el juego no se entera del
  cambio. Lo que cambia es que al mirar por un vano se ve el módulo siguiente,
  porque está ahí. 94 imágenes, 7,3 MB.
- **Las puertas se abren.** Dos hojas que se juntan en el centro y suben tres
  metros hasta desaparecer sobre el techo. Tres fotogramas por puerta,
  encuadrados desde el mismo sitio que su primer plano para que no haya salto,
  y sin luz de viaje, porque la cámara no se mueve: se mueve la puerta. El
  rótulo dice "Puerta cerrada", que es lo que hace que verla abrirse se lea
  como consecuencia de haberla pulsado.
- Rótulos en palabras clave, y el nombre accesible dice lo que se ve en cada
  vista: en la lista la descripción estaba en pantalla pero marcada
  `aria-hidden`, así que quien escuchaba oía menos de lo que los demás leían.
- `playwright` queda declarado como dependencia. No estaba, así que la
  auditoría de accesibilidad no era reproducible por nadie.

## Cerrado el 30 de noviembre

- Iluminación: las salas estaban sin luz, no en penumbra. Mediana de 3 sobre
  255; ahora 36, con foco propio en cada primer plano.
- Luz en movimiento: viaje, llegada y ambiente, ninguna detrás de un ítem.
- Los tres planos de tránsito.
- WebP: 42,8 MB de renders en 2,4. El peso de la página es una variable del
  diseño experimental, no una cuestión de pulcritud.
- Desplazamiento renderizado por Unity: tres fotogramas por recorrido, con
  paralaje de verdad.
- Rótulos: sólo la etiqueta, en lenguaje de nave, colgando del punto. (Se probó
  anclarlos al borde de la caja y salió peor; anotado.)
- El identificador se llama "ID participante" y no sugiere formato.
- El consentimiento distingue los dos momentos: al recoger, el identificador
  está junto a las respuestas; antes de analizar, se separa.
- Auditoría de accesibilidad (`tools/auditoria.mjs`): encontró campos sin nombre
  accesible, tres objetivos por debajo de 44 px, botones sin fondo propio y un
  salto de encabezado. Todo corregido, cero incumplimientos.
- Descripción espacial de cada módulo, con botón para todo el mundo. El render
  ya no se sirve como decorativo.
- Procedencia del audio y el vídeo, y bloque de financiación en Créditos.
- El proyecto de Unity, bajo control de versiones.
- El lanzador de pruebas, que cantaba "Todo en verde" con una prueba reventada
  debajo. Y tres pruebas que estaban rojas, vacías o defendiendo lo contrario
  de lo que ahora toca.
