// Prueba del arranque con una partida a medias.
//
//   node tools/prueba-retomar.mjs
//
// Lo que garantiza: que la pantalla de inicio se ve SIEMPRE. Antes, si quedaban
// respuestas guardadas en el navegador, el juego saltaba directo a la ficcion y
// el menu no aparecia nunca. Ademas comprueba que "Continuar" devuelve a la
// sala donde se estaba, y no al principio.

import { JSDOM } from "jsdom";
import fs from "fs"; import path from "path";
const RAIZ = process.env.RAIZ || new URL("..", import.meta.url).pathname;

const guion = JSON.parse(fs.readFileSync(path.join(RAIZ, "src/escenas/guion-es.json"), "utf8"));
const sala1 = guion.salas.sala1;

// Una partida empezada y sin terminar, cerrada entre objeto y objeto. La que se
// corta a mitad de las preguntas la comprueba prueba-orden.
const sesion = {
  sesion_id: "prueba", participante: null, inicio: new Date().toISOString(),
  respuestas: { p1: 3 }, tiempos: {}, contenidos_abiertos: [], orden_hub: [],
  orden_objetos: [], salas_vistas: [1], objetos_hechos: [],
  objetos_con_items: [], tramoDeObjeto: {},
  tiempo_en_opcionales_ms: 0, ajustes: {}, enviado: false
};

const dom = new JSDOM(fs.readFileSync(path.join(RAIZ, "index.html"), "utf8"),
  { url: "http://local/", runScripts: "outside-only", pretendToBeVisual: true });
const { window } = dom;
global.window = window; global.document = window.document;
Object.defineProperty(global, "navigator", { value: window.navigator, configurable: true });
Object.defineProperty(global, "location", { value: window.location, configurable: true });
Object.defineProperty(global, "crypto", { value: { randomUUID: () => "t" }, configurable: true });
global.matchMedia = () => ({ matches: false, addEventListener() {} });
const store = { gra2_sesion: JSON.stringify(sesion) };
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
const btn = t => $$(".menu .btn").find(b => b.textContent === t);

await import(path.join(RAIZ, "src/engine/motor.js"));
await new Promise(r => setTimeout(r, 150));
// atravesar el aviso de sonido
const entrar = [...document.querySelectorAll("#contenido .acciones .btn")].find(b=>b.textContent.startsWith("Entrar"));
if (entrar) entrar.click();
await new Promise(r=>setTimeout(r,80));

console.log("1. Con una partida a medias");
ok($(".inicio"), "la pantalla de inicio se ve igualmente");
ok(document.body.dataset.fase === "inicio", "el cuerpo esta en fase de inicio");
ok(btn("Continuar"), "ofrece continuar");
ok(btn("Empezar de nuevo"), "y tambien empezar de nuevo");
ok(btn("Continuar")?.classList.contains("btn-primario"), "continuar es la accion principal");

console.log("\n2. Continuar vuelve a la sala, no al principio");
btn("Continuar").click();
await new Promise(r => setTimeout(r, 50));
ok(!$(".inicio"), "sale del menu");
ok(document.body.dataset.fase === "juego", "el cuerpo pasa a fase de juego");
ok(document.body.textContent.includes(sala1.nombre), `entra en ${sala1.nombre}`);
ok(!document.body.textContent.includes("Continuar al juego"), "no repite la apertura");
ok($$(".zona").length === sala1.objetos.length,
   `estan los ${sala1.objetos.length} objetos del modulo`);

console.log("\n3. La sala se ve entera y los objetos van encima");
const plano1 = JSON.parse(fs.readFileSync(path.join(RAIZ, "src/escenas/planos.json"), "utf8")).salas[sala1.plano];
ok($("#img-fondo")?.getAttribute("src") === plano1.fondo,
   "la escena muestra " + ($("#img-fondo")?.getAttribute("src") || "nada"));
ok(document.body.classList.contains("en-escena"), "la pagina se pone en modo escena");
ok($(".capa-puntos"), "los objetos van en una capa sobre la escena");
ok($$(".zona").every(b => b.getAttribute("aria-label")), "y cada uno conserva su nombre accesible");
ok($("#video-fondo")?.hidden, "y el video del menu se ha quitado");

console.log("\n4. Al pulsar un objeto, se viaja hasta el");
const escena = $("#escena");
// Por el id del guion, no por la redaccion del rotulo: ver prueba-motor.
const ETQ_TERMINAL = (() => {
  const salas = Object.values(guion.salas);
  for (const s of salas) for (const o of s.objetos || []) if (o.id === "terminal") return o.etiqueta;
  throw new Error("no hay objeto terminal en el guion");
})();
const destino = $$(".zona").find(b => (b.getAttribute("aria-label") || "").startsWith(ETQ_TERMINAL));
ok(destino, "el terminal de registro tiene su zona en la imagen");
destino.click();
// El clip va del plano de la sala al primer plano. Sin clip, o con movimiento
// reducido, se llega igual.
const clip = plano1.objetos.terminal;
const video = $(".video-recorrido");
ok(video?.getAttribute("src") === clip.ida, "la escena reproduce el clip de ida: " + video?.getAttribute("src"));
ok(video?.muted, "en silencio: el sonido del recorrido no va pegado al video");
ok(!$(".zona"), "y mientras tanto no hay nada mas que pulsar");
// jsdom no reproduce nada, asi que "ended" se fuerza. Dos veces, porque el fallo
// que tenia el juego era ejecutar el final por duplicado.
video.dispatchEvent(new window.Event("ended"));
video.dispatchEvent(new window.Event("ended"));
await new Promise(r => setTimeout(r, 1700));
ok($("#img-fondo")?.getAttribute("src") === clip.cerca, "al llegar queda el primer plano: " + $("#img-fondo")?.getAttribute("src"));
ok($$(".tablero").length === 1 && $(".tablero.lectura"), "lo primero que se lee es lo que cuenta el objeto");
const aPreg = $$("button").find(x => /Responder preguntas/.test(x.textContent));
ok(aPreg, "y hay un boton para pasar a las preguntas");
aPreg.click();
ok($(".tablero.preguntas fieldset.item"), "entonces salen las preguntas, en el mismo panel");

console.log("\n5. Y se vuelve por el mismo camino");
ok(!$$("button").some(x => /Volver a la sala/.test(x.textContent)), "de las preguntas no se sale con un boton");
for (const i of $$("fieldset.item input")) { if (i.type === "radio") i.click(); else { i.value = "12"; i.dispatchEvent(new window.Event("input", { bubbles: true })); } }
for (const x of $$("fieldset.item select")) { x.selectedIndex = 1; x.dispatchEvent(new window.Event("change", { bubbles: true })); }
$("#contenido .btn-primario").click();
const vuelta = $(".video-recorrido");
ok(vuelta?.getAttribute("src") === clip.vuelta, "reproduce el clip de vuelta: " + vuelta?.getAttribute("src"));
vuelta.dispatchEvent(new window.Event("ended"));
await new Promise(r => setTimeout(r, 1700));
ok($("#img-fondo")?.getAttribute("src") === plano1.fondo, "y acaba en el mismo plano de la sala");
ok($$(".zona").length === sala1.objetos.length, "con todos sus objetos");

console.log(fallos.length ? `\nFALLOS: ${fallos.length}` : "\nTodo correcto.");
process.exit(fallos.length ? 1 : 0);
