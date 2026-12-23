# Dirección visual

Fecha: 2026-11-28
Camino elegido: 3D de kit único, renderizado a vídeo.

> **Desde el 23 de diciembre de 2026 las salas se hacen en Blender y se ven desde
> un solo sitio.** Todo lo que este documento dice del proyecto de Unity, del
> exportador, de `puntos.json`, de los puestos del jugador y de los fotogramas de
> apertura describe la versión anterior y se conserva como historia. Lo vigente
> está en `decisiones/2026-12-23-rediseno-de-las-salas.md`. La paleta, el contraste
> y los criterios de calidad siguen valiendo.

## Por qué el listón está donde está

La calidad visual no es una preferencia estética, es una condición de validez del
estudio.

Si el juego parece amateur, el participante que piensa "esto está cutre" tiene una
experiencia distinta del que piensa "esto es un juego de verdad", y esa diferencia
recae sobre las variables de reacción del candidato. Más grave aún: si la versión
gamificada no se siente como un juego, el estudio no ha manipulado la gamificación,
ha manipulado "cuestionario con dibujos", y la conclusión no dice lo que pretende
decir.

Dicho de otro modo: la calidad percibida es la condición para que la manipulación
experimental sea la que el estudio afirma. Por eso el arte pesa tanto como la
psicometría y no se despacha como decoración.

## El problema que este documento evita

Lo que hace que un proyecto con assets de repositorio parezca barato casi nunca
son los assets. Son dos cosas: **mezclar fuentes distintas**, con estilos,
densidades de textura y escalas que no casan, y **dejar la iluminación por
defecto**.

Un kit mediocre con iluminación unificada y un etalonaje de color coherente parece
un juego. Un kit excelente con la luz por defecto parece una práctica de clase.

A favor nuestro juega un hecho: no hace falta una nave, hacen falta entre ocho y
diez planos. No hay exploración ni cámara libre, nadie va a mirar detrás de una
caja. Son composiciones fijas o casi fijas, prerenderizadas, que se pueden
machacar a posproceso. Lo que no se ilumina, no hay que modelarlo.

## Reglas no negociables

1. **Un solo kit.** Se elige un kit de interiores de ciencia ficción y no se sale
   de él. Si falta una pieza, se construye kitbasheando con lo que ya hay, no
   descargando de otro autor. Esta es la regla que más protege el resultado.
2. **Una sola configuración de luz y un solo etalonaje** para los diez planos. Es
   lo que hace que elementos dispares parezcan el mismo mundo.
3. **Cámara fija o muy lenta.** Empujes suaves, derivas mínimas. Lee como
   cinematográfico, no revela debilidades de geometría, y además cumple el
   requisito vestibular de `docs/00-accesibilidad.md`.
4. **Oscuridad deliberada.** Interior de nave, luz volumétrica, paneles emisivos,
   zonas en sombra. Es el escenario más indulgente que existe.
5. **Paleta corta.** Tres tonos más un acento. Nada más. La restricción es lo que
   hace que el trabajo parezca intencionado.

## Paleta

Contrastes verificados contra el fondo base según WCAG 2.2. El mínimo exigido es
4.5:1 para texto normal y 3:1 para texto grande e interfaz.

| Uso | Hex | Contraste vs base |
|---|---|---|
| Fondo base | `#0A0E14` | referencia |
| Superficie elevada | `#141A23` | 1.11 vs base |
| Texto principal | `#E6EDF3` | 16.37 |
| Texto secundario | `#9AA7B4` | 7.88 |
| Acento primario (cian) | `#4FD1E0` | 10.62 |
| Acento alerta (ámbar) | `#F0A830` | 9.53 |

Notas:

- El fondo no es negro puro. Un azul casi negro da profundidad y evita el aspecto
  plano en pantallas OLED.
- Cian y ámbar son distinguibles entre sí en los tipos más frecuentes de
  daltonismo. **Nunca usar rojo y verde como par opuesto.**
- El acento no puede ser la única señal de nada. Selección, error y estado llevan
  siempre forma, posición, icono o texto además del color.

## Tipografía

Revisado el 2026-11-30. **Monoespaciada en todo el juego**: JetBrains Mono, en
dos pesos, servida desde el propio repositorio.

