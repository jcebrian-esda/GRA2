// Prueba del video de inicio y su musica.
//
//   node tools/prueba-sonido.mjs
//
// Simula lo que hace un navegador de verdad: play() con sonido se rechaza
// mientras la persona no haya tocado la pagina, y mudo se acepta siempre.
//
// Fija dos fallos reales:
//   1. Se pedia el sonido en el mismo instante que arrancaba el bucle mudo, y
//      eso cancelaba la reproduccion: el video se quedaba parado en el poster.
//   2. Se buscaba el sonido en el video, y el video de VASSIP trae la pista de
//      audio vacia: -91 dB, silencio. La musica es un archivo aparte, como lo
//      era en VASSIP, donde la ponia un AudioSource y no el VideoPlayer.

import { JSDOM } from "jsdom";
import fs from "fs"; import path from "path";
const RAIZ = process.env.RAIZ || new URL("..", import.meta.url).pathname;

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
window.HTMLMediaElement.prototype.load = function () {};

// La politica de autoplay, tal como se comporta de verdad
let huboGesto = false;
Object.defineProperty(window.HTMLMediaElement.prototype, "paused", {
  get() { return this._parado !== false; }, configurable: true
});
window.HTMLMediaElement.prototype.play = function () {
  if (!this.muted && !huboGesto) { this._parado = true; return Promise.reject(new Error("NotAllowedError")); }
  this._parado = false;
  return Promise.resolve();
};
global.fetch = async r => { const f = path.join(RAIZ, r.replace(/^\//, ""));
  return fs.existsSync(f) ? { ok: true, status: 200, json: async () => JSON.parse(fs.readFileSync(f, "utf8")) } : { ok: false, status: 404 }; };

const fallos = []; const ok = (c, m) => c ? console.log("  ✓ " + m) : (fallos.push(m), console.log("  ✗ " + m));
const vid = () => document.getElementById("video-fondo");
const mus = () => document.getElementById("musica");

await import(path.join(RAIZ, "src/engine/motor.js"));
await new Promise(r => setTimeout(r, 200));

console.log("1. Al abrir la pagina");
ok(vid().getAttribute("src") === "assets/video/inicio.mp4", "el video de VASSIP esta cargado");
ok(vid().paused === false, "el bucle corre desde el primer momento");
ok(vid().muted === true, "y corre mudo: el video nunca tuvo sonido que dar");
ok(mus(), "la musica es un elemento propio");
ok(mus().getAttribute("src") === "assets/audio/inicio.mp3", "y carga la del menu de VASSIP");
ok(mus().hasAttribute("loop"), "en bucle");
ok(mus().paused, "todavia callada, que el navegador aun no ha visto un gesto");
const avisos = [...document.querySelectorAll("#contenido .acciones .btn")].map(b => b.textContent);
ok(avisos.join(" | ") === "Entrar con sonido | Entrar sin sonido",
   "el aviso ofrece las dos entradas: " + avisos.join(", "));
ok(document.body.textContent.includes("opciones de accesibilidad"),
   "y anuncia que hay ajustes de accesibilidad");

console.log("\n2. Entrar con sonido");
huboGesto = true;   // el boton del aviso ES el gesto que pide el navegador
[...document.querySelectorAll("#contenido .acciones .btn")].find(b => b.textContent === "Entrar con sonido").click();
await new Promise(r => setTimeout(r, 200));
ok(mus().paused === false, "la musica arranca con ese mismo clic");
ok(vid().paused === false, "y el video sigue corriendo");
ok(document.querySelector(".btn-sonido"), "en el menu queda el control para quitarlo");

console.log("\n3. Los cuatro botones de VASSIP");
const etiquetas = [...document.querySelectorAll(".menu .btn")].map(b => b.textContent);
ok(etiquetas.join(" | ") === "Jugar | Cómo jugar | Accesibilidad | Créditos",
   "estan los cuatro: " + etiquetas.join(", "));
ok(etiquetas.every(e => e !== e.toUpperCase()),
   "en el DOM van en minusculas: las mayusculas las pone el CSS, porque un lector de pantalla las deletrea");
console.log(fallos.length ? `\nFALLOS: ${fallos.length}` : "\nTodo correcto.");
process.exit(fallos.length ? 1 : 0);
