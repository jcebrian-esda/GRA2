# Qué queda

Estado a 1 de diciembre de 2026, por la mañana. Lista viva: cuando algo se
cierra, se borra de aquí y se escribe donde le toque.

El juego se recorre entero a pantalla completa, con desplazamiento renderizado
por Unity, iluminación medida, rótulos legibles y el endpoint recogiendo
respuestas reales. Lo que queda es lo que hay entre un juego que funciona y un
instrumento con el que se puede recoger datos.

---

## 1. Lo que queda por tu parte

### 1.1 Elegir la voz

En tu Terminal, no aquí: `say` sólo existe en macOS y yo trabajo en un Linux
dentro de tu máquina.

```
cd ~/GRATest && python3 tools/generar_voz.py --muestras
```

Te lista las voces en español que tenga instalado el Mac y hace una muestra de
cada una en los dos perfiles de la IA: `ia_fuerte` (narrativa) e `ia_suave`
(momentos de menos presencia). Quedan en `data/audio/_muestras/`.

**Hay una sola decisión: la voz de la IA.** Las descripciones de módulo no se
locutan, y el porqué está en `00-accesibilidad.md`: quien no ve el plano las
lee con su propio lector de pantalla, que es mejor que una grabación nuestra.

Si falta `ffmpeg`, el guion lo dice: `brew install ffmpeg`.

**Generar las 36 líneas va después de reescribir la narrativa** (2.3), o habrá
que volver a generarlas. Elegir la voz se puede hacer ya.

### 1.2 Subir los commits pendientes

Los dos repositorios ya existen y Pages sirve el juego en
`https://jcebrian-esda.github.io/GRA2/`. Lo que no puedo hacer yo es el push:
el entorno desde el que trabajo permite clonar y traer, no subir. Así que cada
tanto hay que ejecutar, en tu terminal:

```
sh ~/GRATest/tools/subir.sh
```

Eso sube el juego. El proyecto de Unity es otro repositorio
(`jcebrian-esda/unity`) y se sube aparte desde esa carpeta.

### 1.3 Borrar las filas de prueba

`PRUEBA-01` y `PRUEBA-02` siguen en las dos pestañas de la hoja.

---

## 2. La construcción del juego

Decidido el 1 de diciembre: se construye la experiencia completa antes de
pilotar. El porqué, en `decisiones/2026-12-01-un-juego-no-un-formulario.md`.
El canon narrativo, en `04-narrativa.md`.

En orden, porque cada uno depende del anterior:

### 2.1 La narrativa reescrita

Textos de objetos y registros sobre el canon. Jorge escribe el canon, yo
escribo los textos.

### 2.2 Un objeto de cyborgs en el módulo de personalidad

Pedido por Jorge: que ahí se entienda que la nave la tripulan también máquinas
pensantes. Sin figuras, que no las hay en el kit: un puesto de carga, una pieza
de repuesto, un terminal con dos protocolos.

### 2.3 Repetir la auditoría de accesibilidad

No se ha podido: la descarga del navegador de `playwright` está bloqueada por
red tanto en tu máquina como en mi entorno. Desde tu terminal:

```
cd ~/GRATest && npx playwright install chromium && node tools/auditoria.mjs
```

Las imágenes han cambiado todas, así que conviene repetirla antes del piloto.

---

## 2bis. Lo que queda de antes

- **Las 36 líneas de voz**, en cuanto haya voz elegida (1.1) y la narrativa
  reescrita (2.3). En ese orden, o habrá que regenerarlas.
- **Conectar la narración al motor.** El interruptor de ajustes existe y guarda
  su estado, pero no hay nada que suene: no está construido.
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

1. La narrativa reescrita (2.1) y el objeto de cyborgs (2.2).
2. Regenerar la voz con la narrativa nueva (`--todo --forzar`).
3. Repetir la auditoría (2.3), prueba con VoiceOver y piloto cronometrado.
4. Borrar las filas de prueba (1.3), en cualquier momento.

---

## Cerrado el 1 de diciembre, por la tarde

- **Los recorridos son vídeo a 30 fps.** 1026 fotogramas renderizados, 38
  clips de entre 63 y 164 KB. Tres imágenes por recorrido eran cinco por
  segundo: un pase de diapositivas, no andar. Al quitar los 59 WebP de paso
  que sustituyen, el juego pesa menos que antes.
- **Dos puestos por módulo.** Se cambia al terminar con cada objeto, así que
  la sala se ve distinta cada vez que se vuelve a ella. El puesto vive en la
  sesión: al retomar se sigue donde se estaba.
- **Pisadas, aviso de consola y compuerta**, sintetizados con ffmpeg para no
  depender de licencias ni de que un repositorio siga existiendo. Nivelados
  por pico, con picos distintos a propósito.
- La voz: Mónica, modulación fuerte. Grandpa acentuaba mal las palabras con
  tilde.
- La apertura ya no pinta un cuadro negro sobre el plano.
- Los contenidos opcionales no se locutan: son documentos que el jugador lee.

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
- **El generador de voz locutaba justo lo que estaba prohibido locutar.**
  Recorría el banco de ítems y hacía audio de cada enunciado y cada opción de
  respuesta, que es lo que la decisión del 30 de noviembre prohíbe. Las "91
  líneas" de esta lista eran eso; las de verdad son 36, y sólo de la IA: las
  descripciones de módulo tampoco se locutan, que las lee el lector de pantalla
  del participante.
- **La instrucción del instrumento se presentaba como dicha por la IA**, dentro
  del marco rotulado "IA de a bordo". Estaba en la pantalla correcta y
  atribuida al personaje equivocado. Ahora se pinta fuera de la consola.
- Los logotipos de financiación quedan como están, por decisión de Jorge.
- **El juego dice que es de ordenador.** `00-accesibilidad.md` afirmaba desde
  hacía tiempo que el acceso desde móvil "se detecta y se pide cambiar de
  dispositivo", y no se detectaba: no había una sola línea que lo hiciera. Ya
  la hay. El corte es por ancho de ventana (880 px) y no por aparato, porque
  lo que impide jugar no es tener un teléfono sino que los rótulos no quepan, y
  así el aviso también vale para una ventana encogida y se quita al ensancharla.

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
