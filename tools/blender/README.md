# Las salas, los clips y los personajes

Los guiones con los que se hizo lo que hay en `assets/salas/`. Se escribieron el
22 y el 23 de diciembre de 2026 y se guardan aquí para poder rehacer una sala o
mover un objeto.

No forman parte del juego: el juego solo usa el resultado.

## Qué hace falta

- Blender 5.3 como módulo de Python (`pip install bpy==5.3.1`), con numpy, scipy,
  Pillow y opencv-python, y `ffmpeg`.
- Las piezas glTF de los dos kits de Quaternius (CC0), que están en el repositorio
  de Unity, en `_formatos_no_usados/`.
- La malla base de MakeHuman (CC0), solo para los personajes de los finales.

Las rutas están escritas a mano al principio de `esc.py` (`M`), de `sala.py`
(`K0`) y de `montar_assets.py` (`J`). Hay que cambiarlas por las de cada equipo.

## Quién hace qué

`nave.py` coloca las cuatro salas en su sitio: la 2 en el centro, la 3 a su
izquierda y la 4 a su derecha. Los objetos de las salas 3 y 4 siguen en
`sala3.py` y `sala4.py`. `cercas.py`, `cruce.py`, `cruces.py` e `idas.py` son de
la versión en línea recta; `nave.py` y `cercas2.py` aún leen datos de alguno.

## Orden

| Paso | Guion |
|---|---|
| Imagen fija de la sala 1 y sus zonas | `sala1.py full` |
| Imagen fija de las salas 2 a 4 y sus zonas | `nave.py 2 r`, `nave.py 3 r`, `nave.py 4 r` |
| Ver las zonas marcadas y si se solapan | `marcar.py salida.jpg sala1`, `marcar.py salida.jpg sala2b` |
| Primer plano y acercamiento, sala 1 | `acerca.py r` |
| Primeros planos, salas 2 a 4 | `cercas2.py r` |
| Acercamientos, salas 2 a 4 | `cercas2.py i` |
| Recorridos entre salas | `recorre.py 12 r`, `recorre.py 23 r`, `recorre.py 34 r` |
| Despertar | `desp.py r`, `montaje_desp.py`, sonido en `son_desp.py` |
| Personajes y finales | `partes.py`, `pers.py`, `final.py`, `montaje_final.py`, sonido en `sonido.py` |
| Puzles | `puzle.py`, `puzle_datos.py` |
| Todo al juego, con `planos.json` | `montar_assets.py` |

En un ordenador sin tarjeta gráfica, cada fotograma tarda unos 12 segundos. En un
Mac con chip M, activando Metal en Cycles, debería tardar bastante menos.
