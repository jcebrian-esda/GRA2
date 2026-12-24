# Registro de licencias de assets

Fecha de apertura: 2026-11-28

## Por qué se lleva este registro

Por el mismo motivo que los ítems de los instrumentos no entran en el
repositorio: lo que es libre para investigación no siempre lo es para otros usos,
y las condiciones de un asset no se pueden reconstruir dos años después mirando el
archivo.

Tres situaciones concretas en las que este registro te salva:

1. **Publicar el código del motor.** Si el repositorio se hace público para la
   transparencia del artículo, hay que saber qué puede ir dentro y qué no.
2. **Una aplicación comercial futura.** Igual que el BFI-2 y el UWES prohíben el
   uso comercial sin permiso previo, muchos assets gratuitos lo prohíben también.
3. **Atribución obligatoria.** Varias licencias libres exigen citar al autor. Si no
   sabes quién es, no puedes cumplirlas.

La regla práctica: **un asset sin fila en esta tabla no entra en el proyecto.** Se
anota en el momento de descargarlo, no después.

## Qué licencias buscar

**Sin problemas.** CC0 y dominio público. No exigen atribución ni restringen el
uso. Fuentes fiables de CC0: Kenney, Poly Haven (HDRIs, texturas y modelos) y
Quaternius (modelos).

**Aceptables con cuidado.** CC-BY y licencias de asset store que permiten uso
comercial. Obligan a atribuir, a veces de forma concreta. Hay que anotar el texto
de atribución exacto.

**Evitar.** CC-BY-NC y cualquier licencia que prohíba el uso comercial. No por
este estudio, que es investigación, sino porque te cierran la puerta de salida y
luego no hay forma de sustituir un asset que ya está integrado en diez planos.

**Prohibido.** Cualquier asset sin licencia declarada, modelos extraídos de otros
juegos, y material con marcas, logotipos o personajes reconocibles.

Ojo con la sección gratuita del Asset Store de Unity: ahí las condiciones varían
mucho de un paquete a otro y conviene leerlas de una en una.

## Cómo dar de alta un asset

1. Descargar en `assets/kit/` o `assets/render/`, que están fuera de git.
2. Guardar en la misma carpeta el texto de la licencia tal cual venga, en un
   archivo junto al asset.
3. Añadir la fila a la tabla de abajo.
4. Si la licencia exige atribución, copiar el texto literal en la columna
   correspondiente, no un resumen.

## Tabla

| Asset | Autor | Fuente y URL | Licencia | ¿Uso comercial? | Atribución exigida | Fecha |
|---|---|---|---|---|---|---|
| Modular Sci-Fi MegaKit [Standard] | Quaternius (@Quaternius) | https://quaternius.com/packs/modularscifimegakit.html | CC0 1.0 Universal | Sí | No exigida. Se cita igualmente en créditos | 2026-11-29 |
| Sci-Fi Essentials Kit [Standard] | Quaternius (@Quaternius) | https://quaternius.com/packs/scifiessentialskit.html | CC0 1.0 Universal | Sí | No exigida. Se cita igualmente en créditos | 2026-11-29 |

| Malla base de MakeHuman | MakeHuman Community | https://github.com/makehumancommunity/makehuman | CC0 1.0 Universal (`LICENSE.ASSETS.md`) | Sí | No exigida. Se cita igualmente en créditos | 2026-12-22 |

La malla de MakeHuman es la base de los tres personajes de los finales. Se ven
siempre en silueta. El uniforme, el pelo, el robot y la deformación del alien
están hechos a medida.

Hecho a medida, sin material de terceros: el planeta de la mesa de Mapas (ruido
fractal, sin datos de la Tierra), los objetos de las salas que no son de los kits,
los dos puzles y los sonidos del despertar y de los finales (síntesis).

Desde el 23 de diciembre las salas se renderizan en Blender con las piezas glTF de
los dos kits de Quaternius, que antes estaban apartadas en `_formatos_no_usados/`.

## El kit principal

Decidido el 2026-11-29: Quaternius, MegaKit más Essentials Kit. Razonamiento en
`docs/decisiones/2026-11-29-pantalla-inicio-y-kit.md`.

