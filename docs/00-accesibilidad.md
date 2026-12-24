# Accesibilidad

Fecha: 2026-11-28

> Rediseño del 23 de diciembre de 2026: cada sala se ve desde un solo sitio y las
> zonas pulsables están siempre a la vista. Los requisitos de este documento no
> cambian. Sí cambia lo que cuenta de los puntos sobre el plano y de los rótulos
> colgados, que es de la versión anterior. Ver
> `decisiones/2026-12-23-rediseno-de-las-salas.md`.

## Por qué este documento va primero

En este proyecto la accesibilidad no es solo un compromiso con los participantes.
Es un problema de validez de constructo.

Si una persona puntúa bajo porque no distingue dos colores, porque el texto es
demasiado pequeño para leerlo con comodidad o porque la interfaz exige una
destreza que el constructo no contempla, el instrumento no está midiendo
personalidad, autoeficacia creativa o engagement. Está midiendo agudeza visual o
velocidad psicomotora, y lo está haciendo de forma sistemática y correlacionada
con la condición de la persona. Eso es error sistemático, no ruido.

Además, el estudio contrasta equivalencia con la versión tradicional en papel o
formulario. Cualquier barrera que exista en la versión gamificada y no en la
tradicional es, por construcción, una fuente de no equivalencia.

De ahí la pregunta que organiza todo lo demás: **qué canales sensoriales y
motores son esenciales para el constructo y cuáles son accidentales.**

## Esenciales y accidentales

Los tres instrumentos son autoinforme tipo Likert. No hay ni una sola tarea de
ejecución: ni tiempo de reacción, ni patrones visuales, ni fluidez ideativa. El
participante lee un enunciado y marca un punto de una escala.

Por tanto:

**Esencial:** comprender el enunciado en español y poder expresar una posición en
una escala ordenada.

**Accidental:** todo lo demás. La vista, el oído, el ratón, la velocidad, la
destreza, la memoria de pantallas anteriores y la ambientación de ciencia ficción
son vehículos, no requisitos.

Consecuencia directa: **el cien por cien de la medida ocurre en el DOM, como
controles de formulario reales.** Nada que puntúe sucede dentro de un canvas. El
vídeo de Unity es decoración y se puede perder entera sin que el instrumento deje
de funcionar. Un participante que no vea nada recorre los mismos 55 ítems, en el
mismo orden, con las mismas anclas.

## Los cinco canales

### Motor

El juego no tiene movimiento libre. No hay WASD, no hay navegación espacial, no
hay pulsaciones simultáneas ni acciones dependientes del tiempo. El desplazamiento
entre salas es automático y la respuesta se da en reposo.

- Toda la interacción es alcanzable solo con teclado, en orden lógico, con foco
  siempre visible.
- Ninguna acción requiere arrastrar, hacer doble clic ni mantener pulsado.
- Las áreas pulsables de la escala son grandes y están separadas entre sí.
- No hay límite de tiempo en ninguna pantalla. El tiempo se registra, pero nunca
  restringe.
- Se puede pausar en cualquier momento y retomar donde se dejó.

### Visual

- Todo el texto es texto real: seleccionable, redimensionable con el zoom del
  navegador y sensible al tamaño de fuente del sistema. Nada de texto dentro de
  imágenes ni rasterizado en vídeo.
- Contraste mínimo 4.5:1 para texto normal y 3:1 para texto grande y elementos de
  interfaz. La paleta verificada está en `docs/02-direccion-visual.md`.
- **Ningún color transporta información por sí solo.** Estado, selección, error y
  énfasis se señalan además con forma, posición, icono o texto.
- El diseño soporta zoom hasta el 200% sin pérdida de contenido ni scroll
  horizontal.
- Marcado semántico: cada bloque de ítems es un `fieldset` con su `legend`, cada
  escala un grupo de radios con etiquetas asociadas. Un lector de pantalla recorre
  el instrumento sin ayuda nuestra.
- El vídeo no es decorativo sin más: cada escena lleva texto equivalente de lo que
  ocurre, disponible tanto para lectores de pantalla como en el audio.

### Auditivo

- Ninguna información existe solo en sonido. Todo lo que dice la IA está también
  escrito en pantalla.
- La narración y el habla llevan subtítulos sincronizados.
- Los efectos y la música tienen control de volumen independiente y se pueden
  silenciar sin silenciar la narración.

### Cognitivo y lector

- Instrucciones repetibles: siempre hay forma de volver a ver o escuchar la
  instrucción de la escala sin perder las respuestas.
- **Una pregunta por pantalla** en los tres instrumentos (1 de diciembre de
  2026). Reduce la carga de lectura y hace que el foco caiga siempre en el mismo
  sitio, y con lector de pantalla evita recorrer diez `fieldset` para saber
  cuántos quedan: el indicador de progreso dice «pregunta 4 de 10». La ficha
  sociodemográfica sigue agrupada, porque ahí partir siete campos en siete
  pantallas es más trabajo, no menos. Ver `docs/01-instrumentos.md`.
- La instrucción del instrumento acompaña a **todas** las preguntas, no solo a la
  primera, por el mismo motivo por el que en papel encabeza la página.
- Las anclas de la escala están visibles junto a los ítems, no solo al principio
  del bloque. Con tres instrumentos y tres escalas distintas (5, 6 y 7 puntos),
  esto es crítico.
- Un cambio de escala va siempre acompañado de un cambio de sala, para que la
  transición sea inequívoca.
- Sin carga de memoria entre pantallas: nada de lo que se pregunta depende de
  recordar una pantalla anterior.
- Lenguaje llano en todo lo que escribimos nosotros. Los ítems no se tocan.

### Vestibular

El movimiento automático de cámara, al no estar bajo control del participante, es
un detonante clásico de mareo. Por eso:

- Transiciones por corte o fundido, no por desplazamiento continuo.
- Campo de visión conservador y cámara lenta o fija.
- Opción de movimiento reducido que sustituye cualquier escena en movimiento por
  una imagen fija equivalente, respetando además `prefers-reduced-motion` del
  sistema.
