# Plano de prueba: despertar del criosueño

Fecha: 2026-11-29

Este es el primer plano que se monta, y su función no es salir en el juego sino
**validar o corregir `docs/02-direccion-visual.md`**. Diez segundos a calidad
final. Si al verlo la dirección visual no se sostiene, se cambia la dirección
visual, no el plano.

## Qué cuenta el plano

El participante despierta. No se ha movido todavía, no sabe dónde está, y la nave
ya está alerta. El plano tiene que decir tres cosas sin una palabra: **estás
encerrado, estás solo, algo va mal.**

## Encuadre

- Cámara **fija**, sin movimiento. Si más adelante se añade algo, un empuje muy
  lento hacia la cápsula, en un solo eje, nunca lateral.
- Altura de ojos de una persona tumbada que acaba de incorporarse, no cenital ni
  de dron.
- **Sin cápsula en cuadro** (decidido el 2026-11-29, ver más abajo). La altura
  baja de cámara ya comunica que el participante acaba de incorporarse, y el
  primer término en sombra se lee como el interior de la cápsula sin necesidad de
  modelarla.
- El tercio inferior cae a negro por caída de luz y viñeteado. Los dos tercios
  superiores son el espacio del módulo: ahí se nota si la iluminación funciona.
- Composición asimétrica. Nada centrado.

## Luz

Tres fuentes, ninguna más:

1. **Clave fría**, desde dentro de la cápsula o desde un panel próximo. Es la que
   define el volumen y la que hace el tono cian de la paleta.
2. **Relleno muy bajo**, apenas por encima de negro, para que las sombras no se
   cierren del todo. Sin esto el plano se ve plano, no oscuro.
3. **Acento ámbar intermitente**, lejos y pequeño, fuera del foco de atención. Es
   la alarma. No ilumina, señala.

Todo lo demás, en sombra profunda. Lo que no se ilumina no hay que modelarlo, y es
lo que permite usar un kit estilizado sin que se note.

## Posproceso

El de `docs/02-direccion-visual.md`, idéntico al que llevarán los otros planos:
niebla volumétrica de densidad constante, profundidad de campo discreta enfocada en
la cápsula, bloom solo en emisivos, aberración cromática muy leve, grano sutil, y
el etalonaje final con la paleta del documento.

## Qué estamos comprobando

El plano responde a estas preguntas y a ninguna otra:

- [ ] ¿El kit de Quaternius aguanta esta iluminación, o lo estilizado se pelea con
      lo atmosférico?
- [ ] ¿La paleta del documento funciona en un render real o había que cambiarla?
- [ ] ¿Un kit estilizado con esta luz se lee como dirección de arte deliberada, o
      se lee como barato? Esta es la pregunta de verdad.
- [ ] ¿La receta de posproceso suma o se nota?
- [ ] ¿Cuánto se tarda en montar un plano? Multiplicado por diez, ese es el
      calendario de producción.

## Qué no estamos comprobando

Ni la interfaz, ni los textos, ni el audio, ni la interacción. Solo imagen. Si al
mirarlo surge la tentación de añadir un botón para ver cómo queda, es señal de que
hay que parar.

## Después

Con el plano hecho, se revisa `docs/02-direccion-visual.md` y se corrige lo que no
se sostuvo. Solo entonces se montan los nueve restantes, y ya con la receta fijada
para que los diez compartan luz y etalonaje, que es la regla que sostiene todo el
resultado.


---

# Resultado de la primera sesión

Fecha: 2026-11-29. Render de referencia: `assets/render/criopod_v1.png`.

## Qué respondió el plano

**¿El kit de Quaternius aguanta esta iluminación?** Sí, y con holgura. La carpeta
`FBX (Unity)` trae los materiales ya configurados como URP Lit con texturas PBR
completas (BaseColor, Normal, ORM, Emissive). No hubo que montar un solo material.

**¿Lo estilizado se pelea con lo atmosférico?** No. Con niebla, sombras profundas
y contraste frío-cálido, el low poly se lee como dirección de arte y no como
limitación. Los decals de pared del propio kit aportan detalle gratis.

**¿La paleta del documento funciona en un render real?** Sí, con un matiz: el
ámbar de alarma es mucho más potente de lo previsto. A la intensidad que parecía
razonable se comía la atención del cuadro. Acabó a menos de la mitad. El ámbar es
señal, no iluminación, y conviene que el documento lo diga así.

**¿La receta de posproceso suma?** Es más que un acabado: **sin tonemapping la
imagen no existe**. URP recorta a color plano todo valor por encima de 1, así que
el primer render salió cian puro y negro, sin tonos intermedios. El Volume con
ACES no es la capa final, es el requisito para poder juzgar nada.

**¿Cuánto cuesta un plano?** Entre una hora y hora y media, contando los errores.
Siete iteraciones. Multiplicado por los diez planos previstos, entre diez y quince
horas de producción, sin contar el render final ni el montaje.

## Lo que no funcionó

**El criopod.** El kit no trae cápsula ni nada parecido, así que el borde se
construyó con primitivas usando el material del kit. En cuadro se lee como una
banda oscura, no como el borde de una cápsula. Es el elemento más débil del plano
y requiere decisión: o se modela una cápsula en condiciones, o se reencuadra el
plano para no necesitarla.

**El suelo compite.** La luz clave apuntada al suelo convertía la zona central en
lo más brillante del cuadro, que es donde no hay nada que mirar. Se resolvió
cerrando la clave sobre el pod y dejando que el vano del fondo sea el punto más
luminoso. Regla que conviene recordar en los otros nueve planos: **lo más
brillante del cuadro tiene que ser aquello a lo que quieres que mire el
participante.**

## Hallazgos técnicos del kit

- Rejilla de 4 unidades. Muros de 3,02 de alto.
- Los muros **no se centran en la celda**: ocupan el borde +X de una celda de 4,
  con el pivote en el centro de esa celda. Para un muro a la izquierda, rotar 180.
- Los marcos de puerta son anchos en X y finos en Z: van en una línea de muro que
  corra en X, sin rotar.
- Las puertas están en `Platforms/`, no en `Walls/`.
- Los props del EssentialsKit cuelgan de la raíz de `FBX (Unity)`, sin subcarpeta.
- Un vano necesita espacio construido e iluminado detrás, o es un agujero negro.

## Decisión sobre la cápsula

Resuelto el 2026-11-29: **no se modela ninguna cápsula**. El plano se reencuadra
para no necesitarla.

Se barajaron tres salidas: modelar una cápsula en condiciones, reencuadrar, o
dejar las primitivas como silueta deliberada. Se descarta la primera porque abre
un frente de modelado que el proyecto no tiene, y la tercera porque es defender un
fallo como si fuera intención.

El reencuadre funciona porque la información que el plano debe dar no es "hay una
cápsula", sino "acabas de despertar en un sitio cerrado". La altura de cámara se
encarga de lo primero y la oscuridad del primer término de lo segundo. El render
`assets/render/criopod_v2.png` es mejor que el `v1` con el borde falso, no peor.

Regla que se lleva a los nueve planos restantes: **si una pieza no está en el kit,
la primera pregunta no es cómo construirla sino si el plano la necesita de
verdad.**

## Estado

Plano cerrado. La pregunta que motivaba el ejercicio, si este camino visual se
sostiene, tiene respuesta afirmativa, y la dirección visual queda corregida con
los tres hallazgos de arriba.
