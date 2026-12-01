// Cobertura de los planos: cada objeto del guion tiene su punto en la imagen.
//
//   node tools/prueba-planos.mjs
//
// Un objeto sin punto no se puede pulsar, y si es de los que abren preguntas,
// el modulo no se puede terminar. Paso esto una vez con la ventanilla de
// criogenizacion del camarote, que caia fuera de cuadro.

import fs from "fs"; import path from "path";
const RAIZ = process.env.RAIZ || new URL("..", import.meta.url).pathname;
const leer = f => JSON.parse(fs.readFileSync(path.join(RAIZ, f), "utf8"));
const guion = leer("src/escenas/guion-es.json");
const puntos = leer("src/escenas/puntos.json");

const fallos = []; const ok = (c, m) => c ? console.log("  ✓ " + m) : (fallos.push(m), console.log("  ✗ " + m));

console.log("Cada objeto de cada modulo tiene su sitio en el plano");
for (const [clave, sala] of Object.entries(guion.salas)) {
  ok(!!sala.plano, `${clave} declara su plano`);
  ok(fs.existsSync(path.join(RAIZ, sala.fondo)), `${clave}: el render existe (${sala.fondo})`);
  const pasillo = sala.fondo.replace(/\.webp$/, "__transito.webp");
  const ultimo = clave === Object.keys(guion.salas).slice(-1)[0];
  ok(ultimo || fs.existsSync(path.join(RAIZ, pasillo)),
     `${clave}: el pasillo de salida existe${ultimo ? " (el ultimo modulo no tiene)" : ` (${pasillo})`}`);
  // Un objeto tiene que verse desde los dos puestos: si falta en uno, desde
  // ahi no se puede pulsar y la sala se vuelve una trampa.
  const bloque = puntos.salas[sala.plano] || {};
  const puestos = bloque.puestos || [bloque];
  const p = Object.fromEntries(
    Object.keys(puestos[0] || {})
      .filter(id => puestos.every(q => q && q[id]))
      .map(id => [id, puestos[0][id]]));
  const faltan = sala.objetos.filter(o => !p[o.id]).map(o => o.id);
  ok(faltan.length === 0, `${clave}: ${sala.objetos.length} objetos colocados${faltan.length ? " — faltan " + faltan.join(", ") : ""}`);
  for (const o of sala.objetos) {
    const q = p[o.id]; if (!q) continue;
    ok(q.x > 0.02 && q.x < 0.98 && q.y > 0.02 && q.y < 0.98,
       `${clave}/${o.id} cae dentro del cuadro (${q.x.toFixed(2)}, ${q.y.toFixed(2)})`);
    ok(!!q.cerca && fs.existsSync(path.join(RAIZ, q.cerca)),
       `${clave}/${o.id} tiene a donde llegar al acercarse`);
  }
}
console.log(fallos.length ? `\nFALLOS: ${fallos.length}` : "\nTodo correcto.");
process.exit(fallos.length ? 1 : 0);