- Sin parpadeos ni destellos rápidos.

## El audio

Hay dos públicos distintos y no se atienden con lo mismo.

Quien usa lector de pantalla no necesita nuestra narración para los ítems: su
propio lector se los lee, a su velocidad, con su voz, y puede releer, retroceder y
saltar. Superponer nuestra voz a la suya produce doble locución y hace la
experiencia insoportable.

Nuestra narración sirve a otro grupo: baja visión sin lector de pantalla,
dificultades lectoras, y quien simplemente prefiere escuchar.

Por tanto se construyen las dos cosas y ninguna sustituye a la otra:

1. DOM semántico, que funciona con cualquier tecnología de asistencia.
2. Narración en audio opcional, que narra las transiciones entre escenas, el texto
   del juego, los enunciados y las opciones de respuesta.

Reglas del audio:

- **Grabado, no sintetizado en el navegador.** La síntesis del navegador depende
  del sistema operativo de cada participante, lo que haría variar el estímulo
  auditivo entre sujetos. Se genera una vez con un único motor y se sirven los
  archivos.
- **Es un ajuste, no una puerta.** No se pregunta al entrar si se quiere la
  versión accesible. El audio está disponible siempre y se activa o desactiva en
  cualquier momento. Segregar a los participantes en dos versiones crearía una
  variable entre sujetos no planificada.
- **Las anclas se narran una vez por sala**, al entrar, y después solo el
  enunciado. Con una tecla se repite la escala cuando haga falta. La escala del
  UWES tiene siete anclas con etiqueta y aclaración; leerlas antes de cada uno de
  sus 17 ítems sería insufrible.
- Si se detecta un lector de pantalla activo, la narración no arranca sola.

## El aviso de sonido

Antes del menú hay una pantalla que dice que el juego suena, ofrece entrar con
sonido o sin él, y anuncia que existen opciones de accesibilidad.

Hace tres cosas a la vez y conviene no confundirlas:

1. **Avisa.** Cualquier cosa que arranca con audio tiene que decirlo antes.
2. **Anuncia los ajustes.** Que estén no basta: hay que decir que están, o los
   usa sólo quien ya va buscándolos.
3. **Resuelve el autoplay.** El navegador no deja sonar nada hasta que la
   persona pulsa algo. Ese botón es ese algo, así que el vídeo entra con sonido
   en el mismo clic y no hay que pedirlo otra vez.

**Lo que no es: una puerta a dos versiones del juego.** Esto es importante y es
la línea que separa este aviso de lo que el apartado del audio prohíbe. Las dos
opciones llevan al mismo sitio, lo único que cambia es el sonido ambiente, y se
cambia después desde Accesibilidad. La narración en voz alta es otra cosa y
sigue siendo un ajuste, nunca una pregunta de entrada: preguntar al entrar quién
quiere "la versión accesible" partiría la muestra en dos condiciones que nadie
ha planificado.

La elección se registra (`ajustes.sonidoInicial`). Si acaba habiendo diferencias
entre quien entra con sonido y quien entra sin él, es una variable que está
medida y no una que se nos ha escapado.

## El desplazamiento

Se pulsa un objeto y la cámara va hasta él. Al llegar, se interactúa. Esto no es
un adorno: es lo que hace que la nave se perciba como un sitio por el que uno se
mueve y no como un menú con una imagen de fondo.

Cómo está hecho: cada objeto tiene **dos** renders, el general de la sala y uno
corto tomado desde delante del objeto. Al pulsar, el plano general se acerca al
punto pulsado y, al llegar, entra el plano corto. No es un zoom sobre una imagen
pixelada: son dos encuadres reales, los dos calculados y renderizados por la
misma cámara de Unity.

Las reglas que lo mantienen accesible:

- **Con movimiento reducido no hay desplazamiento.** Se llega y ya. El requisito
  vestibular manda sobre el efecto, siempre.
- **Dura poco más de medio segundo.** Un participante repite esto quince veces;
  lo que la primera vez parece cinematográfico, a la décima es espera.
- **No se pide nada durante el movimiento.** No hay nada que pulsar ni que leer
  mientras dura, así que no penaliza a quien necesite más tiempo.

## La escena es la pantalla

Decidido el 2026-11-30, después de ver el resultado de meter el render en una
columna con el texto debajo. Jorge: *"es feo, cutre, parece una presentación
powerpoint"*. Tenía razón.

La regla, que viene de VASSIP: **lo que se hace en Unity ocupa la pantalla
entera, y la interfaz va encima, anclada a los bordes.** En VASSIP el diálogo
era un `DialoguePanel` pegado al borde inferior, a todo lo ancho. Aquí igual:

- El render ocupa el viewport completo. Ni marco, ni márgenes, ni columna.
- Los objetos interactuables van sobre la imagen, en su sitio.
- El diálogo de la IA es una banda anclada abajo.
- Las preguntas flotan sobre la escena en su consola, con el escenario visible
  alrededor. No debajo de la imagen: encima.

Consecuencia técnica que conviene recordar: el render se encuadra con
`object-fit: cover`, así que recorta, y un porcentaje no cae donde cae el
objeto. Las posiciones se calculan en píxeles desde el rectángulo que la imagen
ocupa de verdad, y se rehacen al cambiar el tamaño de la ventana.

El contraste sigue garantizado por el fondo propio de cada pieza de interfaz,
no por el velo general: la banda lleva su degradado y la consola su fondo al
0.96. Lo que cambió es dónde está el texto, no cuánto contrasta.

## La sala es una imagen, no una lista

Decidido el 2026-11-30. La sala se dibuja como lo que es, un sitio: el plano de
Unity y los objetos encima, cada uno donde está de verdad. Se pulsa sobre la
mesa, sobre la taquilla, sobre la puerta.

**Esto no rebaja la accesibilidad, y conviene entender por qué.** Lo que se
pulsa siguen siendo elementos `<button>` reales, en el orden del guion, con el
mismo nombre accesible que tenían cuando eran una lista. Quien navega con
tabulador los recorre igual y oye lo mismo. Lo único que cambia es dónde están
dibujados. El DOM no ha cambiado; ha cambiado el CSS.

