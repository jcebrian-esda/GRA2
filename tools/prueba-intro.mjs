// Prueba de la introduccion narrativa.
//
//   node tools/prueba-intro.mjs
//
// Lo que garantiza: que entre el menu y la IA hablando hay una introduccion,
// que su texto sale del guion y no del codigo, que se puede saltar, y que no
// gasta el trasfondo que los registros opcionales tienen que repartir.

import { JSDOM } from "jsdom";
import fs from "fs"; import path from "path";
const RAIZ = process.env.RAIZ || new URL("..", import.meta.url).pathname;
const guion = JSON.parse(fs.readFileSync(path.join(RAIZ, "src/escenas/guion-es.json"), "utf8"));
const intro = guion.secuencias.introduccion;

const dom = new JSDOM(fs.readFileSync(path.join(RAIZ, "index.html"), "utf8"),
  { url: "http://local/", runScripts: "outside-only", pretendToBeVisual: true });
const { window } = dom;
global.window = window; global.document = window.document;
Object.defineProperty(global, "navigator", { value: window.navigator, configurable: true });
Object.defineProperty(global, "location", { value: window.location, configurable: true });
Object.defineProperty(global, "crypto", { value: { randomUUID: () => "t" }, configurable: true });
global.matchMedia = () => ({ matches: false, addEventListener() {} });
const store = {};
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => store[k] = String(v), removeItem: k => delete store[k] };
window.HTMLDialogElement.prototype.showModal = function () { this.open = true };
window.HTMLDialogElement.prototype.close = function () { this.open = false };
window.HTMLMediaElement.prototype.play = function () { return Promise.resolve() };
window.HTMLMediaElement.prototype.load = function () {};
global.fetch = async r => { const f = path.join(RAIZ, r.replace(/^\//, ""));
  return fs.existsSync(f) ? { ok: true, status: 200, json: async () => JSON.parse(fs.readFileSync(f, "utf8")) } : { ok: false, status: 404 }; };

const fallos = []; const ok = (c, m) => c ? console.log("  ✓ " + m) : (fallos.push(m), console.log("  ✗ " + m));
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const principal = () => $("#contenido .btn-primario");

await import(path.join(RAIZ, "src/engine/motor.js"));
await new Promise(r => setTimeout(r, 150));
// atravesar el aviso de sonido
const entrar = [...document.querySelectorAll("#contenido .acciones .btn")].find(b=>b.textContent.startsWith("Entrar"));
if (entrar) entrar.click();
await new Promise(r=>setTimeout(r,80));
$$(".menu .btn").find(b => b.textContent === "Jugar").click();
$("#cons-acepto").click();

console.log("1. Hay introduccion antes de la IA");
ok($(".intro"), "tras aceptar no se cae directo en la ficcion");
ok(document.body.dataset.fase === "intro", "el cuerpo marca la fase de introduccion");
ok(!document.body.textContent.includes("Bienvenido a bordo"), "la IA todavia no habla");
ok($$(".intro-banda p").length === intro.slides[0].lineas.length,
   `la primera diapositiva trae sus ${intro.slides[0].lineas.length} lineas`);
ok($(".intro-banda p").textContent === intro.slides[0].lineas[0],
   "el texto viene del guion, no del codigo");

console.log("\n2. Se avanza a mano, pantalla a pantalla");
ok(!$$(".acciones .btn").some(b => b.textContent.startsWith("Saltar")),
   "no hay boton de saltar: se ve entera");
ok($$("#contenido .acciones .btn").length === 1, "una sola accion por diapositiva");
ok(!document.body.innerHTML.includes("setInterval"), "nada avanza solo");
principal().click();
ok($(".intro-banda p").textContent === intro.slides[1].lineas[0], "continuar pasa a la siguiente");

console.log("\n3. No gasta el trasfondo de los registros opcionales");
const todo = intro.slides.flatMap(s => s.lineas).join(" ").toLowerCase();
ok(!/tierra|recursos|agotamiento|habitable/.test(todo),
   "la introduccion situa pero no cuenta el porque del viaje");

console.log("\n4. El final entra en la nave");
while ($(".intro")) principal().click();
// El despertar es un video y en jsdom no se reproduce: se salta con su boton.
document.querySelector(".btn-saltar")?.click();
await new Promise(r => setTimeout(r, 1700));
ok(document.body.textContent.includes("Bienvenido a bordo"), "ahora si habla la IA");
ok(document.body.dataset.fase === "juego", "y el cuerpo pasa a fase de juego");
console.log(fallos.length ? `\nFALLOS: ${fallos.length}` : "\nTodo correcto.");
process.exit(fallos.length ? 1 : 0);