La versión anterior de este apartado decía lo contrario, que la estética de
terminal era tentadora pero se leía peor, y que una monoespaciada solo valía
para datos cortos. Se cambia por dos razones. La primera es de identidad: esto
es una nave y su interfaz, y una tipografía de sistema la delata como página
web. La segunda es que el argumento contra las monoespaciadas se escribió
pensando en las de aspecto técnico mal dibujadas, no en una diseñada para leer
código durante horas, con altura de x grande y formas diferenciadas.

El requisito que la decide: **`l`, `I` y `1` tienen que distinguirse.** En
JetBrains Mono la I lleva remates, la l lleva cola y el 1 lleva base y bandera.
En la tipografía de sistema que había antes, las tres son el mismo palo
vertical, lo que importa en un juego donde se escribe un identificador de
participante de 24 caracteres.

Las condiciones que la hacen aceptable, y que no se negocian:

- **18px de base**, no 16. Con una monoespaciada no hay margen para quedarse
  corto, y 18 es el mínimo que fija `docs/00-accesibilidad.md` para los
  enunciados.
- **Interlineado 1.7**, más que con una proporcional: en monoespaciada las
  líneas pesan más y sin aire se leen peor.
- **Longitud de línea entre 55 y 75 caracteres.** A 18px en una columna de
  46rem salen unos 68. La banda de diálogo cruza la pantalla de margen a
  margen, pero sólo la cruza su línea: el texto arranca en el margen izquierdo y
  se queda en esos 46rem. De margen a margen de verdad serían 129 caracteres en
  una pantalla de 1440 y 173 en una de 1920, y entonces parte de cualquier
  diferencia entre formatos vendría de la legibilidad, que es justo lo que el
  párrafo de abajo dice que hay que evitar.
- **Servida desde el repositorio**, nunca desde Google Fonts: una petición a un
  tercero en un estudio con comité de ética detrás es un problema que no hace
  falta tener.

Riesgo que conviene tener anotado: la condición tradicional con la que se
compara este juego se respondió en un formulario con tipografía normal. Si la
del juego se leyera peor, parte de cualquier diferencia vendría de la
legibilidad y no del formato, que es justo el confundido que el estudio trata de
evitar. Las condiciones de arriba existen para eso. Si la prueba con lector de
pantalla o un piloto detectan lentitud de lectura, el tamaño sube antes que
volver a una proporcional.

## Lenguaje de cámara

- Plano fijo por defecto. Si hay movimiento, empuje lento en un solo eje.
- Transición entre salas por corte o fundido a negro, nunca por desplazamiento
  continuo de cámara.
- Altura de cámara a la altura de los ojos de una persona de pie. El participante
  es tripulante, no dron.
- La IA no tiene cuerpo. Se manifiesta como luz, voz y superposición de interfaz.
  Esto ahorra el problema más caro del proyecto, que sería animar un personaje.

## Receta de posproceso

Aplicada idéntica a los diez planos:

- Niebla volumétrica suave, densidad constante.
- Profundidad de campo discreta, con el plano de enfoque en el centro de interés.
- Bloom contenido solo en superficies emisivas.
- Aberración cromática muy leve en los bordes.
- Grano de película sutil y constante.
- Etalonaje final con la paleta de arriba como referencia.

El grano y la aberración son los que convierten "bajo presupuesto" en
"estilizado". Con moderación: si se notan, están mal puestos.

**El tonemapping no es opcional.** URP recorta a color plano cualquier valor por
encima de 1, así que sin un Volume con tonemapping la imagen no tiene tonos
intermedios: solo negro y color saturado. El Volume es el requisito para poder
juzgar la iluminación, no el acabado que se pone al final.

**Lo más brillante del cuadro tiene que ser aquello que debe mirarse.** Comprobado
en el plano del criopod: con la clave apuntada al suelo, la zona más luminosa era
el centro vacío de la sala. La jerarquía de luz es jerarquía de atención.

### El suelo de luz, medido (2026-11-30)

"Oscuro" y "sin luz" no son lo mismo y la diferencia se mide. En los primeros
planos el 90 % de los píxeles estaba por debajo de 26 sobre 255 y la mediana del
camarote era **3**: eso no era ambiente, era una sala sin iluminar. Ahora la
mediana global ronda 36 y el porcentaje bajo 26 ha pasado del 85 % al 43 %.

