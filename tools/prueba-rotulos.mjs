// Los rotulos de los objetos.
//
// El alto y el cuerpo del rotulo son una fraccion de la imagen, asi que lo que
// cabe en una pantalla cabe en todas. Aqui se comprueba que ninguno pisa a otro
// ni se sale, con el ancho que ocupa cada palabra en monoespaciada.
//
// En la vista de lista la descripcion se ve en pantalla pero iba marcada
// aria-hidden sin sustituto, asi que quien escuchaba oia menos de lo que los
// demas leian.
//
//   node tools/prueba-rotulos.mjs

import fs from "fs"; import path from "path";
const RAIZ = process.env.RAIZ || new URL("..", import.meta.url).pathname;
const L = (ok, t) => { console.log(`  ${ok ? "✓" : "✗"} ${t}`); if (!ok) malas++; };
let malas = 0;
const guion = JSON.parse(fs.readFileSync(path.join(RAIZ, "src/escenas/guion-es.json"), "utf8"));
const planos = JSON.parse(fs.readFileSync(path.join(RAIZ, "src/escenas/planos.json"), "utf8")).salas;
const vista = fs.readFileSync(path.join(RAIZ, "src/engine/vista.js"), "utf8");

// En fracciones de la imagen de 1280x720: letra de 0,6 em con cuerpo de 2,6 %
// del alto, margen de 1,2 em, y dos caracteres mas por la marca de visitado.
const ALTO = 0.041, em = 0.026 * 720 / 1280;
const rot = (z, t) => [z[0], z[1] - ALTO, z[0] + ((t.length + 2) * 0.6 + 1.2) * em, z[1]];
const pisa = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 0.001 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 0.001;
for (const s of Object.values(guion.salas)) {
  const q = s.objetos.map(o => ({ t: o.etiqueta, z: planos[s.plano].objetos[o.id].zona }));
  L(q.every(x => x.t.length <= 22), `${s.nombre}: rotulos de 22 caracteres o menos`);
  const mal = [];
  for (const a of q) { const r = rot(a.z, a.t); if (r[1] < 0 || r[2] > 1) mal.push(a.t + " se sale");
    for (const b of q) if (a !== b && (pisa(r, b.z) || pisa(r, rot(b.z, b.t)))) mal.push(`${a.t} pisa ${b.t}`); }
  L(!mal.length, `${s.nombre}: ${mal.length ? mal.join(", ") : "ningun rotulo pisa a otro"}`);
}

console.log("\nNombre accesible");
L(/function nombreDe\(o, enPantalla = false\)/.test(vista), "nombreDe distingue las dos vistas");
L(/enPantalla && o\.descripcion/.test(vista), "incluye la descripcion solo cuando esta en pantalla");
L(/"aria-label": nombreDe\(o, true\)/.test(vista), "la lista la incluye, porque ahi se lee debajo");
L(/"aria-label": nombreDe\(\{ \.\.\.o, etiqueta: nombre \}\)/.test(vista), "sobre la imagen no, porque ahi no se ve");

console.log(malas ? `\n${malas} fallos.` : "\nTodo correcto.");
process.exit(malas ? 1 : 0);