Las reglas que sostienen eso:

- **Los rótulos se ven siempre**, no al pasar el ratón por encima. Lo que sólo
  aparece con el puntero no existe para quien navega con teclado y obliga a
  barrer la imagen a quien no. Un rótulo tapado por otro tampoco se ve, así que
  si alguna sala llega a tener dos que se pisen, se mueve el punto o se acorta
  la etiqueta antes que montar una maquinaria para separarlos.
- **El rótulo dice sólo la etiqueta**, en palabras clave. Antes llevaba una
  segunda línea con la descripción, y no ayudaba a decidir: "Siete campos de su
  expediente" no dice nada que no diga ya el nombre, y donde sí decía algo
  ("Diez preguntas") lo dice mejor el panel al llegar, que ya numera las partes.
- **El nombre accesible dice lo mismo que el rótulo visible, ni más ni menos.**
  Cuando la descripción salió del rótulo, salió también del `aria-label`: si no
  se ve, tampoco se oye. Lo contrario daría a quien usa lector de pantalla una
  información que nadie más tiene, y eso también es una asimetría.
- **El área de pulsación se ajusta al objeto**, con un mínimo de 44 píxeles, que
  es lo que exige WCAG 2.2 para objetivos de puntero.
- **Las coordenadas las calcula la cámara que hizo el render**, proyectando la
  caja del objeto y recortándola contra el cuadro. A ojo serían falsas en cuanto
  se moviese un prop, y un punto mal puesto es un objeto que no se puede pulsar.
- **El rótulo cuelga del centro del punto.** Se probó anclarlo al borde de la
  caja del objeto y salió peor: la caja que exporta Unity es la envolvente
  proyectada y en el vano de la puerta mide media pantalla, así que el rótulo
  acababa a 400 px de lo que nombra, caía dentro de la banda de diálogo y
  tapaba al de al lado. Hicieron falta tres parches para que no quedara peor
  que colgarlo del centro, que es señal de que el cambio no hacía falta. Queda
  anotado para no repetirlo.
- **Ningún objeto puede quedarse sin punto.** Si lo hace, aparece en una lista
  debajo del plano, y hay una prueba de cobertura que lo detecta antes. Pasó una
  vez con la ventanilla del camarote, que caía fuera de cuadro.

## Pantalla de inicio

La pantalla de inicio está **fuera de la ficción**. El juego empieza al pulsar
jugar. Todo lo que es mundo real (consentimiento, ajustes, créditos, contacto)
vive aquí, para que no se confunda nunca con la narrativa. Esto importa sobre todo
para el consentimiento informado: tiene que leerse como lo que es.

De fondo, un vídeo en bucle de la nave, **con su audio**, ocupando la pantalla
entera. La marca y los botones van en una columna a la izquierda, no centrados
sobre el vídeo: es la forma que tenía VASSIP y la que hace que esto se lea como
la puerta de un juego y no como una página con una imagen de fondo.

El sonido del inicio tiene sus propias reglas, distintas de las de la narración:

- Arranca activado, porque es la mitad de lo que hace que entrar al juego
  parezca entrar a un juego, y se apaga con un control visible que está siempre
  ahí, no escondido en un panel. La elección se recuerda.
- **La música es un archivo aparte, no la pista del vídeo.** El `mainmenu.mp4`
  de VASSIP trae una pista de audio vacía, de -91 dB, es decir silencio: el
  sonido de aquel menú lo ponía un AudioSource con `Audio/music.mp3`. Dimos dos
  vueltas a esto comprobando que la pista existía, sin comprobar que sonaba.
  Comprobar que algo está no es comprobar que funciona.
- Los navegadores no dejan reproducir con sonido hasta que la persona toca la
  página. El vídeo arranca **mudo pero en marcha**, que es lo único que un
  navegador permite sin gesto, y el sonido entra solo en cuanto se toca
  cualquier cosa: un clic en cualquier parte, el tabulador, el propio botón de
  jugar. Hasta entonces el control dice "Activar sonido", así que nunca hay un
  silencio inexplicado.
- Pedir el sonido en el mismo instante en que arranca el bucle mudo **cancela la
  reproducción** y deja el vídeo parado en el fotograma fijo. Hay una prueba que
  lo fija, porque es un fallo que no se ve en las herramientas de desarrollo:
  solo aparece en un navegador con su política de autoplay normal.
- Sólo suena en el menú. Al entrar al juego se desvanece y se para: la música
  encima de un lector de pantalla leyendo ítems es exactamente el problema que
  el resto de este documento evita.
- Con movimiento reducido no hay vídeo, y por tanto tampoco audio: queda el
  fotograma fijo.

Sobre esa columna, cuatro botones.

**Jugar.** Entra en la ficción, después del consentimiento. Si queda una partida
a medias en este navegador, aparece además **Continuar**, que vuelve a la sala
donde se dejó. El menú se ve siempre: nunca se entra al juego sin pasar por la
puerta, ni siquiera al recuperar una sesión.

**¿Cómo se juega?** Explica el funcionamiento en pocas frases: el juego te lleva
solo, no hay que moverse ni manejar nada, y lo único que se pide es responder
cuando la nave pregunte. Es distinto del panel de accesibilidad: esto cuenta cómo
funciona, aquello ajusta cómo se presenta. Importa más de lo que parece, porque un
candidato acostumbrado a videojuegos esperará controles y hay que desactivar esa
expectativa antes de empezar.

**Accesibilidad.** Abre el panel de ajustes:

- Narración en audio: activada o desactivada, velocidad y volumen.
- Subtítulos: activados por defecto.
- Movimiento reducido: hereda `prefers-reduced-motion` del sistema.
- Tamaño de texto: normal, grande, muy grande.
- Contraste alto.
- Volúmenes separados de narración, efectos y música.

El panel no vive solo aquí. Es alcanzable **en cualquier momento** de la partida
desde un control persistente. La pantalla de inicio es una puerta más, no la
única.

