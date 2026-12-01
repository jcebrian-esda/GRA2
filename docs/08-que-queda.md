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

## 2. La construcción del juego

Decidido el 1 de diciembre: se construye la experiencia completa antes de
pilotar. El porqué, en `decisiones/2026-12-01-un-juego-no-un-formulario.md`.
El canon narrativo, en `04-narrativa.md`.

En orden, porque cada uno depende del anterior:

### 2.1 El objeto cuenta y luego pregunta

Hoy el objeto enseña su texto narrativo y **debajo, en la misma pantalla,
aparecen los ítems**. Van separados: primero la narrativa del objeto, un botón
de "Responder preguntas", y entonces el test.

No es sólo orden. Mezclar la ficción con el enunciado hace que la ficción se
lea como parte del ítem, y eso es exactamente lo que el estudio no quiere:
cuanto más limpia esté la frontera, más defendible es que los dos formatos
preguntan lo mismo.

Aquí entra también mover la instrucción del BFI-2 a la pantalla del test
(ver `01-instrumentos.md`).

### 2.2 La descripción del módulo como ajuste

Apagada por defecto. Encendida: primero la descripción, al cerrarla la
narrativa, y el botón disponible para releer. Desde el primer módulo.
Ver `00-accesibilidad.md`.

### 2.3 Una sola escena de Unity con los cuatro módulos

Con puertas de verdad (panel animado dentro del marco), para que cruzar una
puerta enseñe lo que hay al otro lado. Ver `02-direccion-visual.md`.

### 2.4 Las posiciones del jugador

Varias por sala, cambiando al terminar con un objeto. Obliga a exportar los
puntos por posición y a ampliar la prueba de cobertura.

### 2.5 Movimiento y sonido

Clip de vídeo por recorrido (decidido el 30 de noviembre), pisadas, cabeceo de
cámara, y el sonido de las puertas. Las reglas del sonido no cambian: detrás de
un ítem no suena nada, ningún sonido es el único canal, y todo respeta el
interruptor de audio.

### 2.6 La narrativa reescrita

Textos de objetos y registros sobre el canon. Jorge escribe el canon, yo
escribo los textos.

### 2.7 Un objeto de cyborgs en el módulo de personalidad

Pedido por Jorge: que ahí se entienda que la nave la tripulan también máquinas
pensantes. Sin figuras, que no las hay en el kit: un puesto de carga, una pieza
de repuesto, un terminal con dos protocolos.

---

## 2bis. Lo que queda de antes

- **Las 91 líneas de voz**, en cuanto haya voz elegida (1.1). Ojo: la narrativa
  se reescribe, así que las voces se generan **después**, o habrá que
  regenerarlas.
- **Cronometrar.** Ya no antes de construir, pero sí en cuanto haya experiencia
  completa. Todo lo de arriba suma minutos y nadie ha medido una partida
  entera.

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
