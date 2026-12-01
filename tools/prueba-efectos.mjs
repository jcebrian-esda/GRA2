// Los efectos de sonido: pisadas, aviso de consola y compuerta.
//
// Lo que esta prueba defiende no es que suenen, sino las tres reglas de
// 00-accesibilidad.md, que es donde esta el riesgo para el estudio:
//
// - Detras de una pantalla de items NO suena nada. Un ruido mientras alguien
//   decide cuanto se parece a una frase es una variable que el estudio no
//   controla, y afectaria solo a la condicion gamificada.
// - Ningun sonido es el unico canal: todos acompañan algo que ya se ve.
// - Siguen el interruptor de sonido que se elige en la puerta, el mismo que
//   la musica. No hay un segundo interruptor para lo mismo.
//
// Y una de calidad: las pisadas alternan dos muestras. Con una sola repetida
// suena a metralleta, que es lo que delata que es un archivo.
//
//   node tools/prueba-efectos.mjs

import { JSDOM } from "jsdom";
import fs from "fs"; import path from "path";
const RAIZ = process.env.RAIZ || new URL("..", import.meta.url).pathname;
const L = (ok, t) => { console.log(`  ${ok ? "✓" : "✗"} ${t}`); if (!ok) malas++; };
let malas = 0;
const esperar = ms => new Promise(r => setTimeout(r, ms));

const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://local/" });
global.window = dom.window; global.document = dom.window.document;
const store = {};
const almacen = { getItem: k => store[k] ?? null, setItem: (k, v) => store[k] = String(v), removeItem: k => delete store[k] };
global.localStorage = almacen;
Object.defineProperty(dom.window, "localStorage", { value: almacen, configurable: true });
global.matchMedia = () => ({ matches: false, addEventListener() {} });
dom.window.matchMedia = global.matchMedia;

const sonados = [];
dom.window.HTMLMediaElement.prototype.play = function () { sonados.push(this.src); return Promise.resolve(); };
dom.window.HTMLMediaElement.prototype.load = function () {};

const sfx = await import(path.join(RAIZ, "src/engine/sonido.js"));

console.log("\nLos archivos");
const dir = path.join(RAIZ, "assets/audio/efectos");
for (const n of ["paso1", "paso2", "objeto", "puerta"]) {
  const f = path.join(dir, n + ".mp3");
  L(fs.existsSync(f) && fs.statSync(f).size > 1000,
    `${n}.mp3 ${fs.existsSync(f) ? Math.round(fs.statSync(f).size / 1024) + " KB" : "NO ESTÁ"}`);
}

console.log("\nCon el sonido puesto");
sfx.ajustar({ volumen: 0.8 });
L(sfx.efecto("objeto") === true, "suena el aviso de consola");
L(sonados.at(-1)?.includes("objeto.mp3"), "y es su archivo");

console.log("\nDetrás de una pantalla de ítems, nada");
sfx.silencio(true);
const antes = sonados.length;
L(sfx.efecto("objeto") === false, "el aviso no suena");
sfx.pisadas(900);
await esperar(500);
L(sonados.length === antes, "ni las pisadas: donde se mide, no se decora");
sfx.silencio(false);

console.log("\nSin sonido, nada tampoco");
localStorage.setItem("gra2.sonido", "no");
const antes2 = sonados.length;
L(sfx.efecto("puerta") === false, "la compuerta calla");
L(sonados.length === antes2, "y no se crea ningún audio");
localStorage.setItem("gra2.sonido", "si");

console.log("\nLas pisadas alternan");
const antes3 = sonados.length;
sfx.pisadas(900);
await esperar(900);
const pasos = sonados.slice(antes3).filter(s => s.includes("paso"));
L(pasos.length >= 2, `suenan ${pasos.length} pisadas en un recorrido de 0,9 s`);
L(new Set(pasos).size > 1, "y no es siempre la misma muestra");

console.log("\nUn sonido por objeto");
const guion = JSON.parse(fs.readFileSync(path.join(RAIZ, "src/escenas/guion-es.json"), "utf8"));
const manifiesto = JSON.parse(fs.readFileSync(path.join(dir, "manifiesto.json"), "utf8"));
const interactuables = [];
for (const s of Object.values(guion.salas))
  for (const o of s.objetos || []) interactuables.push(o);

// La puerta tiene el suyo aparte, que es el de la compuerta.
const propios = interactuables.filter(o => o.accion !== "avanzar" || !/^puerta[123]$/.test(o.id));
const sinSonido = propios.filter(o => !manifiesto.includes("obj-" + o.id));
L(sinSonido.length === 0,
  sinSonido.length ? `sin sonido propio: ${sinSonido.map(o => o.id).join(", ")}`
                   : `los ${propios.length} objetos tienen sonido propio`);

// Y que no haya dos objetos compartiendo archivo: si dos suenan igual, el
// sonido deja de decir cual se ha abierto, que era el motivo de hacerlos.
const archivos = propios.map(o => "obj-" + o.id);
L(new Set(archivos).size === archivos.length, "ninguno comparte archivo con otro");

// Todos al mismo pico. Que un objeto suene mas fuerte que otro es empujar al
// jugador hacia unos items y no hacia otros.
const gen = fs.readFileSync(path.join(RAIZ, "tools/generar_sonidos.py"), "utf8");
L(/PICO_OBJETO\s*=\s*-18\.0/.test(gen), "y todos salen al mismo pico");

// Si a uno le faltara el sonido, suena el generico en vez de dejar un hueco.
L(/respaldo: "objeto"/.test(fs.readFileSync(path.join(RAIZ, "src/engine/motor.js"), "utf8")),
  "y si faltara alguno, suena el genérico");

console.log("\nEl motor");
const motor = fs.readFileSync(path.join(RAIZ, "src/engine/motor.js"), "utf8");
L(/sfx\.silencio\(true\)/.test(motor), "manda callar al entrar en los ítems");
L(/sfx\.silencio\(false\)/.test(motor), "y lo levanta al volver al módulo");
L(/sfx\.pisadas\(/.test(motor), "pisadas durante el recorrido");
L(/sfx\.efecto\("puerta"\)/.test(motor), "la compuerta al abrir la puerta");
L(/sfx\.efecto\("obj-" \+ o\.id/.test(motor), "y el sonido propio de cada objeto");
L(/sfx\.ajustar\(\{ volumen/.test(motor), "y sigue el control de volumen");
// El clip es mudo a proposito: si el sonido fuera dentro del video, apagarlo
// obligaria a recodificar 38 archivos.
const video = fs.readFileSync(path.join(RAIZ, "src/engine/escena.js"), "utf8");
L(/v\.muted = true/.test(video), "el clip del recorrido va mudo: el sonido es aparte");

console.log(malas ? `\n${malas} fallos.` : "\nTodo correcto.");
process.exit(malas ? 1 : 0);
