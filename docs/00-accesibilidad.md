# Accesibilidad

Fecha: 2026-11-28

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
- El juego se juega desde ordenador. El acceso desde móvil o tableta se detecta y
  se pide cambiar de dispositivo.

## Nivel de conformidad

Referencia objetivo: WCAG 2.2 nivel AA en toda la capa de interacción. La capa de
vídeo se trata como contenido decorativo con alternativa textual equivalente.

Verificación mínima antes de recoger datos: recorrido completo del instrumento
solo con teclado, recorrido completo con un lector de pantalla real, y
comprobación de contraste de toda la paleta.
