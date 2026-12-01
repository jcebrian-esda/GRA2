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
const conItems = sala1.objetos.filter(o => o.accion === "items");

// Una partida empezada y sin terminar: el participante abrio el primer objeto
// con preguntas de la primera sala y cerro la ventana a medias.
const sesion = {
  sesion_id: "prueba", participante: null, inicio: new Date().toISOString(),
  respuestas: { p1: 3 }, tiempos: {}, contenidos_abiertos: [], orden_hub: [],
  orden_objetos: [], salas_vistas: [1], objetos_hechos: [],
  objetos_con_items: [conItems[0].id], tramoDeObjeto: { [conItems[0].id]: 0 },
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
ok($$(".objetos button, .punto").length === sala1.objetos.length,
   `estan los ${sala1.objetos.length} objetos del modulo`);

console.log("\n3. La escena ocupa la pantalla y los objetos van encima");
ok($("#img-fondo")?.getAttribute("src") === sala1.fondo,
   "la escena muestra " + ($("#img-fondo")?.getAttribute("src") || "nada"));
ok(document.body.classList.contains("en-escena"), "la pagina se pone en modo escena");
ok($(".capa-puntos"), "los objetos van en una capa sobre la escena");
ok($$(".punto").every(b => b.getAttribute("aria-label")), "y cada uno conserva su nombre accesible");
ok($("#video-fondo")?.hidden, "y el video del menu se ha quitado");
ok($$(".punto").every(b => b.getAttribute("aria-label")), "cada objeto conserva su nombre accesible");

console.log("\n4. Al pulsar un objeto, se viaja hasta el");
const escena = $("#escena");
// Por el id del guion, no por la redaccion del rotulo: ver prueba-motor.
const ETQ_TERMINAL = (() => {
  const salas = Object.values(guion.salas);
  for (const s of salas) for (const o of s.objetos || []) if (o.id === "terminal") return o.etiqueta;
  throw new Error("no hay objeto terminal en el guion");
})();
const destino = $$(".punto").find(b => (b.getAttribute("aria-label") || "").startsWith(ETQ_TERMINAL));
ok(destino, "el terminal de registro tiene su punto en el plano");
destino.click();
// Hay dos formas de viajar y las dos valen: con fotogramas renderizados por
// Unity, que es andar de verdad, o con el acercamiento por CSS de respaldo.
// El recorrido tiene tres escalones, de mejor a peor, y cualquiera de los
// tres vale: el clip de 30 fps, los fotogramas sueltos de la tuberia vieja, o
// el acercamiento por CSS, que no necesita ningun archivo. Lo que no vale es
// que no pase nada.
const video = $(".video-recorrido");
const conFotogramas = ($("#img-fondo")?.getAttribute("src") || "").includes("__paso");
ok(video || conFotogramas || escena.classList.contains("viajando"),
   video ? "la escena reproduce el clip del recorrido: " + video.getAttribute("src")
         : conFotogramas ? "la escena pasa los fotogramas del recorrido"
                         : "la escena arranca el acercamiento de respaldo");
if (video) {
  ok(video.muted, "en silencio: el sonido del recorrido no va pegado al video");
  // jsdom no reproduce nada, asi que "ended" no llega nunca. En el navegador
  // si; aqui se fuerza para seguir la prueba.
  video.dispatchEvent(new window.Event("ended"));
} else if (!conFotogramas) {
  ok(escena.style.getPropertyValue("--hacia-x"), "y lo dirige al punto pulsado");
}
await new Promise(r => setTimeout(r, 750));
ok($("#img-fondo")?.getAttribute("src")?.includes("__") || !!$(".flotante"),
   "al llegar se abre el objeto: " + ($("#img-fondo")?.getAttribute("src") || ""));
// Al llegar a un objeto lo primero es su historia, no las preguntas: la
// consola aparece despues de pulsar "Responder preguntas".
ok($(".flotante .consola-voz"), "lo primero que se lee es lo que cuenta el objeto");
const aPreg = $$("button").find(x => /Responder preguntas/.test(x.textContent));
ok(aPreg, "y hay un boton para pasar a las preguntas");
aPreg.click();
ok($(".flotante .consola-panel"), "entonces la consola de preguntas flota encima, no debajo");

console.log(fallos.length ? `\nFALLOS: ${fallos.length}` : "\nTodo correcto.");
process.exit(fallos.length ? 1 : 0);
