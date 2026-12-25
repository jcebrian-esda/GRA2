# Instrumentos

Fecha: 2026-11-29

Este documento recoge los **metadatos** de los tres instrumentos: estructura,
escalas, anclas, corrección y titularidad. El texto de los ítems **no está aquí**:
vive en `data/items/`, fuera del control de versiones, porque tiene derechos de
autor de tres titulares distintos.

## Resumen

| Instrumento | Ítems | Puntos | Tipo de escala |
|---|---|---|---|
| Sociodemográficos | 7 | varios | — |
| BFI-2-S | 30 | 5 | Acuerdo |
| Autoeficacia creativa (Carmeli) | 8 | 6 | Acuerdo |
| UWES | 17 | 7 (0 a 6) | Frecuencia |

Total de ítems Likert: 55.

Tres escalas distintas implica que el motor no puede tener las anclas escritas en
el código. Van en los datos de cada instrumento, y cada cambio de escala coincide
con un cambio de sala para que la transición sea inequívoca.

## BFI-2-S

**Fuente:** Soto, C. J., y John, O. P. (2017). The next Big Five Inventory
(BFI-2). *Journal of Personality and Social Psychology, 113*(1), 117-143.
Versión española del formulario oficial del laboratorio de personalidad.

**Anclas verificadas** contra el formulario oficial en español el 2026-11-29:

| Valor | Etiqueta |
|---|---|
| 1 | Muy en desacuerdo |
| 2 | Algo en desacuerdo |
| 3 | Neutral, sin opinión |
| 4 | Algo de acuerdo |
| 5 | Muy de acuerdo |

**Corrección por dominios** (R indica ítem inverso):

- Extraversión: 1R, 6, 11, 16, 21R, 26R
- Amabilidad: 2, 7R, 12, 17R, 22, 27R
- Responsabilidad: 3R, 8R, 13, 18, 23, 28R
- Inestabilidad emocional: 4, 9, 14R, 19R, 24R, 29
- Apertura: 5, 10R, 15, 20R, 25, 30R

Seis ítems por dominio. El documento de origen decía doce, que corresponde al
BFI-2 largo de 60 ítems y es un error de copia.

**Discrepancia detectada y corregida.** La primera versión del juego (VASSIP) usó
"Neutral" en el punto 3, en lugar de "Neutral, sin opinión". La etiqueta validada
incluye la coletilla, que autoriza explícitamente a marcar el centro por ausencia
de opinión. Se adopta la versión oficial.

## Autoeficacia creativa (Carmeli)

8 ítems, escala de acuerdo de 6 puntos, sin punto medio:

| Valor | Etiqueta |
|---|---|
| 1 | Muy en desacuerdo |
| 2 | Bastante en desacuerdo |
| 3 | Algo en desacuerdo |
| 4 | Algo de acuerdo |
| 5 | Bastante de acuerdo |
| 6 | Muy de acuerdo |

## UWES

**Fuente:** Schaufeli y Bakker (2003), versión española. 17 ítems, escala de
frecuencia de 7 puntos de 0 a 6.

Subescalas: vigor (VI), dedicación (DE) y absorción (AB). La versión abreviada
UWES-9 está marcada en el documento de origen; se usa la de 17 porque permite
contrastar mejor la invarianza con tres factores.

Cada punto de la escala lleva etiqueta y aclaración de frecuencia. Para el audio,
las anclas se narran una vez al entrar en la sala y después solo el enunciado, con
una tecla para repetirlas. Narrarlas antes de cada uno de los 17 ítems sería
insufrible.

## Regla de adaptación de instrucciones

Las instrucciones originales son de administración en papel y dicen que se
**escriba el número** al lado de cada frase. En una interfaz de clic eso no tiene
sentido.

Se adapta únicamente el verbo de respuesta ("marque" o "seleccione" en lugar de
"escriba el número"). Todo lo demás se mantiene literal: el ejemplo, el encuadre y
el resto del texto.

Y lo importante: **la condición de control usa exactamente la misma instrucción
adaptada.** Si la versión gamificada dice "marque" y la tradicional dice "escriba",
has introducido una diferencia entre condiciones que no querías. La paridad manda.

## Formato del banco de ítems

El banco vive en `data/items/es-v1.json`, **fuera de git**. Estructura:

