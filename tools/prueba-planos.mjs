// Lo que se ve y se pulsa en cada sala, comprobado sin navegador.
//
//   node tools/prueba-planos.mjs
//
// Un objeto sin zona no se puede pulsar, y si es de los que abren preguntas el
// modulo no se puede terminar. Dos zonas que se pisan abren el objeto que no es.

import fs from "fs"; import path from "path";
const RAIZ = process.env.RAIZ || new URL("..", import.meta.url).pathname;
const leer = f => JSON.parse(fs.readFileSync(path.join(RAIZ, f), "utf8"));
const guion = leer("src/escenas/guion-es.json"), planos = leer("src/escenas/planos.json"), puzles = leer("src/escenas/puzles.json");
const fallos = []; const ok = (c, m) => c ? console.log("  ✓ " + m) : (fallos.push(m), console.log("  ✗ " + m));
const hay = f => !!f && fs.existsSync(path.join(RAIZ, f)) && fs.statSync(path.join(RAIZ, f)).size > 1000;
const ROTULO = 0.041;                                    // alto del rotulo, encima de la zona

for (const [clave, sala] of Object.entries(guion.salas)) {
  console.log(clave);
  const p = planos.salas[sala.plano];
  ok(!!p && hay(p.fondo), "tiene su imagen");
  const zonas = sala.objetos.map(o => ({ id: o.id, z: p?.objetos[o.id]?.zona, q: p?.objetos[o.id] || {}, puerta: o.accion === "avanzar" || o.accion === "cerrada" }));
  for (const { id, z, q, puerta } of zonas) {
    ok(!!z, `${id} se puede pulsar`);
    if (!z) continue;
    ok(z[0] >= 0 && z[1] - ROTULO >= 0 && z[2] <= 1 && z[3] <= 1, `${id} cabe entero en la imagen, con su rotulo`);
    ok((z[2] - z[0]) * 1138 >= 44 && (z[3] - z[1]) * 640 >= 44, `${id} mide al menos 44 px en la pantalla mas pequena`);
    if (!puerta) ok(hay(q.cerca), `${id} tiene primer plano`);
    ok(!q.ida === !q.vuelta && (!q.ida || (hay(q.ida) && hay(q.vuelta))), `${id}: ida y vuelta van juntas`);
  }
  for (let i = 0; i < zonas.length; i++) for (let j = i + 1; j < zonas.length; j++) {
    const a = zonas[i].z, b = zonas[j].z; if (!a || !b) continue;
    ok(Math.min(a[2], b[2]) <= Math.max(a[0], b[0]) || Math.min(a[3], b[3]) <= Math.max(a[1], b[1]), `${zonas[i].id} y ${zonas[j].id} no se pisan`);
  }
}
console.log("finales");
for (const x of guion.veredictos.opciones) {
  const f = planos.finales[x];
  ok(!!f && hay(f.video) && hay(f.imagen), `"${x}" tiene video e imagen fija`);
  ok(/determinado que usted es un/.test(f?.texto || ""), `"${x}" dice el dictamen de usted`);
}
console.log("puzles");
for (const c of Object.values(guion.contenidos_opcionales)) {
  if (!c.puzle) continue;
  const z = puzles[c.puzle];
  ok(!!z && !!z.caminos[z.buena] && Object.keys(z.caminos).length === 4, `${c.puzle}: cuatro caminos y uno bueno`);
  ok(!!z?.descripcion && !!z?.si && !!z?.no, `${c.puzle}: se puede seguir sin ver el dibujo`);
}
console.log(fallos.length ? `\nFALLOS: ${fallos.length}` : "\nTodo correcto.");
process.exit(fallos.length ? 1 : 0);
