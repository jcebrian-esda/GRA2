// La puerta y el paso de una sala a otra.
//
// Primero se abre la puerta con la camara quieta y despues se avanza, en un solo
// clip que termina en el plano de la sala siguiente.
//
//   node tools/prueba-puerta.mjs

import fs from "fs"; import path from "path";
const RAIZ = process.env.RAIZ || new URL("..", import.meta.url).pathname;
let malas = 0; const L = (ok, t) => { console.log(`  ${ok ? "✓" : "✗"} ${t}`); if (!ok) malas++; };
const leer = f => fs.readFileSync(path.join(RAIZ, f), "utf8");
const guion = JSON.parse(leer("src/escenas/guion-es.json")), planos = JSON.parse(leer("src/escenas/planos.json")).salas;
const motor = leer("src/engine/motor.js"), escena = leer("src/engine/escena.js"), vista = leer("src/engine/vista.js");

const salas = Object.values(guion.salas);
salas.forEach((s, i) => {
  const o = s.objetos.find(x => x.accion === "avanzar");
  L(s.objetos.filter(x => /^puerta/.test(x.id)).every(x => x.etiqueta === "Puerta cerrada"), `sala ${i + 1}: las puertas solo dicen que estan cerradas`);
  const c = planos[s.plano].cruce;
  if (i < salas.length - 1) L(!!c && fs.existsSync(path.join(RAIZ, c)), `sala ${i + 1}: existe el clip del cruce (${c})`);
  else L(!c, "la ultima sala no cruza a ninguna");
});
L(/replace\(\/cerrada\$\/, "abierta"\)/.test(vista), "al completar la sala el rotulo pasa a decir abierta");
L(guion.salas.sala2.objetos.filter(x => /^puerta/.test(x.id)).every(x => x.lado), "las dos puertas de la sala 2 se distinguen de oido");

const cruzar = motor.slice(motor.indexOf("function cruzarAlSiguiente"), motor.indexOf("function abrirItems"));
// Un segundo clic durante el cruce encadenaba dos avances y saltaba un
// instrumento entero sin que nada fallara a la vista.
L(/if \(moviendose\) return;\s*moviendose = true/.test(cruzar), "un segundo clic durante el cruce no hace nada");
L(/moviendose = false; avanzarSala\(\)/.test(cruzar), "y se vuelve a admitir al terminar");
L(/saltar:/.test(cruzar), "se puede saltar");
L(/sinMovimiento\(\)\) \{ if \(fin\) imagen\(fin/.test(escena), "con movimiento reducido no hay clip, se llega a la imagen final");
L(/loadedmetadata/.test(escena) && /ms \+ 2500/.test(escena), "la red de seguridad se ajusta a la duracion del clip");
// La vuelta de cada objeto se ejecutaba dos veces.
L(/if \(soltado\) return;/.test(escena) && /if \(hecho\) return;/.test(escena), "el final de un clip se ejecuta una sola vez");

console.log(malas ? `\n${malas} fallos.` : "\nTodo correcto.");
process.exit(malas ? 1 : 0);
