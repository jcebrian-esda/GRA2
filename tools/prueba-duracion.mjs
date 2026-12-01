// Regresion: campos de anios y meses en la pregunta de experiencia laboral.
//
//   npm install jsdom && node tools/prueba-duracion.mjs
//
// Dos fallos que esta prueba fija para siempre:
//   1. Los campos numericos heredaban la clase de las opciones Likert, que
//      oculta el input a proposito. Existian pero no se veian.
//   2. Escribir los meses borraba los anios, porque el estado se leia del valor
//      capturado al dibujar en vez de un objeto compartido.

import { JSDOM } from "jsdom";
import fs from "fs"; import path from "path";
const RAIZ = process.env.RAIZ || new URL("..", import.meta.url).pathname;
const dom = new JSDOM(fs.readFileSync(path.join(RAIZ,"index.html"),"utf8"),
  { url:"http://local/?PROLIFIC_PID=abcdefghij0123456789ABCD", runScripts:"outside-only", pretendToBeVisual:true });
const { window } = dom;
global.window = window; global.document = window.document;
Object.defineProperty(global,"navigator",{value:window.navigator,configurable:true});
Object.defineProperty(global,"location",{value:window.location,configurable:true});
Object.defineProperty(global,"crypto",{value:{randomUUID:()=>"t"},configurable:true});
// Movimiento reducido: sin el, cada objeto tarda medio segundo en abrirse por
// el desplazamiento, y esta prueba recorre el juego entero. El camino que se
// comprueba aqui es el mismo; lo que no se comprueba es la animacion.
global.matchMedia = () => ({ matches:true, addEventListener(){} });
const store = {};
global.localStorage = { getItem:k=>store[k]??null, setItem:(k,v)=>store[k]=v, removeItem:k=>delete store[k] };
window.HTMLDialogElement.prototype.showModal = function(){}; window.HTMLDialogElement.prototype.close = function(){};
global.fetch = async r => { const f = path.join(RAIZ, r.replace(/^\//,"")); return fs.existsSync(f)
  ? { ok:true, status:200, json: async()=>JSON.parse(fs.readFileSync(f,"utf8")) } : { ok:false, status:404 }; };
const fallos=[]; const ok=(c,m)=>c?console.log("  ✓ "+m):(fallos.push(m),console.log("  ✗ "+m));
await import(path.join(RAIZ,"src/engine/motor.js"));
await new Promise(r=>setTimeout(r,120));
// atravesar el aviso de sonido
const entrar = [...document.querySelectorAll("#contenido .acciones .btn")].find(b=>b.textContent.startsWith("Entrar"));
if (entrar) entrar.click();
await new Promise(r=>setTimeout(r,80));
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];

console.log("Experiencia laboral: anios y meses");
// atravesar menu y consentimiento
$$(".menu .btn").find(b=>b.textContent==="Jugar").click();
document.getElementById("cons-acepto").click();
// atravesar la introduccion narrativa
for (let i=0;i<10 && document.querySelector(".intro");i++) document.querySelector("#contenido .btn-primario").click();
// La apertura va por bloques, uno por pulsacion: se pulsa hasta llegar.
for (let i = 0; i < 20 && !$(".punto, .objetos button"); i++) $(".btn-primario")?.click();
// la ficha vive dentro de un objeto de la sala, no en una pantalla suelta
// Los objetos son puntos sobre el plano desde que el juego va a pantalla
// completa; .objetos es el reparto de respaldo, que esta sala ya no usa.
const obj = $$(".punto, .objetos button").find(b=>b.className.includes("con-items"));
ok(obj, "hay un objeto con preguntas en la sala");
obj.click();
// avanzar hasta el tramo 3 de la ficha, donde esta la duracion
for (let i=0;i<4 && !$(".campos");i++){
  for (const inp of $$("fieldset.item input")) {
    if (inp.type==="radio") { if (!document.querySelector(`input[name="${inp.name}"]:checked`)) inp.click(); }
    else if (inp.type!=="number" || !inp.closest(".campos")) { inp.value="30"; inp.dispatchEvent(new window.Event("input",{bubbles:true})); }
  }
  const b=$(".btn-primario"); if (b && !b.disabled) b.click();
}
ok($(".campos"), "se llega a la pregunta de experiencia");
// En esta misma pantalla esta tambien el tipo de contrato: responderlo
for (const inp of $$("fieldset.item input[type=radio]"))
  if (!document.querySelector(`input[name="${inp.name}"]:checked`)) inp.click();
ok($(".btn-primario").disabled === true, "sigue bloqueado: falta la experiencia");
const nums = $$(".campo input");
ok(nums.length === 2, `dos campos numericos (hay ${nums.length})`);
ok($$(".campo-etq").map(e=>e.textContent).join("/") === "años/meses", "etiquetados: " + $$(".campo-etq").map(e=>e.textContent).join("/"));
const style = nums[0] ? window.getComputedStyle(nums[0]) : null;
ok(style && style.opacity !== "0" && style.position !== "absolute",
   "los campos son visibles (no heredan el ocultado de las opciones Likert)");
ok($$(".campo label").every(l=>l.getAttribute("for")), "cada etiqueta apunta a su campo");

nums[0].value="12"; nums[0].dispatchEvent(new window.Event("input",{bubbles:true}));
let s=JSON.parse(store["gra2_sesion"]);
ok(s.respuestas.SD7?.anios === "12", "guarda los años: " + JSON.stringify(s.respuestas.SD7));
ok($(".btn-primario").disabled === true, "no deja continuar con solo los años");
nums[1].value="7"; nums[1].dispatchEvent(new window.Event("input",{bubbles:true}));
s=JSON.parse(store["gra2_sesion"]);
ok(s.respuestas.SD7?.anios === "12" && s.respuestas.SD7?.meses === "7",
   "conserva los años al escribir los meses: " + JSON.stringify(s.respuestas.SD7));
ok($(".btn-primario").disabled === false, "ya deja continuar");
console.log(fallos.length?`\nFALLOS: ${fallos.length}`:"\nTodo correcto.");
process.exit(fallos.length?1:0);
