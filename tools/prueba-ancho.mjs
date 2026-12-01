// El juego es de ordenador, y eso tiene que estar en el juego, no solo dicho.
//
// 00-accesibilidad.md afirmaba desde hacia tiempo que "el acceso desde movil o
// tableta se detecta y se pide cambiar de dispositivo". No se detectaba: no
// habia una sola linea que lo hiciera. Un documento que da por construido algo
// que no existe es peor que no decir nada, porque el siguiente que lo lea se
// fiara.
//
// El corte es por ancho y no por aparato a proposito. Olfatear el userAgent se
// equivoca en las dos direcciones, y lo que de verdad impide jugar no es tener
// un telefono sino que los rotulos no quepan: por debajo de 880 px se pisan.
// Dicho asi, el aviso tambien es cierto para una ventana de escritorio
// encogida, y se quita solo al ensancharla.
//
//   node tools/prueba-ancho.mjs

import fs from "fs"; import path from "path";
const RAIZ = process.env.RAIZ || new URL("..", import.meta.url).pathname;
const L = (ok, t) => { console.log(`  ${ok ? "✓" : "✗"} ${t}`); if (!ok) malas++; };
let malas = 0;

const html = fs.readFileSync(path.join(RAIZ, "index.html"), "utf8");
const css = fs.readFileSync(path.join(RAIZ, "src/engine/estilos.css"), "utf8");

console.log("\nEl aviso existe y es anunciable");
L(/id="estrecho"/.test(html), "el aviso esta en el HTML, no construido por guion");
L(/role="alertdialog"/.test(html), "lo anuncia un lector de pantalla");
L(/aria-labelledby="estrecho-titulo"/.test(html) && /id="estrecho-titulo"/.test(html),
  "tiene nombre accesible");
L(/aria-describedby="estrecho-texto"/.test(html) && /id="estrecho-texto"/.test(html),
  "y descripcion accesible");

console.log("\nEl corte");
L(/\.estrecho\s*\{\s*display:\s*none/.test(css), "nace oculto en CSS, no en JavaScript");
const mq = /@media \(max-width:\s*(\d+)px\)\s*\{([\s\S]*?)\n\}/.exec(css);
L(!!mq, "lo enciende una media query de ancho");
if (mq) {
  const corte = Number(mq[1]);
  // El ancho minimo al que ningun par de rotulos se pisa, medido en
  // prueba-rotulos, es 880. El corte tiene que caer justo por debajo.
  L(corte === 879, `corta en ${corte}px, justo por debajo de los 880 donde ya caben`);
  L(/body > header[^}]*display:\s*none/.test(mq[2]),
    "y saca del arbol lo de debajo, para que nadie lea una partida que no se puede jugar");
}

console.log("\nY no olfatea el aparato");
const js = ["motor", "vista", "escena", "almacen"]
  .map(f => fs.readFileSync(path.join(RAIZ, `src/engine/${f}.js`), "utf8")).join("\n");
// almacen.js guarda el userAgent como dato de la sesion, que es otra cosa:
// lo que no puede hacer es decidir con el.
L(!/userAgent\s*(\.|\[)?\s*(match|test|indexOf|includes)/.test(js),
  "no decide nada mirando el userAgent");

console.log(malas ? `\n${malas} fallos.` : "\nTodo correcto.");
process.exit(malas ? 1 : 0);