**Créditos.** No es cortesía, es donde se cumplen las licencias. CC-BY obliga a
atribuir, y sin un sitio donde hacerlo el proyecto las incumple. Cuatro secciones:

1. **Autoría del juego.** Quién lo ha hecho, grupo de investigación, institución y
   financiación si la hay.
2. **Instrumentos de evaluación.** Cita completa de los tres: Soto y John para el
   BFI-2, Carmeli para autoeficacia creativa, Schaufeli y Bakker para el UWES, con
   mención expresa de que se usan bajo permiso para investigación no comercial.
3. **Recursos con licencia abierta.** Autor, obra, fuente y licencia de cada
   asset. **Se genera a partir de `docs/03-licencias-assets.md`**, que pasa así de
   registro interno a fuente de datos de una pantalla del juego. Un asset sin fila
   en el registro no aparece en los créditos y por tanto no puede estar en el
   juego.
4. **Sobre el estudio.** Contacto del investigador responsable y referencia de la
   aprobación ética. Texto aprobado:

   > This research has been approved by the Research Ethics Committee of the
   > Autonomous Community of Aragon (CEICA) with reference number PI23/559.

   En la versión española del juego aparece traducido, conservando el número de
   referencia literal.

### Reglas del vídeo de fondo

Un bucle de vídeo detrás de texto es el punto donde más fácil se rompe el
contraste, porque la luminancia bajo cada botón cambia con cada fotograma.

- **Velo intermedio obligatorio.** Entre el vídeo y la interfaz va una capa oscura
  semitransparente. El contraste se calcula contra el velo, no contra el vídeo, y
  así deja de depender del fotograma.
- Con movimiento reducido activo, o con `prefers-reduced-motion` en el sistema, el
  bucle se sustituye por un fotograma fijo.
- El bucle no arranca con sonido.
- Los botones se dibujan de inmediato. El vídeo entra con un fundido cuando haya
  cargado, y nunca retrasa la interacción.
- Bucle corto y muy comprimido: es lo primero que carga y está delante de todo lo
  demás.

## Los elementos de juego

El juego añade tres mecánicas para que no sea un cuestionario con dibujos detrás.
Las tres están limitadas por dos reglas que no se negocian.

**Ninguna mecánica puntúa.** Los 55 ítems son el instrumento. Una tarea que
contribuyera al resultado sería un instrumento nuevo, sin validar, y acabaría con
el estudio de equivalencia.

**Solo elegir y leer.** Cualquier mecánica que dependa de un sentido excluye a
alguien: un puzle visual deja fuera a quien no ve, uno sonoro a quien no oye, uno
de destreza a quien tiene limitaciones motoras. No hay forma elegante de
esquivarlo. Las únicas mecánicas universalmente accesibles son la elección y el
texto, y de ahí salen las tres.

### La sala es una lista de objetos

Una sala no es una pantalla de preguntas, es un conjunto de objetos con los que
se interactúa. Unos abren preguntas, otros cuentan algo del mundo y uno es la
salida. Los ítems **nunca aparecen solos**: siempre salen de haber elegido un
objeto.

El reparto por salas:

| Sala | Objeto que abre preguntas | Qué contiene |
|---|---|---|
| 1 | Terminal de registro | Los 7 campos del expediente |
| 2 | Tres figuras de la tripulación | 10 ítems cada una |
| 3 | Banco de trabajo | Los 8 de autoeficacia |
| 4 | Cuaderno personal y registro de turnos | 9 y 8 ítems |

Cada objeto motiva su contenido: preguntar por la frecuencia de sentimientos en
el trabajo desde un cuaderno personal tiene sentido, y partir los 30 ítems de
personalidad en tres figuras resuelve el bloque más largo del juego.

**Por qué esto es accesible.** Los objetos son botones reales en una lista. El
tabulador los recorre, y el nombre accesible de cada uno dice qué es, qué
contiene y si ya se visitó: "Figura de astronauta. Diez preguntas. Ya visitado".
Quien no ve recorre la sala exactamente igual que quien ve, y en el mismo orden.
Los que contienen preguntas se distinguen además por un borde lateral, nunca solo
por color.

**La puerta no se habilita** hasta completar los objetos con preguntas de esa
sala, y su etiqueta accesible lo explica en lugar de limitarse a estar
desactivada.

### El orden de los ítems no lo mueve el participante

El participante elige a qué objeto va. Pero **cada objeto entrega el siguiente
tramo en el orden publicado del instrumento**, no un tramo fijo asociado a él.

Esto es psicometría, no capricho: si el orden de presentación variara entre
participantes y la condición de comparación es de orden fijo, cualquier falta de
invarianza podría atribuirse al orden y no al formato. La agencia es real y el
instrumento no se mueve.

Verificado en `tools/prueba-motor.mjs`, que elige las tres figuras en orden
inverso y comprueba que aun así salen los ítems 1-10, 11-20 y 21-30.

### Progreso diegético

La ficha de tripulante se reconstruye según se avanza: 20, 65, 80 y 100 por
ciento. Se anuncia en texto y en audio.

Depende de **cuánto se ha avanzado, nunca de las respuestas**. No es evaluación
encubierta.

La luz de alarma **no** es indicador de progreso. Es un momento dramático único al
principio: se enciende al anunciar la anomalía y se apaga antes de la primera
pregunta.

### Contenido opcional

Diarios de a bordo, la mesa de instrumentos, la ventana de observación. Textos
breves que reparten el trasfondo de la misión. Opcionales, saltables, no bloquean
nada. Quien quiere mundo lo tiene y quien quiere acabar acaba.

### Lo que se descartó, y por qué

**Puzles, aunque no puntúen.** Algo que se puede fallar reintroduce la sensación
de ser evaluado por capacidad, que es el encuadre que el guion quita
deliberadamente.

**Que la IA comente el ritmo del participante.** Si le dices a alguien que va
rápido, cambia el ritmo, y el tiempo por ítem es una variable del estudio.

