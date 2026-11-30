# Qué queda

Estado a 30 de noviembre de 2026. Este documento es la lista viva de lo
pendiente: cuando algo se cierra, se borra de aquí y se escribe donde le toque.

El juego se recorre entero de principio a fin, a pantalla completa, con
desplazamiento hacia los objetos, iluminación medida y el endpoint recogiendo
respuestas reales. Lo que queda es lo que hay entre un juego que funciona y un
instrumento con el que se puede recoger datos de verdad.

---

## 1. Decisiones que son tuyas

Ninguna la puedo tomar yo. Las cuatro primeras bloquean la recogida de datos.

### 1.1 El identificador: cuatro dígitos del DNI o código autogenerado

Cuatro dígitos del DNI son 10.000 combinaciones. Cruzados con el bloque
sociodemográfico (edad, género, sector, años de experiencia) dejan de ser un
número y pasan a ser un cuasi-identificador: con pocos participantes por celda,
puede quedar una sola persona posible.

La alternativa que sirve para lo mismo sin ese riesgo es un código que genere el
propio juego y se enseñe al participante, para que pueda darlo si quiere que se
borren sus datos. Detalle en `07-endpoint.md`.

### 1.2 El consentimiento dice "seudonimizada". Puede dejar de ser verdad

Si entran correos electrónicos, la recogida es identificada, no seudonimizada, y
el texto del consentimiento no se corresponde con lo que pasa. Dos salidas: o el
campo rechaza correos, o el consentimiento se reescribe y se lleva al comité.
No se puede dejar como está.

### 1.3 La música no tiene procedencia conocida

`assets/audio/inicio.mp3` viene del VASSIP anterior y no consta de dónde salió.
Suena en el menú y en la introducción, así que la oye cada participante. Hay que
confirmar su licencia o sustituirla por algo con licencia declarada.

### 1.4 La voz

Hay que ejecutar `python3 tools/generar_voz.py --muestras`, escuchar las tres y
elegir una. Con la elegida genero las 91 líneas. Sin esto no hay narración en
voz alta, que es una de las opciones de accesibilidad que el juego promete en su
propia pantalla de inicio.

### 1.5 Los rótulos de los objetos (elige una o varias)

Cuatro propuestas, de más a menos seguras:

1. **Lenguaje de nave.** Monoespaciada en versalitas, corchete de esquina en
   lugar de caja con borde. El rótulo deja de parecer un tooltip del navegador
   y pasa a parecer parte de la interfaz de a bordo. Sin riesgo: es sólo estilo.
2. **Anclar a la silueta, no al centro.** Hoy el rótulo cuelga del centro de la
   caja del objeto, y en objetos anchos o altos queda flotando lejos de lo que
   nombra. Anclarlo al borde de la silueta lo pega a la cosa.
3. **Nombre siempre, detalle sólo al enfocar.** *Esta choca con una regla que ya
   está escrita en `00-accesibilidad.md`: los rótulos se ven siempre, nunca sólo
   al pasar el ratón.* Defendible únicamente si la segunda línea ("Siete campos
   de su expediente") es prescindible para decidir si pulsar, y si aparece
   también con el foco del teclado, no sólo con el puntero. Si esa línea ayuda a
   decidir, esta opción se cae y hay que decir que se cae.
4. **Aparición escalonada, como un escaneo.** Los puntos van apareciendo uno a
   uno. Es la más vistosa y la que más riesgo tiene: añade movimiento a la
   pantalla donde el participante decide, y habría que apagarla entera con
   movimiento reducido.

Si no eliges, hago la 1 y la 2, dejo la 3 fuera por la regla de arriba y la 4
fuera por el movimiento.

### 1.6 Dos decisiones visuales de hoy

- **El tercio superior de los planos generales sigue en penumbra.** O se baja el
  encuadre de la cámara, lo que recoloca los puntos interactuables y obliga a
  comprobar que ningún objeto se sale de cuadro, o se acepta que el techo está
  en sombra.
- **Los tres pasillos son el mismo trozo de nave** y los tres planos se parecen.
  Se pueden tintar los plafones por módulo para diferenciarlos, o se puede
  defender que es la misma nave y tiene que parecerlo.

### 1.7 Borrar las filas de prueba

`PRUEBA-01` y `PRUEBA-02` siguen en las dos pestañas de la hoja.

---

## 2. Lo que puedo hacer yo, en este orden

1. **Los rótulos**, en cuanto elijas (o con el criterio por defecto de 1.5).
2. **Las 91 líneas de voz**, en cuanto haya voz elegida.
3. **El proyecto de Unity bajo control de versiones.** Hoy no lo está: si se
   pierde ese proyecto, se pierde la única forma de volver a renderizar, y los
   PNG del repositorio no se pueden regenerar. Es un `.gitignore` de Unity
   (`Library/`, `Temp/`, `Logs/`, `obj/`) y un primer commit de `Assets/` y
   `ProjectSettings/`.
4. **Repaso de accesibilidad automatizable**: orden de tabulación completo,
   nombres accesibles de cada punto, contraste de cada texto sobre su fondo real
   y comprobación de que no queda ningún objeto sin punto en ninguna sala.

---

## 3. Lo que no se puede automatizar

**La prueba con VoiceOver, de principio a fin, escuchando.** Recorrer el juego
entero con el lector de pantalla encendido y los ojos cerrados. Es la única
forma de saber si lo que promete la pantalla de accesibilidad es cierto. Yo
puedo comprobar que los nombres existen y que el orden es el correcto; no puedo
comprobar que se entienda.

**Un piloto con personas.** Antes de Prolific: tres o cuatro personas que no
hayan visto el juego, cronometrando. Si la duración se dispara, el abandono se
dispara, y un abandono alto sesga la muestra justo en la comparación que el
estudio quiere hacer.

---

## 4. El orden que propongo

1. Decidir 1.1 y 1.2, que son las que tocan al comité.
2. Resolver 1.3, porque la oye todo el mundo.
3. Rótulos y voz, que es lo que falta para que el juego esté completo.
4. Prueba con VoiceOver.
5. Piloto cronometrado.
6. Unity bajo control de versiones y repaso automatizado, que pueden ir en
   paralelo a cualquiera de los anteriores.