Lo que lo arregló no fue subir la exposición, que aplana lo que ya estaba claro,
sino subir el suelo:

- Ambiente de (0.05, 0.062, 0.085) a **(0.225, 0.265, 0.335)**.
- El relleno direccional estaba a **0.06**, que es decorativo, no ilumina nada:
  a 1.10. Y un contra por el lado opuesto a 0.50, porque la mitad del plano que
  no toca la clave se quedaba negra.
- Plafones de techo en z = 0, 4, 8, 12, 16. El tercio superior salía negro con
  un techo construido pero sin ninguna luz que le diera; y un pasillo sin
  ninguna luz a la vista no se lee como un pasillo, se lee como un error.
- Viñeta de 0.38 a **0.20**: hundía justo las esquinas donde se apoyan los
  rótulos de los objetos.
- La luz de atención sube de 9 a 14. Si sube el suelo y ella no, deja de ser lo
  más brillante del cuadro, que es su única razón de existir.

**Luz de inspección.** El primer plano de un objeto heredaba la luz de la sala,
pensada para otro objeto, así que el que importaba salía a oscuras: la taza
tenía el 93 % de píxeles bajo 26. Ahora cada primer plano se renderiza con un
foco propio sobre lo que se está mirando, creado y destruido para ese render.

Se mide con Pillow sobre `assets/render/*.png`: media, mediana y proporción de
píxeles bajo 26. Así la discusión es sobre números y no sobre gustos.

### Luz en movimiento, y dónde no puede haberla

La luz de las salas está cocida en el PNG. Encima va una capa (`.escena .luz`,
en modo `screen`, así que suma luz y no baja el contraste de nada) con tres
estados y ninguno es decoración suelta:

| estado | cuándo | qué hace |
|---|---|---|
| `viaje` | mientras el jugador se acerca a un objeto | la lámpara barre hacia donde va |
| `llegada` | al abrir un contenido | se asienta, como un foco que termina de encender |
| `ambiente` | en la sala, sin nada abierto | deriva lentísima, para que la nave no parezca una foto |

Dos reglas duras:

1. **Con movimiento reducido no se enciende ninguna.** Ni por ajuste del juego
   ni por `prefers-reduced-motion`.
2. **Detrás de un ítem no hay luz viva.** Si la luz cambia mientras alguien lee
   un enunciado y elige una opción, las condiciones de lectura dejan de ser las
   mismas para todos, y esa es justo la diferencia que el estudio mide. Por eso
   `llegada` solo se lanza si la pantalla a la que se llega **no** trae ítems;
   cuando los trae, el primer plano ya viene con su foco puesto desde Unity y la
   llegada se lee igual, solo que quieta.

Ningún ciclo baja de 4 s, muy lejos del umbral de tres destellos por segundo de
la 2.3.1.

### El peso de la página es una variable del estudio (2026-11-30)

El conjunto de renders pesaba **42,8 MB** en PNG. Eso es lo que se descarga
entero quien juegue entero, y no se había medido nunca.

No es una cuestión de pulcritud. Quien juega con datos móviles o con mala
conexión no abandona al azar, y el abandono sesga la muestra justo en la
comparación que el estudio quiere hacer. El peso de la página es, por tanto,
una variable del diseño experimental y no sólo de la experiencia.

En **WebP de calidad 92** el mismo conjunto pesa **2,4 MB**: dieciocho veces
menos. Comprobado que no introduce bandas en las zonas oscuras, que es donde un
formato con pérdida suele romperse, ampliando el brillo por cinco y comparando
recortes. WebP lo entienden todos los navegadores actuales.

El circuito: Unity renderiza PNG, porque es lo que sabe escribir;
`tools/comprimir.py` los pasa a WebP; el repositorio versiona sólo los WebP y
los PNG quedan ignorados como intermedios regenerables. **El exportador de Unity
escribe en el JSON la ruta servida (`.webp`), no la que renderiza.**

Había dos sitios más donde la extensión estaba escrita a mano y que habrían
dejado los pasillos en negro sin dar ningún error: la derivación del tránsito en
`motor.js` y la misma derivación en `prueba-planos`. De ahí `prueba-imagenes`,
que comprueba que toda imagen referenciada existe en el disco y que ninguna ruta
sigue apuntando a PNG.

