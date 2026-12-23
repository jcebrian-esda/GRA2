// La descripcion del modulo, que es un ajuste de accesibilidad.
//
// Comprueba los dos fallos que tuvo al construirse. El primero: la descripcion
// SUSTITUIA a lo que dice la IA, asi que quien la necesitaba perdia las
// instrucciones. El segundo, mas sutil: al describir se marcaba la sala como
// vista, y entonces al cerrar la descripcion la narrativa ya estaba consumida
// y la banda salia vacia.
//
//   node tools/prueba-descripcion.mjs

import { JSDOM } from "jsdom";
import fs from "fs"; import path from "path";
const RAIZ = process.env.RAIZ || new URL("..", import.meta.url).pathname;

const guion = JSON.parse(fs.readFileSync(path.join(RAIZ, "src/escenas/guion-es.json"), "utf8"));
const sala1 = guion.salas.sala1;
const conItems = sala1.objetos.filter(o => o.accion === "items");



const dom = new JSDOM(fs.readFileSync(path.join(RAIZ, "index.html"), "utf8"),
  { url: "http://local/", runScripts: "outside-only", pretendToBeVisual: true });
const { window } = dom;
global.window = window; global.document = window.document;
Object.defineProperty(global, "navigator", { value: window.navigator, configurable: true });
Object.defineProperty(global, "location", { value: window.location, configurable: true });
Object.defineProperty(global, "crypto", { value: { randomUUID: () => "t" }, configurable: true });
global.matchMedia = () => ({ matches: false, addEventListener() {} });
const store = {};
const almacen = {
  getItem: k => store[k] ?? null, setItem: (k, v) => store[k] = String(v), removeItem: k => delete store[k]
};
global.localStorage = almacen;
Object.defineProperty(window, "localStorage", { value: almacen, configurable: true });
window.HTMLDialogElement.prototype.showModal = function () { this.open = true };
window.HTMLDialogElement.prototype.close = function () { this.open = false };
window.HTMLMediaElement.prototype.play = function () { return Promise.resolve() };
window.HTMLMediaElement.prototype.load = function () {};
global.fetch = async r => {
  const f = path.join(RAIZ, r.replace(/^\//, ""));
  return fs.existsSync(f)
    ? { ok: true, status: 200, json: async () => JSON.parse(fs.readFileSync(f, "utf8")) }
    : { ok: false, status: 404 };
};

const fallos = []; const ok = (c, m) => c ? console.log("  ✓ " + m) : (fallos.push(m), console.log("  ✗ " + m));
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esperar = ms => new Promise(r => setTimeout(r, ms));
const banda = () => $(".banda-etq")?.textContent || "";
const textoBanda = () => $(".banda-caja p:not(.banda-etq)")?.textContent || "";

await import(path.join(RAIZ, "src/engine/motor.js"));
await esperar(200);
$$("#contenido .acciones .btn").find(b => b.textContent.startsWith("Entrar"))?.click();
await esperar(100);

// El ajuste se enciende ANTES de entrar en el modulo, que es como lo usara
// quien lo necesita: lo deja puesto y juega. Encenderlo estando ya dentro de
// una sala ya leida no puede devolver una narrativa que ya se dio.
console.log("1. Con el ajuste encendido desde el menu, primero describe");
const aj = document.getElementById("aj-descripcion");
aj.checked = true;
aj.dispatchEvent(new window.Event("change", { bubbles: true }));
await esperar(80);

$$(".menu .btn").find(b => b.textContent === "Jugar")?.click();
document.getElementById("cons-acepto").click();
await esperar(100);
for (let i = 0; i < 10 && $(".intro"); i++) $("#contenido .btn-primario")?.click();
// El despertar es un video y en jsdom no se reproduce: se salta con su boton.
document.querySelector(".btn-saltar")?.click();
await new Promise(r => setTimeout(r, 1700));
// La apertura va por bloques: se pulsa hasta que termine y salga la descripcion.
for (let i = 0; i < guion.secuencias.apertura.lineas.length; i++) $("#contenido .btn-primario")?.click();
await esperar(150);

ok(banda() === "Descripción del módulo", "la banda es la descripcion: " + banda());
ok(/izquierda|fondo|derecha/.test(textoBanda()), "y dice donde esta cada cosa");
const seguir = $$(".banda button").find(b => /Continuar/.test(b.textContent));
ok(seguir, "hay un boton para seguir");

console.log("\n2. Al cerrarla aparece la narrativa, no un hueco");
seguir?.click();
await esperar(120);
ok(banda() === "IA de a bordo", "vuelve la banda de la IA: " + banda());
ok(textoBanda().length > 10,
   "y la narrativa sigue ahi, no se la ha comido la descripcion: " + textoBanda().slice(0, 42));

console.log("\n3. Apagado, ni boton ni descripcion");
aj.checked = false;
aj.dispatchEvent(new window.Event("change", { bubbles: true }));
await esperar(100);
ok(!$$(".banda button").some(b => /Describir/.test(b.textContent)), "no hay boton de describir");
ok(banda() !== "Descripción del módulo", "ni se describe: " + banda());

console.log(fallos.length ? `\nFALLOS: ${fallos.length}` : "\nTodo correcto.");
process.exit(fallos.length ? 1 : 0);
