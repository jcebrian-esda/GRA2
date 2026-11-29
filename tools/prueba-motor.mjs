// Prueba de humo del motor, sin navegador.
//
//   npm install jsdom && node tools/prueba-motor.mjs
//
// Recorre el juego entero y comprueba que las escalas salen de los datos, que el
// marcado es semantico y que se registra lo que el estudio necesita.
// No sustituye a probarlo con un lector de pantalla real, que es requisito antes
// de recoger datos. Ver docs/00-accesibilidad.md.

import { JSDOM } from "jsdom";
import fs from "fs"; import path from "path";
const RAIZ = process.env.RAIZ || new URL("..", import.meta.url).pathname;

const dom = new JSDOM(fs.readFileSync(path.join(RAIZ,"index.html"),"utf8"), {
  url: "http://local/?PROLIFIC_PID=abcdefghij0123456789ABCD",
  runScripts: "outside-only", pretendToBeVisual: true
});
const { window } = dom;
global.window = window; global.document = window.document;
Object.defineProperty(global,"navigator",{value:window.navigator,configurable:true});
Object.defineProperty(global,"location",{value:window.location,configurable:true});
global.matchMedia = () => ({ matches:false, addEventListener(){} });
Object.defineProperty(global,"crypto",{value:{randomUUID:()=>"test-uuid"},configurable:true});
const store = {};
global.localStorage = { getItem:k=>store[k]??null, setItem:(k,v)=>store[k]=v, removeItem:k=>delete store[k] };
window.HTMLDialogElement && (window.HTMLDialogElement.prototype.showModal = function(){});
window.HTMLDialogElement && (window.HTMLDialogElement.prototype.close = function(){});
global.fetch = async (r) => {
  const f = path.join(RAIZ, r.replace(/^\//,""));
  if (!fs.existsSync(f)) return { ok:false, status:404 };
  return { ok:true, status:200, json: async () => JSON.parse(fs.readFileSync(f,"utf8")) };
};
global.setTimeout = window.setTimeout = setTimeout;

const GUIONVER = JSON.parse(fs.readFileSync(path.join(RAIZ,"src/escenas/guion-es.json"),"utf8")).veredictos.opciones;
const fallos = [];
const ok = (c,m) => c ? console.log("  ✓ " + m) : (fallos.push(m), console.log("  ✗ " + m));

await import(path.join(RAIZ,"src/engine/motor.js"));
await new Promise(r => setTimeout(r, 120));

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

console.log("\n1. Apertura");
ok($("h1")?.textContent.includes("Verificación"), "título presente");
ok($$(".consola-voz .consola-cuerpo p").length === 6, `6 líneas de apertura (hay ${$$(".consola-voz .consola-cuerpo p").length})`);
ok($(".btn-primario"), "botón continuar");

console.log("\n2. Ficha sociodemográfica");
$(".btn-primario").click();
ok($$("fieldset.item").length === 3, `3 ítems en el primer tramo (hay ${$$("fieldset.item").length})`);
ok($(".btn-primario").disabled === true, "continuar bloqueado sin responder");
ok($$("fieldset.item legend").length === 3, "cada ítem tiene legend");

console.log("\n3. Avance hasta el BFI-2");
let guarda = 0;
while (guarda++ < 60) {
  const inputs = $$("fieldset.item input");
  if (inputs.length) {
    const vistos = new Set();
    for (const i of inputs) {
      if (i.type === "radio" && !vistos.has(i.name)) { vistos.add(i.name); i.click(); }
      else if (i.type !== "radio") { i.value = "30"; i.dispatchEvent(new window.Event("input",{bubbles:true})); }
    }
  }
  const b = $(".btn-primario");
  if (!b || b.disabled) break;
  if ($(".hub")) break;
  b.click();
  if ($(".hub")) break;
}
ok($(".hub"), "se llega al distribuidor de la sala 1");
ok($$(".hub button").length === 3, `3 opciones (hay ${$$(".hub button").length})`);
const etqs = $$(".hub .etiqueta").map(e=>e.textContent);
ok(etqs.includes("Puerta") && etqs.includes("Diario de a bordo") && etqs.includes("Mesa de instrumentos"),
   "Puerta, Diario y Mesa: " + etqs.join(", "));

console.log("\n4. Contenido opcional");
$$(".hub button")[1].click();
ok($("h2")?.textContent === "Diario de a bordo, entrada 1", "abre el diario: " + $("h2")?.textContent);
ok(document.body.textContent.includes("La Tierra dejó de poder sostenernos"), "texto del trasfondo");
$(".btn-primario").click();
ok($(".hub"), "vuelve al distribuidor");
ok($(".hub .visitado"), "marca el contenido ya consultado");
const ses = JSON.parse(store["gra2_sesion"]);
ok(ses.contenidos_abiertos.includes("diario_1"), "registra el contenido abierto");
ok(ses.orden_hub.length === 1 && ses.orden_hub[0].opcion === "h1_diario", "registra la pulsacion del hub: " + JSON.stringify(ses.orden_hub.map(o=>o.opcion)));
ok(ses.tiempo_en_opcionales_ms >= 0, "registra tiempo en opcionales");
ok(ses.participante === "abcdefghij0123456789ABCD", "captura el ID de Prolific de la URL");

console.log("\n5. Escalas desde los datos");
$$(".hub button").find(b=>b.textContent.includes("Puerta")).click();
const opts = $$("fieldset.item")[0]?.querySelectorAll(".opcion").length;
ok(opts === 5, `BFI-2 con 5 puntos (hay ${opts})`);
ok($(".raiz")?.textContent === "Yo soy alguien…", "raíz del BFI-2: " + $(".raiz")?.textContent);
ok($$("fieldset.item").length === 10, `tramo de 10 ítems (hay ${$$("fieldset.item").length})`);


console.log("\n5b. Marco diegetico y campos numericos");
ok($(".consola-panel"), "los items van dentro de un panel de consola");
ok($(".consola-voz"), "la IA habla desde un panel de consola");
ok($(".consola-panel").getAttribute("aria-label"), "el panel tiene etiqueta accesible: " + $(".consola-panel").getAttribute("aria-label"));
ok($(".consola-etq").getAttribute("aria-hidden") === "true", "la chapa decorativa esta oculta a lectores de pantalla");

console.log("\n6. Recorrido completo hasta el final");
let esc7 = false, vueltas = 0;
while (vueltas++ < 400) {
  const inputs = $$("fieldset.item input");
  if (inputs.length) {
    const n = $$("fieldset.item")[0]?.querySelectorAll(".opcion").length;
    if (n === 7) esc7 = true;
    const vistos = new Set();
    for (const i of inputs) {
      if (i.type === "radio" && !vistos.has(i.name)) { vistos.add(i.name); i.click(); }
      else if (i.type !== "radio") { i.value = "12"; i.dispatchEvent(new window.Event("input",{bubbles:true})); }
    }
  }
  if ($(".hub")) { $$(".hub button").find(b=>b.textContent.includes("Puerta")).click(); continue; }
  const b = $(".btn-primario");
  if (!b) break;
  if (b.textContent.includes("Enviar")) break;
  if (b.disabled) break;
  b.click();
}
ok(esc7, "renderiza la escala de 7 puntos del UWES");
const fin = $(".btn-primario");
ok(fin && fin.textContent.includes("Enviar"), "llega a la pantalla de envio");
ok(document.body.textContent.includes("se ha asignado al azar"), "declara que el veredicto es ficcion");
const s2 = JSON.parse(store["gra2_sesion"]);
ok(Object.keys(s2.respuestas).length === 62, `62 respuestas guardadas (hay ${Object.keys(s2.respuestas).length})`);
ok(s2.veredicto && GUIONVER.includes(s2.veredicto), "veredicto de la lista: " + s2.veredicto);
ok(Object.keys(s2.tiempos).length === 62, "tiempo por item registrado");

console.log(fallos.length ? `\nFALLOS: ${fallos.length}` : "\nTodo correcto.");
process.exit(fallos.length ? 1 : 0);