Los dos son del mismo autor y están diseñados para encajar entre sí, así que
cuentan como un solo kit a efectos de la regla de `docs/02-direccion-visual.md`.
Cualquier pieza que falte se construye kitbasheando con lo que hay, no descargando
de un tercer autor.

Licencia verificada el 2026-11-29 leyendo el `License_Standard.txt` que viene
dentro de cada paquete: CC0 1.0 Universal, Public Domain Dedication. Ambos
archivos se conservan junto a los modelos en
`GRA2/Assets/Kits/Quaternius/<kit>/License_Standard.txt`.

Quaternius no exige atribución al ser CC0, pero pide que quien use sus modelos
considere apoyarle en Patreon. Aparece en los créditos de todas formas.

**Nota sobre la versión.** Son las versiones Standard, que son gratuitas y
contienen una parte de los modelos. Las versiones PRO y SOURCE, de pago, traen el
resto y, la SOURCE, proyectos de Unity URP con shaders ya configurados. Si en
algún momento hiciera falta más variedad, ese es el camino, y la licencia sigue
siendo CC0.

**Organización en el proyecto de Unity.** De cada paquete se conserva dentro de
`Assets` solo `FBX (Unity)` y `Textures`. Los formatos FBX genérico, OBJ y glTF se
apartaron a `GRA2/_formatos_no_usados/`, fuera de `Assets`, para que Unity no
importe la misma malla tres veces. Eso bajó la carpeta de 240 MB a 125 MB.


## Repositorio público: qué entra y qué no

Decidido el 2026-11-29. El repositorio es público y el sitio se publica con
GitHub Pages en su plan gratuito, que solo cubre repositorios públicos.

**El banco de ítems entra.** Los ítems del BFI-2, de Carmeli y del UWES están
publicados en abierto por sus propios titulares y son descargables por cualquiera.
No son secretos, y publicar los materiales es práctica normal en ciencia abierta.

Lo que eso **no** cambia: el uso comercial sigue prohibido sin permiso previo de
cada titular. Que el material sea accesible no es una licencia de explotación.

**No entra** el docx de trabajo, porque incluye el formulario del UWES escaneado,
que es reproducción de un documento ajeno y no texto citado.

**Nota sobre la clave de corrección.** Qué ítems son inversos y qué factor carga
cada uno está en el banco porque también es información publicada. Pero el motor
no la necesita: la puntuación se calcula en el análisis, sobre la hoja de cálculo.
Que el navegador no cargue lo que no usa es higiene, no secretismo.


## Tipografía

| Obra | Autoría | Licencia | Uso |
|---|---|---|---|
| JetBrains Mono | JetBrains Mono Project Authors | SIL Open Font License 1.1 | Tipografía de toda la interfaz |

La OFL permite uso comercial, modificación y redistribución, y obliga a
conservar el aviso de copyright. La fuente se sirve desde `assets/fuentes/`,
no desde Google Fonts: una petición a un tercero en un estudio con comité de
ética detrás es un problema que no hace falta tener.

## Audio

| Obra | Autor | Licencia | Uso |
|---|---|---|---|
| `assets/audio/inicio.mp3` — *Synthwave Cyberpunk* | fidelfortune, vía Pixabay | Pixabay Content License | Música del menú y la introducción |
| Pisadas de los trayectos (`assets/salas/cruce*.mp4`) — *Oculus Audio Pack 01* | Oculus VR, LLC, vía github.com/facebookincubator/meta-open-sound | CC BY 4.0, **obliga a citar**: está en los créditos del juego | Filtradas y mezcladas en `tools/blender/pisadas.py` |
| `assets/video/inicio.mp4` — *Space Station, Space Travel* | AdisResic, vía Pixabay | Pixabay Content License | Vídeo del menú y la introducción |

Origen: `pixabay.com/music/synthwave-cyberpunk-synthwave-351505/` y
`pixabay.com/videos/space-station-space-travel-space-217994/`.

**La licencia de Pixabay no pide atribución, pero se da igual**, porque en un
trabajo académico la procedencia de cada pieza tiene que poder comprobarse, y
"libre de derechos" no es una licencia.