**Cualquier límite de tiempo.** Ya prohibido en el canal motor de este documento.

### Se registra

Lo opcional forma parte de lo que el estudio manipula, así que se registra: qué
contenidos abrió, cuántos, cuánto tiempo les dedicó y en qué orden pulsó. Si
aparecen diferencias entre formatos, hay que poder mirar si se concentran en quien
se implicó con el juego.

## Variables a registrar

Estas decisiones cambian el tiempo de exposición y la experiencia, así que son
datos del estudio, no detalles de implementación:

- Estado del audio y cada cambio durante la sesión.
- Movimiento reducido activo o no.
- Tipo de dispositivo y tamaño de ventana.
- Zoom del navegador, si es detectable.
- Tiempo por ítem y por sala.
- Uso de la función de repetir instrucciones.

## Alcance y criterios de exclusión

Lo que este diseño cubre: ceguera y baja visión, daltonismo, sordera e hipoacusia,
limitaciones motoras compatibles con el uso de teclado, dificultades lectoras, y
sensibilidad al movimiento.

Lo que no cubre y se declara abiertamente:

- Los tres instrumentos exigen comprensión lectora de español adulto. No hay
  versión en lectura fácil, porque alterar la redacción de los ítems anularía la
  validación.
- El UWES pregunta por el trabajo actual, así que los participantes deben estar
  empleados. Esto se filtra en el reclutamiento.
- El juego se juega desde ordenador, con navegador web. Por debajo de 880 px de
  ancho de ventana se muestra un aviso que tapa el juego y pide abrirlo en un
  ordenador o ensanchar la ventana. El corte es por **ancho**, no por aparato:
  olfatear el `userAgent` se equivoca en las dos direcciones, y lo que impide
  jugar no es tener un teléfono sino que los rótulos no quepan. Dicho así, el
  aviso también es cierto para una ventana de escritorio encogida, y se quita
  solo al ensancharla. Lo defiende `tools/prueba-ancho.mjs`.

  Hasta el 1 de diciembre este punto decía que la detección existía, y no
  existía: no había una sola línea que la hiciera. Queda anotado porque el
  error es de los peores que puede tener un documento, que el siguiente en
  leerlo se fíe.

## Nivel de conformidad

Referencia objetivo: WCAG 2.2 nivel AA en toda la capa de interacción. La capa de
vídeo se trata como contenido decorativo con alternativa textual equivalente.

Verificación mínima antes de recoger datos: recorrido completo del instrumento
solo con teclado, recorrido completo con un lector de pantalla real, y
comprobación de contraste de toda la paleta.


## La auditoría automática (30 de noviembre de 2026)

`tools/auditoria.mjs` recorre el juego entero en un navegador de verdad y
comprueba lo que sólo existe una vez maquetado. Las pruebas de `prueba-*.mjs`
corren en jsdom, que no tiene maquetación: sirven para la lógica, no para saber
si algo se ve.

```sh
npx playwright install chromium      # una vez
sh tools/servir.sh &                 # o cualquier servidor estático
node tools/auditoria.mjs
```

Comprueba contraste (1.4.3) midiendo el píxel real que hay debajo de cada texto,
tamaño de objetivo de puntero (2.5.8), nombre accesible de cada elemento
interactivo (4.1.2), etiqueta de cada campo (3.3.2), estructura de encabezados
(1.3.1) y que el foco no entre en nada invisible (2.4.3).

**Lo que encontró en la primera pasada, y está corregido:**

- El campo de texto y el de número **no tenían nombre accesible**. La `<legend>`
  nombra al grupo, no al campo, así que un lector de pantalla anunciaba "cuadro
  de edición" y nada más. Pasaba justo en el campo del identificador, que
  rellena todo el mundo. Ahora llevan `aria-labelledby` a la leyenda.
- Tres objetivos por debajo de 44 px: el deslizador del volumen (129×16), el
  desplegable del tamaño de texto (130×27) y el botón de sonido (185×42).
- `.btn` tenía `background: transparent`, así que un botón sobre el render tenía
  el contraste que le tocase en suerte: "Volver al módulo" daba 2,69:1 sobre una
  zona clara. Ahora lleva fondo propio y la razón no depende de dónde caiga.
- Créditos saltaba de `h1` a `h3`.

**Lo que la herramienta NO garantiza.** La comprobación de "el tabulador llega a
todo" da falsos positivos que no he sabido quitar: el recorrido simulado se
corta antes de tiempo en pantallas donde el foco entra en un contenedor
intermedio. Sale como aviso, no como incumplimiento, porque un aviso que grita
en falso enseña a no mirar los avisos.

Comprobado a mano, que es lo que vale mientras tanto: en el consentimiento el
foco queda atrapado en el diálogo y pasa por los dos botones; en la sala, al
botón de Accesibilidad se llega a la sexta pulsación hacia delante y a la
tercera hacia atrás.

**Y lo que ninguna herramienta puede decir.** Que los nombres existan no
significa que se entiendan. Eso sólo lo dice recorrer el juego con el lector de
pantalla encendido y los ojos cerrados.


## Narración en voz alta y lectores de pantalla

Decisión del 30 de noviembre: **la narración en voz alta es sólo para la IA de
a bordo, no para los enunciados ni las opciones de respuesta.**

Eso resuelve la mitad del problema. La otra mitad es la pregunta que hay que
responder antes de grabar nada: si alguien usa un lector de pantalla, ¿se le
solapa con la voz del juego?

**Sí, y no hay forma de evitarlo detectando nada.** No existe manera fiable de
saber desde una página si hay un lector de pantalla activo, y los intentos que
existen son huellas digitales encubiertas: en un estudio con comité de ética
detrás, eso no se hace.

Lo que sí se puede hacer, y es lo que corresponde:

- **No nace apagada: se pregunta en la puerta.** Corregido el 1 de diciembre,
  a propuesta de Jorge. Ver abajo.
- **El interruptor dice para quién es.** No "Leer en voz alta" a secas, sino
  algo que deje claro que no hace falta si ya se usa un lector de pantalla.
