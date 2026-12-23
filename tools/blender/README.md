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

## Orden

| Paso | Guion |
|---|---|
| Imagen fija de cada sala y sus zonas | `sala1.py full` … `sala4.py full` |
| Ver las zonas marcadas y si se solapan | `marcar.py salida.jpg sala1` |
| Primer plano y acercamiento, sala 1 | `acerca.py r` |
| Primeros planos, salas 2 a 4 | `cercas.py r` |
| Acercamientos, salas 2 a 4 | `idas.py` |
| Cruces de puerta | `cruce.py r`, `cruces.py 2 r`, `cruces.py 3 r` |
| Despertar | `desp.py r`, `montaje_desp.py`, sonido en `son_desp.py` |
| Personajes y finales | `partes.py`, `pers.py`, `final.py`, `montaje_final.py`, sonido en `sonido.py` |
| Puzles | `puzle.py`, `puzle_datos.py` |
| Todo al juego, con `planos.json` | `montar_assets.py` |

En un ordenador sin tarjeta gráfica, cada fotograma tarda unos 12 segundos. En un
Mac con chip M, activando Metal en Cycles, debería tardar bastante menos.
