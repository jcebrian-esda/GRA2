# Qué queda

Estado a 30 de noviembre de 2026, por la tarde. Lista viva: cuando algo se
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

### 1.3 Publicar en GitHub

Repositorio público, ya sin nada que lo bloquee. Falta decidir cómo: instalar
`gh` y entrar con tu cuenta, o crear el repositorio vacío y pasar la URL.

Dos cosas que decidir al publicar: que el proyecto de Unity es **otro**
repositorio (125 MB), y que si el juego se sirve con Pages, la URL del endpoint
queda pública de hecho. En realidad ya lo está, porque cualquiera que abra las
herramientas del navegador la ve, pero conviene pensar cómo filtrarías
respuestas falsas antes de abrir la recogida.

### 1.4 Borrar las filas de prueba

`PRUEBA-01` y `PRUEBA-02` siguen en las dos pestañas de la hoja.

---

## 2. Lo que puedo hacer yo

### 2.1 Efectos de sonido

Empiezan en la primera sala, no antes, para que no se solapen con la música del
menú. Ya hay criterio de procedencia (Pixabay con atribución, como la música),
así que dejan de estar bloqueados. Tres reglas:

1. **Detrás de un ítem no suena nada.** La misma regla que la luz en
   movimiento. Pisadas al viajar, sí; un sonido al pulsar un objeto, sí.
   Ojo: dentro de las salas también hay ítems, así que "empezar en la primera
   sala" no basta por sí solo.
2. **Ningún sonido puede ser el único canal.** Todo sonido duplica algo que ya
   se ve.
3. **Respetan el interruptor de audio** que ya existe.

### 2.2 Las 91 líneas de voz

En cuanto haya voz elegida (1.1).

---

### 2.3 La fluidez del desplazamiento

Jorge lo nota a ojo y tiene razón: salta. No es un defecto, es aritmética. El
viaje son cinco imágenes (el plano general, tres pasos y el primer plano) en
unos 620 ms, o sea **unas ocho imágenes por segundo**. El cine va a 24. A ocho
se percibe el movimiento, pero a saltos.

Lo que se puede hacer, de menos a más trabajo:

1. **Decodificar antes de pintar.** Parte del tirón puede no ser el número de
   fotogramas sino el momento del repintado: cambiar `img.src` por una imagen
   que todavía no está decodificada produce un parón. Ya se precargan, pero no
   se espera a `decode()`. Es barato y hay que probarlo primero, porque si el
   problema es ese, lo demás sobra.
2. **Fundido entre fotogramas.** Encadenar en vez de cortar disimula los
   huecos sin añadir ni una imagen. Barato, parcial.
3. **Un clip de vídeo corto por objeto, en lugar de los tres pasos.**
   **Decidido el 2026-11-30: esta es la vía.** Se prueban antes la 1 y la 2
   porque son baratas y pueden bastar, pero el objetivo es el clip. Es la
   respuesta técnicamente correcta y además la más ligera: un códec de vídeo
   comprime la redundancia entre fotogramas, que es justo lo que tienen estas
   secuencias, mientras que las imágenes sueltas no comparten nada. Llegar a
   24 fps con imágenes sueltas serían unos 285 archivos y entre 8 y 26 MB;
   diecinueve clips de medio segundo caben en unos 3 MB.

**Ojo con el 3, porque contradice una regla escrita.** En la dirección visual
pone que las escenas se renderizan a imágenes y no a vídeo, y eso se decidió
por la accesibilidad: lo que se ve tiene que estar en el DOM. Pero esa regla
es sobre **las salas**, que son contenido. El tránsito hacia un objeto es una
transición, no contenido: no se mide nada en él, y con movimiento reducido ya
se salta entero. Si se hace, hay que escribirlo ahí para que la regla no quede
diciendo algo que ya no es cierto.

Lo que NO es la respuesta es compilar el juego en Unity WebGL. Eso sacaría el
contenido del DOM y se llevaría por delante toda la accesibilidad, que es el
fundamento del proyecto.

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

1. Voz (1.1), que desbloquea las 91 líneas.
2. Publicar en GitHub (1.3).
3. Efectos de sonido (2.1).
4. Prueba con VoiceOver.
5. Piloto cronometrado.
6. Logotipos (1.2), que puede ir en cualquier momento.

---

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
