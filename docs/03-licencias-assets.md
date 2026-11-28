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
| | | | | | | |

## Pendiente de decidir

El kit principal de interiores de ciencia ficción. Según la regla del kit único de
`docs/02-direccion-visual.md`, esta es la decisión de assets más importante del
proyecto: casi todo lo demás saldrá de ahí. Criterios para elegirlo, en orden:

1. Licencia que permita uso comercial, para no cerrarse puertas.
2. Cobertura suficiente para las salas que necesitamos, sin tener que recurrir a
   otro autor.
3. Densidad de textura y escala coherentes dentro del propio kit.
4. Que incluya elementos modulares, que es lo que permite kitbashear.

La calidad visual bruta importa menos de lo que parece. Con la iluminación y el
posproceso del documento de dirección visual, un kit modesto y coherente da mejor
resultado que uno espectacular del que haya que salirse.
