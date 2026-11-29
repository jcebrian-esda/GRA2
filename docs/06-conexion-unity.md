# Conexión con Unity

Fecha: 2026-11-29

## Dónde vive el proyecto de Unity

**Fuera de este repositorio.** Unity es herramienta de autoría, como Blender o
Photoshop, y su salida son los clips renderizados. Un proyecto de Unity ocupa
gigabytes (VASSIP_junio26 son 3,4 GB) y meterlo dentro del repositorio del juego
confundiría qué es este repositorio.

- Proyecto de autoría: `~/Unity Projects/GRA2`, hermano de VASSIP.
- Lo único que cruza a `GRATest` son los vídeos renderizados, a
  `assets/render/`, que está fuera de git por peso.

## Qué vía usamos y por qué

El servidor MCP que corría dentro del editor, dentro del paquete
`com.unity.ai.assistant`, está deprecado. Unity lo ha sustituido por el servidor
MCP de la Unity CLI, apoyado en el paquete Pipeline. Usa el mismo protocolo.

VASSIP tiene instalado el paquete viejo. El proyecto nuevo no lo lleva.

## Pasos

Todo esto se hace en **tu Terminal de macOS**, no desde una sesión de Claude: el
comando `unity` vive en tu Mac, y la shell que Claude tiene conectada es una
máquina Linux aparte donde ese comando no existe.

1. **Crear el proyecto** en Unity Hub, versión 6 o posterior, en
   `~/Unity Projects/GRA2`.
2. **Comprobar si la CLI ya está**: `unity --version`. Las versiones recientes
   del Hub la instalan solas. Si no está:
   `curl -fsSL https://unity.com/install.sh | bash`, y cerrar y reabrir la
   terminal. Alternativa: `brew install --cask unity-cli`. Requiere macOS 14 o
   posterior.
3. **Abrir el proyecto** en el editor de Unity y dejarlo abierto.
4. `unity auth login` para identificarse.
5. `unity pipeline install` desde la carpeta del proyecto. Instala el paquete
   Pipeline y sus dependencias.
6. `unity status` para confirmar que la CLI alcanza el editor. Si esto falla, no
   seguir: lo demás depende de ello.
7. `unity mcp configure --list` para ver los nombres de cliente disponibles, y
   después `unity mcp configure <cliente>` con el que corresponda. Los nombres han
   ido cambiando entre versiones de la CLI, así que se consulta la lista en vez de
   suponerlos.

## Qué esperar

El editor tiene que estar **abierto** para que la CLI pueda controlarlo. El
paquete Pipeline arranca un servidor local al cargar el editor.

Queda por comprobar si las herramientas de Unity aparecen en una sesión de chat
como esta o solo en una sesión de terminal. Se prueba cuando esté montado. Si solo
aparecen en terminal, el trabajo de Unity se hace ahí y el del motor web aquí,
sobre el mismo repositorio y sin ningún problema.

## Referencias

- Unity CLI como sustituto del servidor MCP del editor:
  https://docs.unity.com/en-us/unity-cli/replace-mcp-server-unity-cli
- Paquete Unity Pipeline:
  https://docs.unity.com/en-us/unity-cli/unity-pipeline/unity-pipeline-package
- Plugin de Unity para Claude Code:
  https://docs.unity.com/en-us/ai/unity-plugin/claude-code