### Una cláusula que conviene tener anotada

La Pixabay Content License prohíbe distribuir el contenido **de forma
autónoma** ("standalone"): tal cual, sin esfuerzo creativo encima y en
sustancialmente la misma forma que en su web. Un archivo suelto dentro de un
repositorio público es justo eso visto con lupa, aunque en la práctica aquí no
se ofrece como descarga sino como pieza de un juego que lo usa.

La lectura razonable, y la que se aplica: los dos archivos son **componentes de
una obra mayor** (el juego), van con atribución completa, el uso es
investigación sin ánimo de lucro y no se ofrecen como material descargable. El
riesgo es bajo. Queda escrito para que quien revise vea que se consideró, y no
que se pasó por alto.

Si en algún momento se quiere quitar la ambigüedad del todo, la salida limpia
es sustituir las dos piezas por material explícitamente CC0 o CC-BY, que
permiten la redistribución sin matices.

Resuelto el 30 de noviembre de 2026: ambas piezas salen de Pixabay y están
atribuidas arriba y en la pantalla de Créditos del juego.

## Financiación

En Créditos, y pendiente de añadir los logotipos oficiales:

- Proyecto PID2024-158009NB-I00, financiado por el Ministerio de Ciencia,
  Innovación y Universidades y la Agencia Estatal de Investigación, y
  cofinanciado por la Unión Europea.
- Apoyo del Gobierno de Aragón (Departamento de Educación, Ciencia y
  Universidades), a través del grupo de investigación S31_26R.

Los logotipos (Ministerio, emblema de la Unión Europea, Agencia Estatal de
Investigación) suelen ser obligatorios por las normas de difusión de la ayuda, y
tienen sus propias reglas de uso: proporciones, zona de respeto, versiones en
color y en blanco y negro. Hacen falta los archivos oficiales. Recortarlos de
una captura daría un logotipo borroso en la única pantalla del juego donde hay
que quedar bien.

**Dónde están:** en el sitio del grupo, `sites.google.com/unizar.es/gaepis/inicio`.
Pendiente de bajarlos de ahí y comprobar que la resolución sirve; si lo que hay
colgado son versiones de pantalla, habrá que pedir los originales a la
convocatoria.


## Los instrumentos: condiciones reales, comprobadas (2026-11-30)

Comprobado en las fuentes de los propios autores, no de memoria.

**BFI-2.** John y Soto declaran que tienen el copyright, que no está en dominio
público, que está libremente disponible para investigación **no comercial**, y
que para uso comercial hay que solicitarlo a `ucbpersonalitylab@gmail.com`.
Fuente: la página del laboratorio de John (ocf.berkeley.edu/~johnlab/bfi.html).

**UWES.** La propia escala lleva impreso "free for use for non-commercial
scientific research". Y la web de Schaufeli pone **dos** condiciones, no una:

1. Uso solo educativo o de investigación no comercial. Lo definen así: que
   nadie cobre a nadie.
2. **Compartir datos con los autores.** Por cada muestra: puntuaciones brutas,
   edad, género y ocupación si la hay, más una descripción breve de tamaño,
   ocupaciones, idioma y país. Se envía a `w.schaufeli@uu.nl`, en SPSS o Excel,
   y piden respetar el formato de respuesta y el orden original de los ítems.
   Va a su base internacional para actualizar baremos y comprobar equivalencia
   entre países.

**Esto es una obligación pendiente, no un detalle.** Se asume al usar la
escala y hay que cumplirla cuando termine la recogida. Conviene que el UWES
conserve el orden original de los ítems en el juego, porque la condición lo
pide expresamente.

**Carmeli y Schaubroeck (2007).** Escala publicada en un artículo de revista;
los derechos del artículo son de la editorial. La adaptación española está
publicada por Cebrián, Sánchez-García y Ramos-Villagrasa (2026) en Acta
Psychologica.

**Dónde se dice y dónde no.** Esto se declara aquí, no en los créditos del
juego: la obligación es de quien usa los instrumentos, no del participante, y
a él no le aporta nada. Decidido el 2026-11-30.
