# Qué queda

Estado a 30 de noviembre de 2026, por la tarde. Lista viva: cuando algo se
cierra, se borra de aquí y se escribe donde le toque.

El juego se recorre entero a pantalla completa, con desplazamiento renderizado
por Unity, iluminación medida, rótulos legibles y el endpoint recogiendo
respuestas reales. Lo que queda es lo que hay entre un juego que funciona y un
instrumento con el que se puede recoger datos.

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
La oye cada participante. Hay que confirmar su licencia o sustituirla.

**Bloquea también los efectos de sonido** (2.2): añadir más audio sin
procedencia a un repositorio que va a ser público agrava el mismo problema.

### 1.4 La voz

Ejecutar `python3 tools/generar_voz.py --muestras`, escuchar las tres y elegir
una. Con la elegida genero las 91 líneas. Sin esto no hay narración en voz alta,
que es una de las opciones que el juego promete en su pantalla de inicio.

### 1.5 Dos decisiones visuales

- **El tercio superior de los planos generales sigue en penumbra.** O se baja el
  encuadre de la cámara, lo que recoloca los puntos interactuables y obliga a
  comprobar que ningún objeto se sale de cuadro, o se acepta que el techo está
  en sombra.
- **Los tres pasillos son el mismo trozo de nave** y los tres planos se parecen.
  Se pueden tintar los plafones por módulo, ahora que existen y son fáciles de
  tintar, o se puede defender que es la misma nave y tiene que parecerlo.

### 1.6 Dónde vive la copia del proyecto de Unity

Ya está bajo control de versiones, pero **un repositorio local en el mismo disco
no es una copia de seguridad**: protege de equivocaciones, no de perder el
ordenador. Son 125 MB. Decide dónde se empuja (GitHub privado, otro remoto, un
disco externo) y lo dejo configurado.

### 1.7 Borrar las filas de prueba

`PRUEBA-01` y `PRUEBA-02` siguen en las dos pestañas de la hoja.

---

## 2. Lo que puedo hacer yo

### 2.1 Repaso de accesibilidad automatizable

Orden de tabulación completo, nombres accesibles de cada punto, contraste de
cada texto sobre su fondo real, y comprobación de que no queda ningún objeto sin
punto en ninguna sala. No depende de nada: es lo siguiente que haría.

### 2.2 Efectos de sonido

Empiezan en la primera sala, no antes, para que no se solapen con la música del
menú. Tres reglas:

1. **Detrás de un ítem no suena nada.** La misma regla que la luz en
   movimiento. Pisadas al viajar, sí; un sonido al pulsar un objeto, sí.
   Cualquier cosa sonando mientras alguien lee un enunciado y elige una opción
   cambia las condiciones de lectura, y esa es la diferencia que el estudio
   mide. Ojo: dentro de las salas también hay ítems, así que "empezar en la
   primera sala" no basta por sí solo.
2. **Ningún sonido puede ser el único canal.** Todo sonido duplica algo que ya
   se ve, o el juego falla para quien lo tiene apagado y para quien no oye.
3. **Respetan el interruptor de audio** que ya existe.

Bloqueados por 1.3.

### 2.3 Las 91 líneas de voz

En cuanto haya voz elegida (1.4).

---

## 3. Lo que no se puede automatizar

**La prueba con VoiceOver, de principio a fin, escuchando.** Recorrer el juego
entero con el lector de pantalla encendido y los ojos cerrados. Yo puedo
comprobar que los nombres existen y que el orden es correcto; no puedo comprobar
que se entienda.

**Un piloto con personas.** Antes de Prolific: tres o cuatro personas que no
hayan visto el juego, cronometrando. Si la duración se dispara, el abandono se
dispara, y un abandono alto sesga la muestra justo en la comparación que el
estudio quiere hacer.

---

## 4. El orden que propongo

1. Decidir 1.1 y 1.2, que tocan al comité y cambian texto que ya está dentro del
   juego.
2. Resolver 1.3, que desbloquea la voz y los efectos de sonido a la vez.
3. Repaso de accesibilidad (2.1), que puede ir en paralelo a todo lo anterior.
4. Voz (2.3) y efectos de sonido (2.2).
5. Prueba con VoiceOver.
6. Piloto cronometrado.
7. Empujar el repositorio de Unity a donde decidas (1.6).

---

## Cerrado hoy

- Iluminación: las salas estaban sin luz, no en penumbra. Mediana de 3 sobre
  255 en el camarote; ahora 36, con foco propio en cada primer plano.
- Luz en movimiento: viaje, llegada y ambiente, ninguna detrás de un ítem.
- Los tres planos de tránsito.
- WebP: 42,8 MB de renders en 2,4. El peso de la página es una variable del
  diseño experimental, no una cuestión de pulcritud.
- Desplazamiento renderizado por Unity: tres fotogramas por recorrido, con
  paralaje de verdad.
- Rótulos: sólo la etiqueta, en lenguaje de nave. (Se probó anclarlos al borde
  de la caja del objeto y salió peor; anotado en `00-accesibilidad.md`.)
- El proyecto de Unity, bajo control de versiones.
- El lanzador de pruebas, que cantaba "Todo en verde" con una prueba reventada
  debajo. Y dos pruebas que llevaban días rojas o vacías sin que nadie lo viera.