- **Nunca es el único canal.** Todo lo que diga la voz está en el DOM como
  texto, así que el lector de pantalla llega a lo mismo por su cuenta.

### Por qué no nace apagada (1 de diciembre)

La versión anterior de este documento decía que la narración nacía apagada, y
el motivo era bueno: a quien usa lector de pantalla no se le puede soltar una
segunda voz encima sin avisar, y menos obligarle a buscar el botón que la calla
mientras las dos hablan.

Jorge señaló lo que ese razonamiento no miraba: **apagada significa que casi
nadie la oye**, porque casi nadie abre el panel de accesibilidad. Y entonces la
narración no existe como parte de la experiencia, con lo que grabarla es
trabajo tirado y, peor, la condición gamificada pierde un canal que se suponía
que tenía.

Las dos cosas se arreglan a la vez preguntándolo en la puerta, que es algo que
el juego ya hacía por otro motivo: la primera pantalla pregunta si se entra con
sonido o sin él, porque el navegador exige un gesto antes de dejar sonar nada.
La narración sigue ahora esa elección. Eso cumple las tres condiciones que
hacían falta:

1. La elección es **explícita**, no un valor por defecto que nadie ve.
2. Se toma **antes de que suene nada**, así que no hay emboscada posible.
3. La pantalla **dice que el sonido incluye una voz** y avisa a quien use
   lector de pantalla de que entre sin sonido, con ese botón justo al lado y no
   escondido tras un menú.

Se cambia en cualquier momento desde Accesibilidad, y al retomar una partida el
panel refleja lo elegido en vez de sus valores de fábrica, que era otro fallo:
quien apagase la voz y volviese al día siguiente veía el panel diciendo que
estaba encendida mientras seguía callada.

La elección queda registrada (`ajustes.sonidoInicial`), así que al analizar se
sabrá qué proporción de participantes oyó la narración, que es mejor dato que
"casi ninguno".

Para quién es la narración entonces: baja visión sin lector de pantalla,
dificultades de lectura, cansancio visual, o simple preferencia. No es un
sustituto del lector de pantalla y no debe presentarse como tal.

### Qué se locuta, exactamente (1 de diciembre)

La decisión estaba escrita y el generador hacía lo contrario: recorría el banco
de ítems y locutaba cada enunciado y cada opción de respuesta. Las "91 líneas"
que figuraban en la lista de tareas eran eso. Corregido.

**Se locuta una sola cosa: los diálogos de la IA de a bordo.** Apertura,
entrada a cada módulo, presentación de cada objeto, contenidos opcionales y sus
avisos propios, como que cambia la escala de respuesta. Son **36 líneas**.

No se locuta nada más. En concreto:

- Los enunciados de los ítems ni sus opciones.
- Las instrucciones de los instrumentos, que son texto del instrumento y no de
  la ficción. Ver `01-instrumentos.md`.
- **Las descripciones espaciales de los módulos.** Esto se intentó meter el
  1 de diciembre por la mañana y Jorge lo paró, con razón: contradecía el
  argumento que este mismo documento ya daba. Quien no ve el plano pulsa el
  botón, sale el texto, y lo lee su propio lector de pantalla. Grabarlas sería
  darle una versión peor de la que ya tiene: más lenta, sin poder releer a su
  ritmo, y chocando con su lector si lo lleva encendido. El texto no es el
  sustituto pobre del audio; aquí es al revés.
- Las líneas de fuera de ficción del cierre, que no las dice la IA sino el
  estudio.

El selector no es una lista aparte sino el propio guion: lleva `voz` lo que
dice la IA, y lleva `origen: "instrumento"` lo que es del instrumento. Dos
listas que mantener sincronizadas es como el generador acabó locutando ítems
sin que nadie se diera cuenta. Las que llevan voz y no se locutan, el generador
las nombra al terminar, para que no desaparezcan en silencio.

Una sola voz, entonces, y dos perfiles de procesado para los dos momentos de
la IA. Los dos acaban normalizados al mismo volumen: hasta hoy sólo se
normalizaba uno, y la voz de la IA salía entre 14 y 20 dB por debajo, lo que
habría obligado a tocar el control de volumen a quien más depende del audio.

Falta todavía lo que suena: el interruptor de ajustes existe y guarda su
estado, pero **no hay reproducción construida**. Elegir la voz es el primero de
tres pasos; después van generar los archivos y conectarlos al motor.

### La descripción del módulo (corregido el 30 de noviembre)

Aquí me equivoqué y Jorge tenía razón. Sostuve que este juego no necesitaba
audiodescripción porque "todo está en el DOM". Es falso: lo que estaba en el
DOM era el **nombre** de cada objeto, no **dónde** está. Que el terminal queda a
la izquierda, que el vano está al fondo, que a la derecha corre una mesa larga
y que la columna de la izquierda es lo único cálido del módulo: eso sólo estaba
en la imagen, y el render se servía con `alt=""`, es decir, declarado
decorativo. No lo es.

Quien juega sin ver tenía una lista de botones; quien juega viendo tenía una
nave. Eso no es sólo peor experiencia: en un estudio que compara formatos y que
se declara accesible desde el diseño, es una diferencia de experiencia según la
discapacidad.

Lo que hay ahora:

- **El render lleva `alt`** con la descripción corta del módulo.
- **Cada sala tiene una descripción larga**, espacial, en `guion-es.json`: qué
  hay a la izquierda, qué al fondo, a qué altura está cada cosa.
- **Un ajuste de accesibilidad, "Describir el módulo".** Corregido el
  1 de diciembre. Nace apagado. Mientras está apagado no hay botón ni
  descripción, porque a quien ve el plano no le aporta nada y le alarga la
  partida. Cuando se enciende, aparece desde el primer módulo y en todos.