```
{
  "version", "idioma", "fecha",
  "escalas": {
    "<id>": {
      "puntos": [ { "valor", "etiqueta", "aclaracion"? } ],
      "fuenteAnclas": "de dónde salen estas etiquetas"
    }
  },
  "bloques": [
    {
      "id", "instrumento", "sala", "escala",
      "tramos"?: [[1,10],[11,20],[21,30]],
      "raiz"?: "tronco común a todos los ítems del bloque",
      "items": [ { "id", "numero", "enunciado", "inverso", ... } ]
    }
  ]
}
```

Decisiones de formato y por qué:

- **Las anclas viven en la escala, no en el código.** Es lo que permite tener de 5,
  6 y 7 puntos sin tocar el motor, y lo que hará que añadir un cuarto instrumento
  sea editar un archivo de datos.
- **`fuenteAnclas` es obligatorio.** Cada juego de etiquetas declara de dónde sale.
  Si alguien pregunta por qué el punto medio del BFI-2 dice lo que dice, la
  respuesta está en el propio dato.
- **`inverso` viaja con el ítem**, no en una tabla aparte. La corrección se deduce
  del banco.
- **`tramos`** parte el BFI-2-S en tres grupos de diez dentro de la misma sala y la
  misma escala: reparte qué ítems le tocan a cada objeto y en qué orden. Lo que
  no hace es decidir cuántos se ven a la vez (ver más abajo).
- **`aclaracion`** solo la usa el UWES, cuyos puntos llevan etiqueta y precisión de
  frecuencia.
- El `numero` conserva la numeración original del instrumento, que es la que usan
  las claves de corrección publicadas.

Verificaciones automáticas que pasa el banco actual: 7 sociodemográficos, 30 ítems
de BFI-2-S con 15 inversos y 6 por dominio, 8 de Carmeli, 17 de UWES con 9 marcados
como UWES-9 y reparto 6/5/6 en vigor, dedicación y absorción. Total: 55 ítems
Likert.

## Titularidad y licencias

| Instrumento | Titular | Uso comercial |
|---|---|---|
| BFI-2 | Oliver P. John y Christopher J. Soto | Prohibido sin solicitud al laboratorio de Berkeley |
| Autoeficacia creativa | Carmeli | Por confirmar |
| UWES | Schaufeli y Bakker | Prohibido sin permiso previo por escrito |

Los tres son libres para investigación no comercial. Cualquier despliegue para un
cliente es uso comercial y exige licenciar los tres por separado. Ver
`docs/decisiones/2026-11-29-configuracion-por-despliegue.md`.

Los tres se citan en la pantalla de créditos.


## Una pregunta por pantalla (1 de diciembre de 2026)

**En los tres instrumentos, cada ítem se presenta solo, con sus opciones, y se
avanza con «Siguiente». En la ficha sociodemográfica, no.**

Hasta ahora cada objeto entregaba su tramo entero: diez frases del BFI-2-S en
una lista, con sus escalas una debajo de otra. Funcionaba, pero pedía leer,
elegir y bajar diez veces antes de que pasara nada en el juego, y eso se parece
más a rellenar un formulario que a jugar.

La ficha del terminal se queda agrupada, y no por descuido. Ahí no hay preguntas
con opciones: hay campos de un formulario (identificador, edad, estudios), y
partirlos en siete pantallas de un campo cada una empeora la tarea en vez de
mejorarla. Lo que decide en el código es si la sala tiene escala de respuesta,
que es justo lo que separa un instrumento de un registro administrativo.

Dos consecuencias que importan para el estudio:

- **El orden no se toca.** El reparto por tramos sigue mandando qué ítems le
  tocan a cada objeto y en qué orden salen. El participante elige en qué orden
  abre los objetos, no en qué orden responde dentro de uno. El UWES obliga
  además a respetar el orden original.
  Desde el 25 de diciembre el tramo se reparte al salir la primera pregunta y no al
  abrir el objeto: quien abría uno, lo leía y se volvía a la sala gastaba sus diez
  preguntas, y el siguiente empezaba por la 11. Además, una vez dentro de las
  preguntas no hay «Volver a la sala»: sólo se sale contestando (decisión de Jorge).
  Quien cierra la ventana a mitad y continúa después vuelve a su pregunta pendiente.
  Lo comprueba `tools/prueba-orden.mjs` con todos los órdenes posibles.
