// El orden de los cuestionarios no depende de lo que haga el participante.
//
//   node tools/prueba-orden.mjs
//
// Abre los objetos en todos los ordenes posibles y, antes de contestar cada uno,
// abre los demas, lee lo que cuentan y se vuelve. Tambien retoma una partida
// cortada a mitad de un objeto. En todos los casos las preguntas tienen que salir
// en el orden del cuestionario, y una vez dentro no se sale sin contestarlas.
//
// Cada caso va en su propio proceso: el motor guarda su estado en el modulo.

import { JSDOM } from "jsdom";
import { spawnSync } from "child_process";
import { fileURLToPath } from "url";
import fs from "fs"; import path from "path";
const RAIZ = process.env.RAIZ || new URL("..", import.meta.url).pathname;
const leer = f => JSON.parse(fs.readFileSync(path.join(RAIZ, f), "utf8"));
const guion = leer("src/escenas/guion-es.json"), banco = leer(leer("config.json").instrumentos);
const permuta = l => l.length < 2 ? [l] : l.flatMap((x, i) => permuta([...l.slice(0, i), ...l.slice(i + 1)]).map(r => [x, ...r]));

if (!process.env.CASO) {
  let malas = 0;
  const L = (ok, t) => { console.log(`  ${ok ? "✓" : "✗"} ${t}`); if (!ok) malas++; };
  const bfi = banco.bloques.find(b => b.id === "bfi2s").items;
  L(bfi.length === 30 && bfi.every((x, i) => x.id === `BFI${i + 1}`), "el banco lleva el BFI-2-S numerado del 1 al 30");
  for (const [clave, sala] of Object.entries(guion.salas)) {
    if (!sala.escala) continue;
    const objetos = sala.objetos.filter(o => o.accion === "items").map(o => o.id);
    const casos = permuta(objetos).map(orden => ({ clave, orden }));
    casos.push({ clave, orden: objetos, medias: objetos.at(-1) });
    for (const caso of casos) {
      const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, CASO: JSON.stringify(caso) }, encoding: "utf8" });
      const linea = (r.stdout || "").split("\n").find(x => x.startsWith("RESULTADO "));
      const f = linea ? JSON.parse(linea.slice(10)) : ["no ha terminado: " + (r.stderr || "").slice(0, 300)];
      L(!f.length, `${sala.nombre}: ${caso.medias ? "retomada a mitad de " + caso.medias : caso.orden.join(", ")}${f.length ? ". " + f.join("; ") : ""}`);
    }
  }
  console.log(malas ? `\n${malas} fallos.` : "\nTodo correcto.");
  process.exit(malas ? 1 : 0);
}

const { clave, orden, medias } = JSON.parse(process.env.CASO);
const claves = Object.keys(guion.salas), n = claves.indexOf(clave), sala = guion.salas[clave];
const items = banco.bloques.find(b => b.id === sala.bloque).items;
const anteriores = claves.slice(0, n).flatMap(k => guion.salas[k].objetos.filter(o => o.accion === "items").map(o => o.id));
const sesion = {
  sesion_id: "prueba", participante: null, inicio: new Date().toISOString(), respuestas: { SD1: "prueba" }, tiempos: {},
  contenidos_abiertos: [], orden_hub: [], orden_objetos: [], salas_vistas: claves.map(k => guion.salas[k].numero),
  objetos_hechos: anteriores, objetos_con_items: anteriores, tramoDeObjeto: {}, tiempo_en_opcionales_ms: 0, ajustes: {}, enviado: false
};
const HECHAS = 3;
if (medias) { sesion.tramoDeObjeto[medias] = 0; for (const it of items.slice(0, HECHAS)) sesion.respuestas[it.id] = 2; }

const dom = new JSDOM(fs.readFileSync(path.join(RAIZ, "index.html"), "utf8"), { url: "http://local/", runScripts: "outside-only", pretendToBeVisual: true });
const { window } = dom;
global.window = window; global.document = window.document;
for (const [k, value] of Object.entries({ navigator: window.navigator, location: window.location, crypto: { randomUUID: () => "t" } }))
  Object.defineProperty(global, k, { value, configurable: true });
global.matchMedia = () => ({ matches: true, addEventListener() {} });
const store = { gra2_sesion: JSON.stringify(sesion) };
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => store[k] = String(v), removeItem: k => delete store[k] };
window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
window.HTMLDialogElement.prototype.close = function () { this.open = false; };
window.HTMLMediaElement.prototype.play = () => Promise.resolve();
window.HTMLMediaElement.prototype.load = () => {};
global.fetch = async r => { const f = path.join(RAIZ, r.replace(/^\//, "")); return fs.existsSync(f)
  ? { ok: true, status: 200, json: async () => JSON.parse(fs.readFileSync(f, "utf8")) } : { ok: false, status: 404 }; };

const $$ = s => [...document.querySelectorAll(s)];
const boton = t => $$("#contenido button").find(b => b.textContent.startsWith(t));
const fallos = new Set(), vistos = [];
const zona = id => $$(".zona").find(b => b.getAttribute("aria-label").startsWith(sala.objetos.find(o => o.id === id).etiqueta));
const contestar = () => {
  while (document.querySelector(".tablero.preguntas")) {
    if (boton("Volver a la sala")) fallos.add("se puede salir sin contestar");
    vistos.push(document.querySelector(".enunciado").textContent);
    const avanza = document.querySelector("#contenido .btn-primario");
    if (!avanza.disabled) fallos.add("se puede avanzar sin contestar");
    document.querySelector(".opcion input").click();
    avanza.click();
  }
};

await import(path.join(RAIZ, "src/engine/motor.js"));
await new Promise(r => setTimeout(r, 120));
boton("Entrar sin sonido").click(); await new Promise(r => setTimeout(r, 60));
$$(".menu .btn").find(b => b.textContent === "Continuar").click();
if (medias) {
  if (!document.querySelector(".tablero.preguntas")) { fallos.add("no vuelve a la pregunta pendiente"); zona(medias).click(); boton("Responder preguntas")?.click(); }
  vistos.push(...items.slice(0, HECHAS).map(x => x.enunciado));
  contestar();
}
const quedan = orden.filter(id => id !== medias);
quedan.forEach((id, i) => {
  // Mirar los demas y volverse no puede gastar preguntas.
  for (const otro of quedan.slice(i + 1)) { zona(otro).click(); boton("Volver a la sala").click(); }
  zona(id).click(); boton("Responder preguntas")?.click();
  contestar();
});
const mal = items.findIndex((x, i) => x.enunciado !== vistos[i]);
if (mal >= 0) fallos.add(`en el puesto ${mal + 1} no sale la pregunta ${mal + 1}, sale la ${items.findIndex(x => x.enunciado === vistos[mal]) + 1}`);
if (vistos.length !== items.length) fallos.add(`salen ${vistos.length} de ${items.length}`);
console.log("RESULTADO " + JSON.stringify([...fallos]));
process.exit(0);
