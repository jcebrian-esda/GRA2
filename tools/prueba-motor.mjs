// Prueba de humo del motor, sin navegador.
//
//   npm install jsdom && node tools/prueba-motor.mjs
//
// Atraviesa el menu y el consentimiento y recorre el juego entero: cuatro salas
// con nombre, cada una una lista de objetos donde unos abren preguntas, otros
// cuentan algo y uno es la salida, con pantalla de transito entre modulos.
//
// La comprobacion que importa esta en el apartado 3b: elige las tres figuras del
// BFI-2 en orden inverso y verifica que aun asi entregan los items 1-10, 11-20 y
// 21-30 en el orden publicado. La agencia del participante no puede mover el
// orden del instrumento.
//
// No sustituye a probarlo con un lector de pantalla real, que es requisito antes
// de recoger datos. Ver docs/00-accesibilidad.md.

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
window.HTMLDialogElement.prototype.showModal=function(){this.open=true}; window.HTMLDialogElement.prototype.close=function(){this.open=false};
global.fetch = async r => { const f = path.join(RAIZ, r.replace(/^\//,"")); return fs.existsSync(f)
  ? { ok:true, status:200, json: async()=>JSON.parse(fs.readFileSync(f,"utf8")) } : { ok:false, status:404 }; };
const fallos=[]; const ok=(c,m)=>c?console.log("  ✓ "+m):(fallos.push(m),console.log("  ✗ "+m));
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const SEL = ".objetos button, .punto";   // lista o plano: el contrato es el mismo
const obj = t => $$(SEL).find(b=>b.getAttribute("aria-label").startsWith(t));
const resolver = () => { for (const i of $$("fieldset.item input")) {
    if (i.type==="radio") { if(!document.querySelector(`input[name="${i.name}"]:checked`)) i.click(); }
    else { i.value="12"; i.dispatchEvent(new window.Event("input",{bubbles:true})); } } };
const GU = JSON.parse(fs.readFileSync(path.join(RAIZ,"src/escenas/guion-es.json"),"utf8"));
// El rotulo del objeto "terminal" del guion. Se lee del guion en vez de
// escribirlo aqui: atar la prueba a la redaccion la rompe cada vez que se
// cambia una palabra, que es justo lo que paso al acortarlos a palabras clave.
const ETQ = (id) => {
  for (const sa of Object.values(GU.salas))
    for (const o of sa.objetos || []) if (o.id === id) return o.etiqueta;
  throw new Error("no hay objeto " + id + " en el guion");
};
const TERMINAL = ETQ("terminal");
const AVANZAN = [...new Set(Object.values(GU.salas)
  .flatMap(sa => (sa.objetos || []).filter(o => o.accion === "avanzar").map(o => o.etiqueta)))];

window.HTMLMediaElement.prototype.play=function(){return Promise.resolve()};
window.HTMLMediaElement.prototype.load=function(){};
await import(path.join(RAIZ,"src/engine/motor.js"));
await new Promise(r=>setTimeout(r,150));
// atravesar el aviso de sonido
const entrar = [...document.querySelectorAll("#contenido .acciones .btn")].find(b=>b.textContent.startsWith("Entrar"));
if (entrar) entrar.click();
await new Promise(r=>setTimeout(r,80));
// atravesar menu y consentimiento
$$(".menu .btn").find(b=>b.textContent==="Jugar").click();
document.getElementById("cons-acepto").click();
// atravesar la introduccion narrativa
for (let i=0;i<10 && document.querySelector(".intro");i++) document.querySelector("#contenido .btn-primario").click();

console.log("1. La sala es una lista de objetos");
// La apertura va por bloques, uno por pulsacion. Se pulsa hasta llegar a la
// sala en vez de contar los bloques: contarlos aqui ata la prueba al guion.
for (let i = 0; i < 20 && !$(SEL); i++) $(".btn-primario")?.click();
ok($(SEL), "la sala 1 muestra sus objetos");
ok($$(SEL).length === 4, `4 objetos (hay ${$$(SEL).length})`);
ok(obj("Puerta").disabled, "la puerta esta bloqueada hasta completar la verificacion");
ok(obj(TERMINAL), "el terminal de registro esta presente");
const etq = obj(TERMINAL).getAttribute("aria-label");
// El nombre accesible dice lo mismo que el rotulo visible, ni mas ni menos.
// Antes arrastraba la descripcion ("Siete campos de su expediente"): no
// ayudaba a decidir, se quito del rotulo, y si no se ve tampoco se oye, o
// quien usa lector de pantalla tendria una informacion que nadie mas tiene.
ok(etq.startsWith(TERMINAL), "el nombre accesible es la etiqueta: " + etq);
ok(!etq.includes("Siete campos"), "y no arrastra la descripcion que ya no se ve");

console.log("\n2. Un objeto cuenta su historia y despues abre preguntas");
obj(TERMINAL).click();
ok($$("fieldset.item").length === 0, "al abrirlo no hay items todavia");
ok(!$(".consola-panel"), "ni panel de consola: lo que se lee no va en la consola");
const aPreguntas = $$("button").find(x => /Responder preguntas/.test(x.textContent));
ok(aPreguntas, "hay un boton para pasar a las preguntas");
aPreguntas.click();
ok($(".consola-panel")?.getAttribute("aria-label") === TERMINAL,
   "y entonces los items salen en el panel del objeto: " + $(".consola-panel")?.getAttribute("aria-label"));
for (let i=0;i<4 && !$(SEL);i++){ resolver(); const b=$(".btn-primario"); if(b&&!b.disabled) b.click(); }
ok($(SEL), "al terminar vuelve a la sala");
ok(obj(TERMINAL).classList.contains("hecho"), "el objeto queda marcado como hecho");
ok(!obj("Puerta").disabled, "la puerta ya esta habilitada");

console.log("\n3. Transito entre salas");
obj("Puerta").click();
ok($(".destino"), "hay pantalla de transito al cruzar la puerta");
ok($(".destino")?.textContent === "Sala común", "nombra el destino: " + $(".destino")?.textContent);
ok(document.body.textContent.includes("sala común"), "la IA comenta el traslado");
$(".btn-primario").click();
ok($(".sala-titulo")?.textContent === "Sala común", "la sala lleva su nombre visible: " + $(".sala-titulo")?.textContent);

// Abrir un objeto son dos pasos desde el 1 de diciembre: primero cuenta su
// historia, y hay que pulsar "Responder preguntas" para llegar al test. La
// frontera entre la ficcion y el enunciado se quiere limpia, asi que la prueba
// tambien comprueba que existe esa pantalla.
const abrir = nombre => {
  obj(nombre).click();
  const b = $$("button").find(x => /Responder preguntas/.test(x.textContent));
  ok(b, `${nombre}: cuenta su historia antes de preguntar`);
  ok($$("fieldset.item").length === 0, `${nombre}: y no ensena items todavia`);
  b.click();
};

console.log("\n3b. Sala 2: tres objetos personales, orden de items fijo");
ok($$(SEL).length === 6, `6 objetos en la sala 2 (hay ${$$(SEL).length})`);
const conPreguntas = $$(SEL).filter(b=>b.className.includes("con-items"));
ok(conPreguntas.length === 3, `tres objetos con preguntas (hay ${conPreguntas.length})`);
// elegir deliberadamente en orden inverso al publicado
abrir("Arcón");
const primeros = $$("fieldset.item legend").map(l=>l.textContent);
ok(primeros[0] === "Que tiende a estar callado/a.",
   "el objeto elegido primero entrega el item 1 del instrumento: " + primeros[0]);
ok(primeros.length === 10, `diez items (hay ${primeros.length})`);
resolver(); $(".btn-primario").click();
abrir("Maqueta");
const segundos = $$("fieldset.item legend").map(l=>l.textContent);
ok(segundos[0] === "Lleno/a de energía.", "el segundo entrega el item 11: " + segundos[0]);
resolver(); $(".btn-primario").click();
ok(obj("Puerta").disabled, "la puerta sigue bloqueada: falta un objeto");
abrir("Taza");
const terceros = $$("fieldset.item legend").map(l=>l.textContent);
ok(terceros[0] === "Que prefiere que otros asuman la responsabilidad.", "el tercero entrega el item 21: " + terceros[0]);
resolver(); $(".btn-primario").click();
ok(!obj("Puerta").disabled, "con los tres hechos, la puerta se abre");

console.log("\n4. Contenido opcional conviviendo con objetos de preguntas");
// El encabezado del contenido no es el rotulo del objeto: el rotulo es la
// palabra clave que se ve en la imagen, y el titulo es el del texto que se
// abre. Confundirlos ataba la prueba a que coincidieran por casualidad.
const VENTANA = ETQ("ventana2");
const TITULO_VENTANA = GU.contenidos_opcionales["ventana_2"].titulo;
obj(VENTANA).click();
ok($("h2")?.textContent === TITULO_VENTANA, "abre el contenido opcional: " + TITULO_VENTANA);
$(".btn-primario").click();
ok($(SEL), "vuelve a la sala");

console.log("\n5. Recorrido hasta el final");
let g=0, esc6=false, esc7=false;
while (g++ < 300) {
  if ($(SEL)) {
    const pend = $$(SEL).find(b=>b.classList.contains("con-items") && !b.classList.contains("hecho") && !b.disabled);
    if (pend) { pend.click(); continue; }
    // Los objetos que hacen avanzar, segun el guion. Antes iban escritos aqui
    // a mano ("Puerta|Terminal de salida") y al acortar los rotulos el ultimo
    // dejo de encontrarse: el recorrido se paraba y la prueba culpaba al envio.
    const pu = $$(SEL).find(b=>AVANZAN.some(e=>(b.getAttribute("aria-label")||"").startsWith(e)));
    if (pu && !pu.disabled) { pu.click(); if ($(".destino")) $(".btn-primario").click(); continue; }
    break;
  }
  const n = $$("fieldset.item")[0]?.querySelectorAll(".opcion").length;
  if (n===6) esc6=true; if (n===7) esc7=true;
  resolver();
  const b=$(".btn-primario"); if(!b) break;
  if (b.textContent.includes("Enviar")) break;
  if (b.disabled) break;
  b.click();
}
ok(esc6, "escala de 6 puntos (autoeficacia)");
ok(esc7, "escala de 7 puntos (UWES)");
ok($(".btn-primario")?.textContent.includes("Enviar"), "llega al envio");

// La pantalla del resultado, que es donde el juego dice al participante en que
// lo ha clasificado. El veredicto es AL AZAR y no depende de sus respuestas, y
// darle pantalla propia hace mas probable que alguien se lo tome como una
// evaluacion de si mismo. Por eso el aviso que lo desmiente tiene que estar en
// ESTA misma pantalla y ANTES del boton de enviar: en una posterior, quien
// cierre la pestaña se va creyendo que el juego le ha dicho algo sobre el.
console.log("\n6. El resultado y su aviso");
const vered = $(".veredicto-valor")?.textContent;
ok(GU.veredictos.opciones.includes(vered), "muestra la clasificacion: " + vered);
const aviso = $(".fuera-ficcion");
ok(!!aviso, "el aviso de fuera de ficcion esta en la misma pantalla");
ok(/azar/i.test(aviso?.textContent || ""), "y dice que se ha asignado al azar");
ok(!/consola/.test(aviso?.className || ""), "sin marco de consola: no lo dice la IA");
// El orden importa tanto como la presencia: despues del boton no lo lee nadie.
const botonEnviar = $(".btn-primario");
ok(aviso && botonEnviar &&
   (aviso.compareDocumentPosition(botonEnviar) & 4) !== 0,
   "y va antes del boton de enviar, no despues");
const s=JSON.parse(store["gra2_sesion"]);
ok(Object.keys(s.respuestas).length === 62, `62 respuestas (hay ${Object.keys(s.respuestas).length})`);
ok(s.objetos_con_items.length === 7, `7 objetos con preguntas usados (hay ${s.objetos_con_items.length})`);
ok(s.orden_objetos.length > 7, `registra el orden de interaccion (${s.orden_objetos.length} pulsaciones)`);
ok(GU.veredictos.opciones.includes(s.veredicto), "veredicto de la lista: " + s.veredicto);
console.log(fallos.length?`\nFALLOS: ${fallos.length}`:"\nTodo correcto.");
process.exit(fallos.length?1:0);
