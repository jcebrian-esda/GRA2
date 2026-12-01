// Las posiciones del jugador dentro de un módulo.
//
// Hasta el 1 de diciembre cada módulo se veía desde un único sitio, siempre el
// mismo: ibas a un objeto, volvías, y el plano era exactamente el de antes.
// Eso hace que la sala se lea como un decorado y no como un lugar.
//
// Lo que esta prueba defiende:
//
// - Hay más de un puesto por módulo y el jugador cambia al terminar un objeto.
// - Desde TODOS los puestos se ven TODOS los objetos. Si uno se cayera del
//   cuadro en el segundo puesto, no se podría pulsar y el jugador se quedaría
//   encerrado en la sala sin saber por qué.
// - Cada puesto tiene su propio plano general y su propio clip de recorrido
//   hacia cada objeto, porque el recorrido sale de donde uno está.
// - El puesto vive en la sesión: al retomar una partida se sigue donde se
//   estaba, no se reaparece en la puerta.
//
//   node tools/prueba-puestos.mjs

import fs from "fs"; import path from "path";
const RAIZ = process.env.RAIZ || new URL("..", import.meta.url).pathname;
const L = (ok, t) => { console.log(`  ${ok ? "✓" : "✗"} ${t}`); if (!ok) malas++; };
let malas = 0;

const puntos = JSON.parse(fs.readFileSync(path.join(RAIZ, "src/escenas/puntos.json"), "utf8")).salas;
const guion = JSON.parse(fs.readFileSync(path.join(RAIZ, "src/escenas/guion-es.json"), "utf8"));
const motor = fs.readFileSync(path.join(RAIZ, "src/engine/motor.js"), "utf8");

console.log(`\n${Object.keys(puntos).length} módulos`);
for (const [sala, bloque] of Object.entries(puntos)) {
  const puestos = bloque.puestos || [];
  L(puestos.length >= 2, `${sala}: ${puestos.length} puestos`);
  L((bloque.fondos || []).length === puestos.length,
    `  un plano general por puesto (${(bloque.fondos || []).length})`);

  // El mismo conjunto de objetos desde todos los puestos.
  const ids = puestos.map(q => Object.keys(q || {}).sort().join(","));
  L(new Set(ids).size === 1,
    ids.length && new Set(ids).size === 1
      ? `  los mismos ${Object.keys(puestos[0]).length} objetos desde los dos`
      : `  DISTINTOS objetos según el puesto: ${ids.join("  |  ")}`);

  // Y su clip, uno por puesto y objeto.
  for (let q = 0; q < puestos.length; q++) {
    const sinVideo = Object.entries(puestos[q] || {})
      .filter(([, o]) => !o.video).map(([id]) => id);
    L(sinVideo.length === 0,
      sinVideo.length ? `  puesto ${q + 1}: sin clip ${sinVideo.join(", ")}`
                      : `  puesto ${q + 1}: todos con su clip`);
    // Dos puestos no pueden compartir clip: saldrían del mismo sitio.
    for (const [id, o] of Object.entries(puestos[q] || {})) {
      const otro = puestos[(q + 1) % puestos.length]?.[id];
      if (otro && otro.video === o.video)
        L(false, `  puesto ${q + 1}: ${id} comparte clip con otro puesto`);
    }
  }
}

console.log("\nLa vuelta y el traslado");
// Volver del objeto era un corte seco, y encima cambiaba el puesto: dos
// saltos a la vez. La vuelta es el clip de ida al reves (no hay que
// renderizar nada) y el traslado SI se renderiza aparte, porque ahi la camara
// tambien gira y girar al reves no es lo mismo.
for (const [sala, bloque] of Object.entries(puntos)) {
  const t = bloque.traslados || {};
  L(Object.keys(t).length === (bloque.puestos || []).length,
    `${sala}: un traslado por sentido (${Object.keys(t).length})`);
  for (const [par, ruta] of Object.entries(t)) {
    const f = path.join(RAIZ, ruta);
    L(fs.existsSync(f), `  ${par}: existe ${ruta.split("/").pop()}`);
  }
  // La vuelta se deriva del nombre de la ida. Derivar es comodo y se queda
  // obsoleto en silencio, asi que se comprueba que cada una existe de verdad.
  for (const puesto of bloque.puestos || [])
    for (const [id, o] of Object.entries(puesto || {})) {
      if (!o.video) continue;
      const vuelta = path.join(RAIZ, o.video.replace(/\.mp4$/, "__vuelta.mp4"));
      if (!fs.existsSync(vuelta)) L(false, `  falta la vuelta de ${id}`);
    }
}
L(true, "todas las vueltas derivadas existen");

console.log("\nEl motor");
L(/function cambiarDePuesto/.test(motor), "sabe cambiar de puesto");
L(/cambiarDePuesto\(\);/.test(motor), "y lo hace al terminar con un objeto");
L(/S\.puestos/.test(motor), "el puesto vive en la sesión, no en una variable suelta");
L(/function fondoDePuesto/.test(motor), "el plano general sigue al puesto");
L(/esc\.recorridoEnVideo\(p\.video/.test(motor), "y el recorrido reproduce el clip");
L(/function volverAlModulo/.test(motor), "sabe volver del objeto al módulo");
L(/__vuelta\.mp4/.test(motor), "reproduciendo la ida al revés");
L(/trasladoAlSiguiente/.test(motor), "y después camina al otro puesto");
L(/VUELTA_MAS_RAPIDA/.test(motor), "la vuelta va más deprisa que la ida");
// El relevo video -> imagen: primero se pone la imagen, luego se quita el
// video. Al reves parpadea, que es lo que se veia como "frames congelados".
const esc = fs.readFileSync(path.join(RAIZ, "src/engine/escena.js"), "utf8");
L(/img\.addEventListener\("load", soltar/.test(esc),
  "y el vídeo no se quita hasta que la imagen de debajo está cargada");
// Los tres escalones: si falta el clip, quedan los fotogramas; si faltan,
// el acercamiento por CSS. Nunca una pantalla quieta sin salida.
const viaje = motor.slice(motor.indexOf("function viajarA"), motor.indexOf("function abrirPuertaY"));
L(/p\.video/.test(viaje) && /p\.pasos/.test(viaje) && /esc\.viajar/.test(viaje),
  "con dos respaldos si el clip falta");

console.log(malas ? `\n${malas} fallos.` : "\nTodo correcto.");
process.exit(malas ? 1 : 0);
