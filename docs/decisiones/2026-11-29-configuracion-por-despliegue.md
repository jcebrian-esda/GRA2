# Un sheet por despliegue: la configuración sale del código

Fecha: 2026-11-29

## El problema

En VASSIP, la URL del Apps Script estaba escrita dentro de `SheetsUploader.cs`.
Eso significa que cambiar de hoja obliga a tocar el código y recompilar, que la URL
viaja con cualquier copia del proyecto, y que no hay forma limpia de tener dos
estudios en marcha a la vez.

## La decisión

Un mismo código, varios **despliegues**. Cada despliegue es un archivo de
configuración que el motor lee al arrancar. El código no sabe a qué hoja escribe.

- `config.example.json` va en git como plantilla.
- `config.json` **no** va en git: contiene un endpoint vivo y es propio de cada
  despliegue.

Un despliegue para Prolific, otro para un cliente, otro para una prueba piloto. La
misma base de código, configuraciones distintas.

## Qué contiene la configuración

- El endpoint de la hoja de cálculo donde escribe ese despliegue.
- Qué banco de ítems carga, por si un despliegue usa otra combinación de
  instrumentos.
- De dónde sale el identificador del participante y con qué patrón se valida.
- Datos de contacto y referencia ética que aparecen en los créditos.

## Consecuencias

**El uploader deja de conocer los ítems.** En VASSIP recorría a mano `P1` a `P30`
y `D1` a `D18` con los números escritos en el bucle. Ahora las columnas las genera
el banco de ítems, así que añadir un instrumento no obliga a tocar el envío.

**Cada despliegue necesita su propio Apps Script y su propia hoja.** No se
reutiliza el de VASSIP: datos de estudios distintos no se mezclan, y el endpoint
viejo ya está expuesto en los archivos de aquel proyecto.

**El grupo de control queda fuera de este código.** Esta hoja recoge respuestas
del juego y solo del juego. La recogida de la condición tradicional se hace aparte,
en otra hoja y por otros medios, y la unión de ambos conjuntos es trabajo de
análisis, no de la aplicación. El motor no tiene ni conoce ningún modo "sin
narrativa".

**Aviso de licencias.** Un despliegue para un cliente es uso comercial. El BFI-2 y
el UWES lo prohíben sin permiso previo de sus titulares. La configuración hace que
copiar el proyecto sea trivial técnicamente, pero no legalmente. Ver
`docs/01-instrumentos.md`.