- **Con el ajuste encendido, el orden es: primero la descripción, después la
  narrativa.** Al entrar en un módulo se da la descripción espacial; al
  cerrarla, aparece lo que dice la IA. El botón sigue disponible para releerla.

  **Esto corrige un fallo que señaló Jorge el 1 de diciembre.** La primera
  versión hacía que la descripción **sustituyera** a lo que dice la IA en la
  misma banda. O sea: quien necesitaba la descripción perdía las instrucciones.
  Las dos cosas competían por el mismo sitio en vez de convivir, y la que
  perdía era siempre la de quien no ve.
- La narración en voz alta, cuando esté, lee también esa descripción.

Entregarlo como texto y no como pista de audio no es un atajo: es mejor. Lo lee
el lector de pantalla del participante, a su velocidad y con su voz, se puede
releer, y no se solapa con nada.

### Lo que esto destapó

Al escribir las descripciones hubo que mirar los cuatro planos de cerca, y
apareció que `pertenencias` decía "un bulto cubierto con una lona" cuando en el
render hay una caja metálica rígida: la lona se sustituyó hace tiempo por
salirse de la paleta y el texto se quedó. Para quien ve el plano es un detalle;
para quien depende del texto es información falsa sobre lo único que tiene.

Regla que se queda: **cuando cambie un objeto del plano, se revisa su texto en
el guion.** Nadie lo habría notado mientras nadie dependiera del texto.

---

## Los efectos de sonido (1 de diciembre)

> **Pisadas, al 24 de diciembre.** Se quitaron el 1 de diciembre por repetitivas y
> han vuelto sólo en los trayectos entre salas, a petición de Jorge. Van en la pista
> de audio de cada vídeo, una por paso de la cámara y todas distintas. Siguen el
> interruptor de sonido y callan al saltar el vídeo. No llevan información: lo que
> dicen ya se ve. La compuerta de esos trayectos va en la misma pista. Se generan con `tools/blender/pisadas.py`.

Pisadas durante el recorrido, un aviso de consola al abrir un objeto y el
servomotor de la compuerta. Tres reglas, las mismas de siempre:

- **Detrás de una pantalla de ítems no suena nada.** Donde se mide, no se
  decora. Un ruido mientras alguien decide cuánto se parece a una frase es una
  variable que el estudio no controla, y afectaría sólo a la condición
  gamificada.
- **Ningún sonido es el único canal.** Todos acompañan algo que ya se ve: la
  pisada va con el recorrido, el aviso con el objeto abriéndose, la compuerta
  con la puerta subiendo. Quien no los oiga no se pierde información.
- **Siguen el interruptor de sonido que se elige en la puerta**, el mismo que
  la música. No se inventa un segundo interruptor para lo mismo.

Están **sintetizados**, no descargados, y eso no es un atajo:

- Lo descargado obliga a atribuir, a revisar condiciones y a confiar en que el
  repositorio de origen siga ahí dentro de dos años. Esto se regenera desde
  `tools/generar_sonidos.py`.
- Este documento pide que el estímulo sea idéntico para todos los
  participantes. Un archivo generado una vez y servido como archivo lo cumple
  sin depender del sistema de nadie.
- Son sonidos de nave: pisadas sobre metal, servomotores y avisos de consola.
  Eso es ruido filtrado y tonos, que es justo lo que ffmpeg sabe hacer.

Dos decisiones de nivelado que se tomaron midiendo:

**Por pico, no por sonoridad media.** `loudnorm` mide sonoridad integrada, y
en un golpe de 0,26 segundos casi todo es la cola muda, que arrastra la media
hacia abajo. Normalizados "igual" los cuatro, la puerta salía entre 9 y 15 dB
por encima de las pisadas.

**Y con picos distintos a propósito:** la pisada a -20 dBFS, el aviso a -18 y
la compuerta a -15. Una pisada suena dos o tres veces por recorrido y tiene
que quedar debajo; la compuerta pasa una vez por módulo y es un
acontecimiento.

### Un sonido por objeto (1 de diciembre, idea de Jorge)

Cada objeto interactuable suena a lo que es. El motivo no es adorno: si todo
suena igual, el jugador aprende que el sonido significa "he pulsado"; si cada
cosa suena a lo suyo, aprende que significa "he abierto una taquilla".

Dieciséis sonidos sueltos sin parentesco harían que la nave sonase a
juguetería, así que se construyen por familias y sólo cambia el tono y la
duración dentro de cada una: terminales y registros, contenedores con cierre,
cosas que se tocan con la mano, cristal, y mecanismo. Los tres registros de a
bordo suenan parecidos entre sí, como debe ser, pero no idénticos.

Dos cosas que esto no puede romper:

- **El sonido no es el único canal.** Nadie necesita oírlo para saber qué ha
  abierto: ahí están el rótulo y lo que dice la IA.
- **Todos salen al mismo pico.** Que un objeto suene más fuerte que otro sería
  empujar al participante hacia unos ítems y no hacia otros.

Si a un objeto le faltara su archivo, suena el genérico, en vez de dejar un
hueco de silencio justo donde los demás responden.

El clip del recorrido va **mudo**, y las pisadas se disparan aparte. Si el
sonido fuese dentro del vídeo, apagarlo obligaría a recodificar los treinta y
ocho archivos.

---

## La apertura por bloques y la pantalla del resultado (1 de diciembre)

Dos cambios pedidos por Jorge el 1 de diciembre por la tarde, con sus límites.

### La apertura

Las seis líneas de apertura dejan de salir juntas en un cuadro superpuesto y
pasan a mostrarse **una cada vez** en la banda inferior, con una flecha para
avanzar. Tres cosas que no hace, y por qué:

- **No escribe las letras una a una.** Un efecto de máquina de escribir impide
  que un lector de pantalla lea el texto y no deja controlar el ritmo. El
  bloque aparece entero; lo que se escalona son los bloques.
- **No avanza solo pasado un tiempo.** Quien lee despacio no tiene que correr y
  quien ya lo ha leído no tiene que esperar. No hay temporizador en el código y
  `tools/prueba-apertura.mjs` lo comprueba.
- **No espera a que acabe el audio para dejar avanzar.** La narración nace
  apagada, así que la mayoría recorrerá esto en silencio; y quien la tenga
  encendida manda sobre ella y no al revés.

