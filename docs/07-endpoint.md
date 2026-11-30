# El endpoint y la hoja de respuestas

Fecha: 2026-11-30

Hasta que esto esté hecho, el juego se recorre entero y al pulsar enviar falla,
porque no hay a dónde enviar. Es lo único que impide recoger un solo dato.

## Qué hay que hacer, por orden

1. **Crear una hoja de cálculo nueva** en Google Drive. Una por despliegue, y
   solo del juego: el grupo control va en otra, como decidimos el 28.
2. En esa hoja, **Extensiones > Apps Script**.
3. Borrar lo que haya y **pegar el contenido de `tools/apps-script/Codigo.gs`**.
4. Guardar y **Implementar > Nueva implementación**, tipo **Aplicación web**.
   - Ejecutar como: **yo**.
   - Quién tiene acceso: **cualquier usuario**.
   Es la única combinación que deja que la página escriba sin pedirle al
   participante que inicie sesión en Google.
5. Google pedirá autorización la primera vez. Hay que aceptarla.
6. Copiar la **URL de la aplicación web**, la que acaba en `/exec`.
7. Pegarla en `config.json`, en `datos.endpoint`. Ese archivo está fuera del
   control de versiones precisamente porque lleva esa URL.

## Comprobar que funciona antes de usarlo con nadie

Recorrer el juego entero con un identificador de prueba y pulsar enviar:

```
http://localhost:8080/?PROLIFIC_PID=PRUEBA-01
```

En la hoja tienen que aparecer **dos pestañas**: `respuestas`, con una fila por
participante y una columna por campo, y `crudo`, con el JSON entero. Borrar
después esa fila de prueba de las dos.

## Por qué el script está escrito así

**Las columnas se crean solas.** Si mañana el juego manda un dato nuevo,
aparece una columna al final en vez de perderse en silencio. Lo contrario, una
lista de columnas fija, falla callando, que es la peor forma de fallar.

**Hay un candado.** Dos participantes pueden terminar en el mismo segundo y
`appendRow` sin `LockService` se come una de las dos filas.

**Se guarda el JSON crudo además de la fila.** Si algo falla al desmenuzar el
envío, el envío no se ha perdido. Una fila mal montada se rehace; un envío
perdido no vuelve.

## El identificador

Puede ser un código de Prolific de 24 caracteres, un correo, o un código de otra
convocatoria. **No se rechaza ninguno.** Se guarda:

| Columna | Qué es |
|---|---|
| `participante` | lo que llegó, tal cual |
| `participante_tipo` | lo que el juego cree que es: `prolific`, `correo`, `correo-dudoso`, `otro` |
| `participante_fuente` | `url` si vino en el enlace |
| `participante_url` | el valor crudo del enlace, por si el de arriba se tocó |

Se acepta por varios nombres de parámetro: `PROLIFIC_PID`, `prolific_pid`,
`PID`, `pid`, `id`, `participante`, `email`. La lista está en `config.json` y se
puede ampliar sin tocar código.

Si viene en el enlace, el campo de la ficha aparece relleno y en solo lectura:
se ve lo que se va a guardar, pero no se vuelve a escribir. Escribir 24
caracteres a mano es una fuente de erratas justo en el campo que une cada
respuesta con su participante.

## Qué se pide en el juego

Decidido el 2026-11-30: el campo dice **"Su ID de Prolific, o los cuatro
últimos dígitos de su DNI"**. El tipo se clasifica como `prolific`, `dni4`,
`correo` o `otro`.

**Riesgo anotado, decisión de Jorge.** Cuatro dígitos del DNI son 10.000
combinaciones, así que por sí solos identifican poco. El problema es que no van
solos: en la misma fila se guardan edad, género, nivel de formación, ocupación y
años de experiencia. Con una muestra pequeña, esa combinación puede señalar a
una persona concreta, y además son un fragmento de un identificador oficial, que
es algo que un comité de ética mira con más lupa que un código cualquiera.

La alternativa que da lo mismo sin ese riesgo es un **código autogenerado**: dos
letras del nombre de la madre, el día de nacimiento y dos letras del pueblo de
nacimiento, por ejemplo. El participante lo reconstruye solo cuando hace falta,
no hay que repartirlo, y no es un dato oficial de nadie. Es lo que se usa en
estudios longitudinales por este mismo motivo.

Cambiar de una cosa a la otra es una línea en `data/items/es-v1.json`.

## Una advertencia sobre los correos

El consentimiento dice que las respuestas se tratan **de forma seudonimizada**:
se guardan junto a un identificador de participante, nunca junto a un nombre.
Eso es cierto con un código de Prolific, que no identifica a nadie por sí solo.

**Con un correo electrónico deja de serlo.** Un correo identifica directamente a
una persona, así que esa recogida ya no es seudonimizada sino identificada, con
lo que eso implica para lo aprobado por el CEICA y para lo que el participante
ha leído antes de aceptar.

Hay tres salidas y la decisión es de Jorge, no mía:

1. **Usar solo códigos.** Si la convocatoria no es de Prolific, generar un
   código por participante y repartirlo en el enlace.
2. **Cifrar el correo en el navegador** antes de enviarlo, guardando solo el
   resumen. Impide volver atrás, así que también impide cruzar con otra base.
3. **Aceptar correos y cambiar el texto del consentimiento** para que diga lo
   que de verdad se hace.

Lo que no se puede es dejar el consentimiento diciendo una cosa y recoger otra.

**Lo decidido el 2026-11-30:** pueden entrar correos y el investigador los
anonimiza al recibirlos. Eso es un flujo legítimo, pero tiene una consecuencia
que conviene tener presente: **hasta que se limpia, la hoja es una base de datos
identificada**. No un fichero seudonimizado. Eso afecta a quién tiene acceso a
ese Drive, a cuánto tiempo se conserva sin limpiar, y a lo que el consentimiento
tiene que decir. El texto actual del consentimiento dice "seudonimizada" y habrá
que ajustarlo si de verdad pueden entrar correos.


## El endpoint es público desde que el juego lo es (2026-11-30)

`config.json` estuvo fuera de git para que la URL del endpoint no acabara en un
repositorio público. Al servir el juego desde GitHub Pages eso dejó de tener
sentido: la página pide ese archivo al cargar, así que cualquiera que abra el
juego ve la URL en las herramientas del navegador. Mantenerlo fuera no protegía
nada y además dejaba el despliegue sin sitio al que enviar, de modo que un
participante podía jugar veinte minutos para que no se guardara nada.

Así que `config.json` entra en el repositorio. Lo que sigue fuera son los
`config.<nombre>.json`, para despliegues de prueba que no deben confundirse con
el bueno.

**Lo que eso obliga a asumir.** Cualquiera puede enviar al endpoint. En la
práctica es poco probable que alguien se moleste, pero conviene saber cómo se
detectaría: la hoja `crudo` guarda el JSON tal cual llega antes de aplanarlo,
así que una respuesta inventada se distingue por lo que le falta o por lo que
no encaja (duración imposible, tiempos por ítem idénticos, orden de
interacción vacío, versión del instrumento que no existe). El filtrado se hace
al analizar, no en el envío.

Si alguna vez hiciera falta algo más, lo barato es una clave compartida en el
`config` que el Apps Script compruebe: no impide nada a quien lea el código,
pero descarta los envíos automáticos a ciegas.
