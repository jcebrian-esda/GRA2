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