La flecha va aparte del texto y marcada `aria-hidden`: el nombre accesible del
botón sigue siendo "Siguiente" o "Continuar". Un botón que se llamase "→" no
dice nada a quien lo oye.

Cuesta cinco pulsaciones más que antes. Va en la cuenta de la duración, que
sigue sin medirse en una partida entera.

### La pantalla del resultado

La clasificación pasa a tener pantalla propia, detrás de un botón "Ver
resultado".

**El aviso de que es ficción y de que se asigna al azar va en esa misma
pantalla**, debajo de la clasificación y antes del botón de enviar. No en una
posterior: quien cerrase la pestaña después de leer "organismo no identificado"
se iría creyendo que el juego le ha dicho algo sobre sí mismo, y ese texto
existe exactamente para que eso no pase. Darle al veredicto pantalla propia y
tensión dramática hace el aviso más necesario, no menos.

El aviso no lleva marco de consola ni rótulo de personaje, a propósito: lo que
dice es que lo anterior era ficción, y decirlo con la misma cara de la ficción
se desmentiría solo.

`tools/prueba-motor.mjs` comprueba las tres cosas: que el aviso está, que dice
que es al azar, y que va **antes** del botón de enviar.

---

## Dos hallazgos del 1 de diciembre

### El rótulo se mide en rem y se coloca en fracciones

Los rótulos de los objetos se dimensionan en `rem`, que es una medida absoluta,
mientras que su posición es una fracción de la imagen. Cuanto más estrecha la
pantalla, mayor la porción del cuadro que ocupa cada rótulo, hasta que se pisan
unos a otros.

Medido antes de tocar nada: nueve parejas solapadas a 390 px en las cuatro
salas, dos a 1280 px. Acortados a palabras clave, el solape desaparece a partir
de 880 px.

Eso cierra el asunto, porque por debajo de 880 px el juego no se juega: lo tapa
el aviso del punto anterior. No hace falta que los rótulos quepan en un móvil,
hace falta que no se juegue en un móvil, que es lo que estaba decidido desde el
principio y lo que el código no hacía.

`tools/prueba-rotulos.mjs` comprueba que caben en los dos anchos que el juego
acepta, y lee el tamaño del propio CSS en vez de llevarlo escrito aparte.

### El nombre accesible dice lo que se ve, y eso corta por los dos lados

La regla es que quien escucha oiga lo mismo que los demás leen. Se aplicó en
una dirección y no en la otra.

Sobre la imagen, el rótulo es sólo la etiqueta, así que el nombre accesible es
sólo la etiqueta: decir más daría a quien usa lector de pantalla información
que nadie tiene.

En la vista de lista pasaba lo contrario y pasó desapercibido un tiempo: ahí la
descripción **sí** está en pantalla, debajo de la etiqueta, pero iba marcada
`aria-hidden` y no la sustituía nada. Quien veía leía dos líneas y quien
escuchaba oía una. `nombreDe(o, enPantalla)` distingue ahora las dos vistas.

La lección, para no repetirla: `aria-hidden` sobre algo visible sólo es
correcto si otra cosa lo dice. Marcarlo y no sustituirlo es quitar información,
no evitar duplicarla.


## Auditoría del 1 de diciembre de 2026, en navegador

`cdn.playwright.dev` está bloqueado por política de red, en la máquina de Jorge
y en el entorno de Claude, así que `tools/auditoria.mjs` no se pudo ejecutar: no
hay forma de instalar el navegador que necesita. En su lugar se escribió
`tools/auditoria-navegador.js`, que se inyecta en un navegador de verdad (el
integrado de Claude) y comprueba lo mismo salvo en un punto.

Lo que cambia es el contraste. La de Playwright mide el píxel real que hay
debajo de cada letra, en una captura con todo el texto en transparente. Ésta
compone las capas que declara el CSS: colores, alfas y las paradas de los
degradados. Donde debajo hay una foto (el render), no inventa un número: calcula
con negro y con blanco debajo, que son los dos extremos posibles, y sólo avisa
si las dos discrepan. **La de Playwright sigue siendo la buena**; ésta es el
sustituto honrado mientras la descarga esté bloqueada.

Recorrido: 18 pantallas (portada, menú, los tres paneles, consentimiento,
introducción, las cuatro salas, presentación de objeto, cinco pantallas de
preguntas, cierre). 379 comprobaciones.

Encontró **tres incumplimientos, los tres en el panel de Accesibilidad**:

- 2.5.8 objetivo: las casillas "Contraste alto", "Describir cada módulo" y
  "Movimiento reducido" medían 369x31. Se pulsan por su etiqueta, y la etiqueta
  de una sola línea no llegaba a 44 px de alto. Las de dos líneas sí, que es por
  lo que la auditoría del 30 de noviembre no las vio: entonces se arreglaron el
  deslizador y el desplegable, y las casillas quedaron fuera.
- Y seis avisos 2.4.7: los controles de ese mismo panel no tenían marca de foco
  propia y se quedaban con el anillo del navegador. Se ve, así que no es un
  incumplimiento, pero dejaba dos formas distintas de decir "estás aquí" dentro
  del mismo panel.

Corregido lo uno y lo otro: `#ajustes label` con `min-height: 44px` y
`#ajustes input:focus-visible` con la misma marca que el resto. Repetida sobre
el panel: 39 comprobaciones, cero y cero.

Dos avisos que salieron y **no** son fallos, anotados para que no se vuelvan a
investigar:

- `element.focus()` por código no dispara `:focus-visible` en Chrome para un
  botón, así que medir el estilo después de enfocar da "no marca el foco" en
  todo. La comprobación mira el CSS, no el estilo calculado.
- En Chrome moderno toda regla CSS tiene `cssRules` (vacía) por el anidamiento,
  así que recorrer las hojas con `if (r.cssRules) recurre` se salta todas las
  reglas. Primero la regla, después los hijos.

Pendiente, y no lo sustituye nada de esto: **el recorrido con VoiceOver**.
