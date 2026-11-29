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
- La cápsula ocupa el tercio inferior. Los dos tercios superiores son el espacio
  del módulo: ahí es donde se va a notar si la iluminación funciona.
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
