# Dirección visual

Fecha: 2026-11-28
Camino elegido: 3D de kit único en Unity, renderizado a vídeo.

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

- Una sola familia, dos pesos. Sans serif, humanista, con buena altura de x y
  formas claramente diferenciadas entre `l`, `I` y `1`.
- La estética de terminal es tentadora pero las monoespaciadas de aspecto técnico
  suelen tener legibilidad peor. Si se usa una, solo para datos cortos y nunca
  para los enunciados de los ítems.
- Tamaño base mínimo 18px en los ítems, con interlineado amplio.
- Longitud de línea entre 55 y 75 caracteres.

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

## Las diez escenas

| # | Escena | Objetos que deben verse |
|---|---|---|
| 0 | Despertar del criosueño | Consentimiento, fuera de ficción |
| 1 | Módulo de criogenización | Terminal de registro, diario de a bordo, mesa de instrumentos |
| 2 | Tránsito a sala común | Plano de traslado, sin objetos |
| 3 | Sala común | Tres figuras en su estantería, diario, ventana de observación |
| 4 | Tránsito a laboratorio | Plano de traslado |
| 5 | Laboratorio | Banco de trabajo, cámara de cultivo, diario |
| 6 | Tránsito a camarote | Plano de traslado |
| 7 | Camarote de tripulación | Cuaderno personal, registro de turnos, fotografía, cápsulas |
| 8 | Veredicto | Cierre aleatorio |

Nueve planos. Los tres de tránsito son cortos y su única función es que se perciba
el desplazamiento físico entre módulos: sin ellos, cambiar de sala es cambiar de
lista y no se siente como moverse.

Cada plano de módulo tiene que mostrar **todos** sus objetos de forma
identificable, porque son con lo que se interactúa. Las tres figuras de la sala
común tienen que distinguirse entre sí: un astronauta con el casco bajo el brazo,
una sonda con las antenas torcidas y un planeta de tela descolorido por un lado.

Recordatorio de `CLAUDE.md`: los títulos de esta tabla son nombres internos. La IA
nunca anuncia qué se está midiendo.

## Checklist anti-cutre

Antes de dar un plano por bueno:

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