### El desplazamiento lo lleva Unity (2026-11-30)

Hasta ahora el viaje hacia un objeto era un acercamiento por CSS sobre una
imagen quieta. Fingía avanzar, pero al ampliar una sola imagen no hay paralaje:
la sala no se abre alrededor como se abre cuando uno anda.

Ahora `Acercar` renderiza **tres fotogramas intermedios** sobre la misma recta
que ya calculaba, en t = 0.14, 0.38 y 0.68. El reparto no es uniforme: acompaña
la curva de entrada del navegador, porque con pasos iguales el salto grande caía
justo al arrancar, que es el que más se ve. En el navegador salen a 3, 158, 313
y 473 ms, cuatro estados en medio segundo.

La luz de inspección sube por el camino en lugar de encenderse de golpe:
intensidad por t², así que casi no se nota al salir y está entera al llegar.

`puntos.json` lleva un `pasos` por objeto. **Si falta, el juego vuelve al
acercamiento por CSS y no se rompe nada**, que es lo que permite renderizar por
partes. La precarga ocurre al pintar la sala y está envuelta en un `try`: una
precarga es una optimización y no puede tumbar la pantalla que la pide.

El número de pasos es una perilla, `PASOS` en el script. Cada paso de más son
19 imágenes y algo menos de 2 MB sobre el total servido.

### Trampa del flujo de trabajo con Unity

Editar `GRA2_Planos.cs` y lanzar el menú **en el mismo momento** renderiza con
el código anterior, y como los PNG salen idénticos parece que el cambio no hizo
nada. Hay que esperar a que Unity recompile y **comprobar que `codeLoadCount` ha
subido** en el estado del editor antes de lanzar el menú.

Activar el tic automático no basta: con el editor en segundo plano puede no
reimportar el archivo. Lo que sí funciona siempre es forzar la reimportación del
propio script:

```csharp
UnityEditor.AssetDatabase.ImportAsset("Assets/Editor/GRA2_Planos.cs",
    UnityEditor.ImportAssetOptions.ForceUpdate);
```

y esperar a que `codeLoadCount` suba. Pedir `RequestScriptCompilation()` también
recompila, pero tira el dominio con la petición abierta y la consola se llena de
`ObjectDisposedException` del servidor del pipeline: ruido inofensivo, pero
ruido.

## Restricción nueva: los objetos tienen que verse

Decidido el 2026-11-29. Los ítems se abren al interactuar con objetos de la sala,
así que **cada plano tiene que mostrar los objetos de su sala**, identificables a
simple vista: el terminal de registro, las tres figuras en su estantería, el banco
de trabajo, el cuaderno sobre la litera.

Eso condiciona los encuadres y el brief del criopod no lo contemplaba. Un plano
puede ser bellísimo y no servir si el objeto con el que hay que interactuar no se
distingue.

No hace falta que el texto de las preguntas caiga dentro de una pantalla del
render: el panel de ítems flota sobre el plano con su velo. Lo que sí hace falta
es que el objeto exista en la imagen, para que al pulsarlo el participante
entienda de dónde sale lo que lee.

## Cómo se monta todo esto

Actualizado el 2026-11-30. Nada de esto se hace a mano ya.

`tools/unity/GRA2_Planos.cs` vive en el proyecto de Unity y se lanza desde su
menú **GRA2**. Hace tres cosas:

1. **Monta los cuatro módulos.** Mismo casco en los cuatro, porque es la misma
   nave, y cambian los objetos, la ventana y el encuadre.
2. **Renderiza.** El plano general de cada módulo y, además, un plano corto de
   cada objeto interactuable: la cámara viaja hasta el objeto y lo encuadra.
   Veinte imágenes en total.
3. **Exporta `src/escenas/puntos.json`**, que dice dónde cae cada objeto dentro
   de su plano. Lo calcula proyectando la caja del objeto con la misma cámara
   que hizo el render y recortándola contra el cuadro.

La receta de luz y el perfil de posproceso los crea el propio script, no se
configuran a mano en el editor. Esto no es manía: el perfil del plano de prueba
se quedó sin guardar en disco y el tonemapping validado no existía en ninguna
parte. Lo que no está en el script, no existe.