- **La instrucción del instrumento se ve en todas las preguntas**, no solo en la
  primera. En el cuestionario en papel encabeza la página y se tiene delante
  mientras se responde; enseñarla una vez y quitarla dejaría las otras nueve sin
  marco de respuesta, que no es la misma prueba.

Y una que mejora el dato sin coste: el tiempo de respuesta pasa a medirse por
ítem de verdad. Antes todos los de una pantalla compartían el instante de
inicio, así que el tiempo del primero era el único interpretable.


## El puente entre el objeto y sus preguntas (1 de diciembre de 2026)

Al pulsar un objeto con preguntas, la IA describe lo que es y a continuación
aparecía el banco de ítems. Entre una cosa y otra no había nada: la descripción
no llevaba a ninguna parte y las preguntas salían porque sí.

Ahora cada objeto con preguntas lleva un `puente`: una frase de quien juega, no
de la nave, del tipo «Esto me recuerda a quién era yo». Enlaza el objeto con lo
que viene.

Tres restricciones sobre ese texto:

- **No es del instrumento.** No lleva `origen: "instrumento"` porque no lo es, y
  por eso mismo no puede sustituir ni reformular la instrucción del instrumento.
- **No se narra.** No lleva campo `voz`, así que el generador de voz lo deja
  fuera solo: la narración en voz alta es únicamente de la IA.
- **No nombra el constructo.** Las seis frases hablan de recordar quién era uno,
  en el mismo registro en las cuatro salas. Una frase que dijera «esto me hace
  pensar en de qué soy capaz» justo antes de la escala de autoeficacia creativa
  sería un cebo del constructo que la condición tradicional no tiene, y eso es
  exactamente la clase de diferencia que este estudio existe para no tener.


## Dónde va la instrucción de cada instrumento (1 de diciembre de 2026)

**En la pantalla del test, justo encima de los ítems. Nunca en boca de la IA.**

Hasta ahora, la instrucción del BFI-2 la decía la IA al entrar en el módulo de
personalidad: *"Este cuestionario consta de 30 frases. Lea cada frase con
atención y marque la alternativa que refleje mejor su acuerdo o desacuerdo con
ella. Cada frase empieza con: Yo soy alguien."* Un módulo antes de contestar,
dicha por un personaje, y mezclada con la ficción.

Eso está mal por dos motivos. Para quien juega, la instrucción llega demasiado
pronto y se olvida. Para el estudio, la instrucción **forma parte del
instrumento validado**: va donde va en el formulario en papel, que es pegada a
los ítems, y con las mismas palabras.

Así que se mueve, no se borra. Quitarla sin más dejaría el instrumento sin su
instrucción, que es exactamente el tipo de diferencia entre formatos que este
estudio existe para no tener.

El encabezado del ítem ("Yo soy alguien…") se queda además en cada ítem, como
está ahora.

### Y tampoco en el marco de la IA (corregido el 1 de diciembre, por la tarde)

Al ir a elegir la voz apareció que "nunca en boca de la IA" se había cumplido a
medias. La instrucción estaba en la pantalla correcta, pegada a los ítems, pero
**dentro del marco rotulado "IA de a bordo"**, con su tipografía de consola. O
sea, en la pantalla correcta y atribuida al personaje equivocado.

En la condición de control esa misma instrucción es texto del cuestionario y
nada más. Presentarla en un formato como dicha por un personaje y en el otro
como texto plano es una diferencia de formato **en material del instrumento**,
que es justo la clase de cosa que este estudio existe para no tener.

Ahora se pinta fuera de la consola, sin rótulo de quién habla y sin tipografía
de máquina.

El dato que decide es `origen: "instrumento"`, que el guion ya traía y que no
miraba nadie. Estaba además aplicado de forma desigual: dos de las cinco
instrucciones lo llevaban y tres no, y la de autoeficacia creativa vivía en el
campo `instruccion`, el del texto propio del juego. Las cinco están ahora
marcadas igual y en el campo que les corresponde, y `origenes` recoge el
vocabulario, que tampoco lo recogía.

Esto tiene una consecuencia que va más allá de la pantalla: **lo que lleva
`origen: "instrumento"` no lo locuta la voz del juego.** Ver
`00-accesibilidad.md`.