**Medir, no estimar.** Los dos kits no comparten escala: el plato de la antena
mide 5,79 de alto y el ordenador 1,59, que es una torre y no un portátil. El
script coloca por caja medida (`Apoyar`, `Encima`), nunca por coordenada a ojo.

## La escena ocupa la pantalla

Lo que se hace en Unity se ve a pantalla completa y la interfaz va encima,
anclada a los bordes. Es lo que hacía VASSIP, donde el diálogo era un panel
pegado al borde inferior. Un render metido en una columna con el texto debajo se
lee como una presentación, no como un juego.

Consecuencia para los encuadres: **el plano se recorta**. Con `object-fit:
cover` sobra por arriba y por abajo en pantallas anchas, y por los lados en
pantallas altas. Lo que tenga que verse sí o sí va en el centro del cuadro, no
en los bordes.

## Las diez escenas

| # | Escena | Objetos que deben verse |
|---|---|---|
| 0 | Despertar del criosueño | Consentimiento, fuera de ficción |
| 1 | Módulo de criogenización | `Prop_Computer`, `Prop_AccessPoint`, `Prop_Desk_Medium` |
| 2 | Tránsito a sala común | Plano de traslado, sin objetos |
| 3 | Sala común | `Prop_Mug`, `Prop_SatelliteDish` y `Prop_Chest` sobre `Prop_Shelves_WideTall`, más `Prop_AccessPoint` y un muro `WallAstra_Straight_Window` |
| 4 | Tránsito a laboratorio | Plano de traslado |
| 5 | Laboratorio | `Prop_Desk_L`, `Prop_Barrel2_Open`, `Prop_AccessPoint` |
| 6 | Tránsito a camarote | Plano de traslado |
| 7 | Camarote de tripulación | `Prop_Locker`, `Prop_Computer`, `Prop_Crate_Tarp`, muro `WallWindow_Straight` |
| 8 | Veredicto | Cierre aleatorio |

Nueve planos. Los tres de tránsito **ya están**: se ve el pasillo por el que se
sale del módulo, no el destino. El destino se enseña al llegar; si se enseñara
antes, cruzar la puerta no sería llegar a ningún sitio.

Llevan luz propia, creada y destruida solo para ese render: la luz del vano
apunta hacia la sala, así que desde el pasillo se le ve la espalda y el fondo
salía negro.

**Pendiente de decidir:** los tres pasillos son el mismo trozo de nave, así que
los tres planos se parecen mucho. Se pueden diferenciar con luz distinta y algún
elemento en cada uno, o se puede defender que es la misma nave y tiene que
parecerlo. No está resuelto.

A esos nueve se suman los **quince planos cortos**, uno por objeto
interactuable, que son a donde se llega cuando el participante se acerca a algo.
Los genera el mismo script, así que no cuestan tiempo de montaje.

Cada plano de módulo tiene que mostrar **todos** sus objetos de forma
identificable, porque son con lo que se interactúa. Los quince objetos están
resueltos con los dos kits de Quaternius que ya están en disco: cero descargas y
el estilo no se mezcla.

Dos decisiones de diseño que salieron de esa restricción y mejoran el resultado:

**El diario de a bordo es un terminal de pared** (`Prop_AccessPoint`), no un libro.
Más coherente en una nave, y al repetirse en tres salas se convierte en un objeto
reconocible: el participante aprende que ahí está el registro.

**Los tres objetos de la sala común son efectos personales de tripulantes
ausentes**, no figuras decorativas: una taza con el nombre borrado por los
lavados, una maqueta de sonda con una antena pegada con cinta, y un arcón con las
iniciales de otro. Narrativamente es más fuerte que los peluches, porque la IA te
enseña el objeto de un compañero para que hables de ti. Y sus siluetas son muy
distintas entre sí, que es el requisito funcional: el participante elige entre
ellos y tiene que distinguirlos de un vistazo.

**Las cápsulas de criogenización se ven por una ventanilla**, no se modelan. Mismo
recurso que con el criopod del plano de prueba: lo que se sugiere no hay que
construirlo.

Recordatorio de `CLAUDE.md`: los títulos de esta tabla son nombres internos. La IA
nunca anuncia qué se está midiendo.

## Checklist anti-cutre

Antes de dar un plano por bueno:

- [ ] ¿Se ve a pantalla completa, o lo estoy juzgando dentro de una caja?
- [ ] ¿Lo que tiene que verse está lejos de los bordes, que es por donde recorta?
- [ ] ¿Los rótulos de los objetos tapan el objeto que nombran?
- [ ] ¿Todos los assets vienen del mismo kit?
- [ ] ¿Pasa por la misma luz y el mismo etalonaje que los demás planos?
- [ ] ¿Hay al menos una zona en sombra profunda y una fuente de luz motivada?
- [ ] ¿La paleta se limita a los tonos de este documento?
- [ ] ¿La cámara está quieta o se mueve menos de lo que te apetecería?
- [ ] ¿Hay algo que se vea porque no te diste cuenta de que se veía?
- [ ] ¿El texto superpuesto cumple contraste sobre la zona concreta del plano donde
      cae, no solo sobre el fondo teórico?

## Lo primero que hay que hacer

El plano de prueba: el despertar del criosueño, diez segundos, a calidad final.
Antes de montar ninguna otra escena. Es lo que valida esta página o la corrige.


## Una sola escena, puertas y posiciones (1 de diciembre de 2026)

### Por qué los cuatro módulos pasan a una sola escena de Unity

Jorge lo pidió diciendo que las escenas separadas causaban el fundido a negro
entre salas. **No es así, y conviene que quede escrito para que nadie lo repita
como si fuera cierto:** el jugador no ejecuta Unity, recibe imágenes ya
renderizadas, y el fundido lo pone el navegador. Se podía quitar sin tocar
Unity.

El motivo real es otro y es bueno: **para que la cámara cruce la puerta y por
el vano se vea ya el módulo siguiente, los dos módulos tienen que existir en el
mismo espacio.** Con escenas separadas eso no se finge. Lo que hoy hay es un
plano de tránsito por un pasillo genérico, igual para los tres cambios de sala;
con una sola escena, cruzar una puerta enseña lo que hay de verdad al otro
lado.

### Las puertas

El kit trae el panel y el marco **por separado** (`Door_DarkMetal`,
`Door_Simple`, `Door_Frame_*`), así que una puerta que se abre es animar el
panel dentro de su marco. No hay que modelar nada.

El rótulo de la puerta dice su estado: cerrada mientras lo está, abierta cuando
se abre para cambiar de módulo. El estado va en el nombre accesible, no sólo en
el color o el icono.

### Las posiciones del jugador

Cada sala tiene varias posiciones de cámara, con perspectivas distintas. Se
cambia de posición al terminar con un objeto.

**Ninguna posición puede dejar un objeto fuera de alcance.** La posición cambia
la perspectiva, nunca lo alcanzable. Si un objeto sólo se viera desde una
posición y el participante acabara en otra, se perderían ítems sin que nadie se
enterara. Esto obliga a que `puntos.json` exporte las coordenadas **por
posición**, no por sala, y a que la prueba de cobertura compruebe que cada
objeto tiene punto **en todas** las posiciones de su sala.

### Lo que esto multiplica

Un plano general por posición, más los primeros planos, más los recorridos.
Con el circuito WebP y los clips de vídeo decididos, cabe; sin ellos no habría
cabido. Por eso el orden de ayer importaba.

## Lo que hay en el kit, y lo que no (1 de diciembre de 2026)

Buscado a petición de Jorge, para la narrativa nueva.

**Hay:** tres alienígenas (`Alien_Cyclop`, `Alien_Oculichrysalis`,
`Alien_Scolitex`), tres drones o criaturas mecánicas (`Enemy_EyeDrone`,
`Enemy_QuadShell`, `Enemy_Trilobite`), puertas en panel y marco, rejillas de
ventilación en tres tamaños, muros rotos (`WallAstra_Straight_Broken`,
`WallBand_Straight_Broken`), tarjeta de acceso y punto de acceso, luces
prácticas de suelo y esquina, y un juego de calcas y señales para rotular.

**No hay ninguna figura humana ni sintética.** Así que la tripulación mixta se
cuenta sólo con objetos. Ver `04-narrativa.md`: resulta ser mejor así.

**Los alienígenas no se usan**, por la decisión de contar al intruso sólo por
rastros. Quedan anotados para que nadie los descubra dentro de seis meses y
crea que se olvidaron.
