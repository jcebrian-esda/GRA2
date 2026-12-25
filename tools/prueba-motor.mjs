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
const SEL = ".objetos button, .zona";   // lista o imagen: el contrato es el mismo
const AVANZA = "#contenido .btn-primario";
// La IA dice lo suyo al entrar, un mensaje cada vez, antes de que haya objetos.
const escuchar = () => { const d = []; for (let i = 0; i < 30 && !$(SEL) && $(".banda"); i++) { d.push($(".banda-caja p:not(.banda-etq)").textContent); $(AVANZA).click(); } return d; };
const obj = t => $$(SEL).find(b=>b.getAttribute("aria-label").startsWith(t));
const resolver = () => { for (const i of $$("fieldset.item input")) {
    if (i.type==="radio") { if(!document.querySelector(`input[name="${i.name}"]:checked`)) i.click(); }
    else { i.value="12"; i.dispatchEvent(new window.Event("input",{bubbles:true})); } }
  for (const x of $$("fieldset.item select")) { x.selectedIndex = 1; x.dispatchEvent(new window.Event("change",{bubbles:true})); } };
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
// La ruta del banco la dice config.json, que es lo que lee el juego: tenerla
// escrita aqui la duplicaria y se quedaria vieja a la primera.
const CFG = JSON.parse(fs.readFileSync(path.join(RAIZ,"config.json"),"utf8"));
const BANCO = JSON.parse(fs.readFileSync(path.join(RAIZ,CFG.instrumentos),"utf8"));
const ITEMS_BFI = BANCO.bloques.find(b => b.id === "bfi2s").items.map(i => i.enunciado);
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
for (let i = 0; i < 20 && !$(SEL); i++) $(AVANZA)?.click();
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
ok($(".tablero.lectura"), "lo que se lee va en una pantalla propia");
const aPreguntas = $$("button").find(x => /Responder preguntas/.test(x.textContent));
ok(aPreguntas, "hay un boton para pasar a las preguntas");
aPreguntas.click();
ok($(".tablero.preguntas")?.getAttribute("aria-label") === TERMINAL,
   "y entonces los items salen en el panel del objeto: " + $(".tablero.preguntas")?.getAttribute("aria-label"));
ok($$("fieldset.item").length === 7, `la ficha sale entera (${$$("fieldset.item").length} campos)`);
for (let i=0;i<4 && !$(SEL);i++){ resolver(); const b=$(AVANZA); if(b&&!b.disabled) b.click(); }
ok($(SEL), "al terminar vuelve a la sala");
ok(obj(TERMINAL).classList.contains("hecho"), "el objeto queda marcado como hecho");
ok(!obj("Puerta").disabled, "la puerta ya esta habilitada");

console.log("\n3. Transito entre salas");
obj("Puerta").click();
ok(!$(SEL), "al llegar habla la IA y todavia no hay objetos");
// Del guion, no escrito aqui: la frase se reescribio con la narrativa y la
// prueba se puso roja por una mayuscula, no porque la IA dejara de hablar.
const S2 = GU.salas.sala2;
const oido = escuchar();
ok(oido.join("|") === [S2.transito, ...S2.entrada].map(x => x.texto).join("|"), `dice sus ${oido.length} mensajes, en orden`);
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

// Las preguntas de los instrumentos salen de una en una: enunciado, opciones,
// y "Siguiente" para pasar a la siguiente. Esto recoge los enunciados en el
// orden en que aparecen, que es lo que el instrumento fija y lo que el
// participante no puede alterar.
const recorrer = (nombre) => {
  const vistos = [];
  for (let i = 0; i < 40; i++) {
    const legs = $$("fieldset.item legend");
    if (!legs.length) break;
    if (legs.length !== 1) {
      ok(false, `${nombre}: sale mas de una pregunta por pantalla (${legs.length})`);
      break;
    }
    vistos.push(legs[0].querySelector(".enunciado").textContent);
    resolver();
    const b = $(AVANZA);
    if (!b || b.disabled) { ok(false, `${nombre}: sin boton para avanzar`); break; }
    const ultima = b.textContent !== "Siguiente";
    b.click();
    if (ultima || $(SEL)) break;
  }
  return vistos;
};

console.log("\n3b. Sala 2: tres objetos personales, una pregunta por pantalla");
ok($$(SEL).length === 7, `cinco objetos y dos puertas en la sala 2 (hay ${$$(SEL).length})`);
const conPreguntas = $$(SEL).filter(b=>b.className.includes("con-items"));
ok(conPreguntas.length === 3, `tres objetos con preguntas (hay ${conPreguntas.length})`);
// elegir deliberadamente en orden inverso al publicado
abrir("Arcón");
ok($$("fieldset.item").length === 1, `una sola pregunta en pantalla (hay ${$$("fieldset.item").length})`);
ok($(AVANZA)?.textContent === "Siguiente", "y el boton dice Siguiente");
ok($(".raiz")?.textContent.startsWith("Yo soy alguien") && ($(".raiz").compareDocumentPosition($(".enunciado")) & 4) !== 0,
   "la raiz va antes de la frase, dentro de la misma leyenda");
const primeros = recorrer("Arcón");
ok(primeros[0] === "Que tiende a estar callado/a.",
   "el objeto elegido primero entrega el item 1 del instrumento: " + primeros[0]);
ok(primeros.length === 10, `y entrega sus diez, de una en una (hay ${primeros.length})`);
// Del banco, no escrito aqui: atar la prueba a la redaccion de un item la
// rompe cada vez que se toca una palabra, y ya paso con los rotulos.
ok(primeros.join("|") === ITEMS_BFI.slice(0, 10).join("|"),
   "en el orden publicado, del 1 al 10, sin saltarse ninguno");
abrir("Maqueta");
const segundos = recorrer("Maqueta");
ok(segundos[0] === "Lleno/a de energía.", "el segundo entrega el item 11: " + segundos[0]);
ok(obj("Puerta cerrada, a la izquierda").disabled, "la puerta sigue bloqueada: falta un objeto");
// El puente: lo que el objeto le remueve a quien juega, antes de preguntar.
// Sin esto se pasaba de la descripcion del objeto al banco de preguntas sin
// nada que las enlazara con la narrativa.
obj("Taza").click();
const pensado = $(".pensamiento");
ok(!!pensado, "al abrir el objeto se piensa algo que lleva a las preguntas");
ok(pensado && !pensado.closest(".banda"),
   "y no va en la consola de la IA: lo piensa quien juega, no lo dice la nave");
$$("button").find(x => /Responder preguntas/.test(x.textContent)).click();
const terceros = recorrer("Taza");
ok(terceros[0] === "Que prefiere que otros asuman la responsabilidad.", "el tercero entrega el item 21: " + terceros[0]);
ok(!obj("Puerta abierta, a la izquierda").disabled, "con los tres hechos, la puerta de la izquierda se abre y lo dice");
ok(obj("Puerta cerrada, a la derecha").disabled, "y la de la derecha sigue cerrada: toca despues");

const puentes = Object.values(GU.salas)
  .flatMap(sa => (sa.objetos || []).filter(o => o.puente).map(o => o.puente));
ok(puentes.length === 6, `los seis objetos con preguntas tienen puente (hay ${puentes.length})`);
ok(puentes.every(x => !x.voz),
   "y ninguno se narra en voz alta: la voz es solo de la IA");

console.log("\n4. Contenido opcional conviviendo con objetos de preguntas");
const VENTANA = ETQ("ventana2");
obj(VENTANA).click();
ok($(".tablero-centro")?.textContent === GU.contenidos_opcionales["ventana_2"].texto, "abre el contenido opcional: " + VENTANA);
ok(!$(".tablero-pie .btn-primario"), "y sin puzle no ofrece mirar de cerca");
$$("button").find(x => /Volver a la sala/.test(x.textContent)).click();
ok($(SEL), "vuelve a la sala");

console.log("\n4b. Volver a un objeto ya contestado no reparte otra vez las preguntas");
{
  const antes = JSON.stringify(JSON.parse(store["gra2_sesion"]).tramoDeObjeto);
  obj("Taza").click(); $$("button").find(x => /Responder preguntas/.test(x.textContent)).click();
  ok(!$$("button").some(x => /Volver a la sala/.test(x.textContent)), "en las preguntas no hay boton para volver a la sala");
  ok($(AVANZA).textContent === "Terminar" && !$(AVANZA).disabled, "como ya esta contestado, se cierra con Terminar");
  $(AVANZA).click();
  ok(JSON.stringify(JSON.parse(store["gra2_sesion"]).tramoDeObjeto) === antes, "los items siguen repartidos igual");
}

console.log("\n5. Recorrido hasta el final");
let g=0, esc6=false, esc7=false, uwesSin=0;
// El puzle no guarda nada: la sesion tiene que quedar igual que antes de abrirlo.
const puzle4 = () => {
  obj("Pertenencias").click();
  const b = $$("button").find(x => x.textContent === "Mirar de cerca");
  ok(b, "contestadas las preguntas, Pertenencias ofrece mirar de cerca");
  b.click();
  const antes = store["gra2_sesion"];
  $$(".puzle-opciones button")[0].click(); $$(".puzle-opciones button")[3].click();
  ok($$(".marca").length === 1 && $$(".puzle-opciones [aria-pressed=true]").length === 1, "dibuja solo el ultimo camino elegido");
  ok(store["gra2_sesion"] === antes, "y no guarda nada del puzle");
  $$("button").find(x => /Volver a la sala/.test(x.textContent)).click();
};
while (g++ < 300) {
  if ($(SEL)) {
    const pend = $$(SEL).reverse().find(b=>b.classList.contains("con-items") && !b.classList.contains("hecho") && !b.disabled);
    if (pend) { pend.click(); continue; }
    // Los objetos que hacen avanzar, segun el guion. Antes iban escritos aqui
    // a mano ("Puerta|Terminal de salida") y al acortar los rotulos el ultimo
    // dejo de encontrarse: el recorrido se paraba y la prueba culpaba al envio.
    // Todas las puertas se llaman igual: la que avanza es la que dice "abierta".
    const pu = $$(SEL).find(b=>AVANZAN.some(e=>(b.getAttribute("aria-label")||"").startsWith(e.replace(/cerrada$/, "abierta"))));
    if (pu && !pu.disabled) {
      if (obj("Pertenencias")) puzle4();
      pu.click(); escuchar(); continue;
    }
    break;
  }
  const n = $$("fieldset.item")[0]?.querySelectorAll(".opcion").length;
  if (n===6) esc6=true; if (n===7) { esc7=true; if (!$(".instruccion-instrumento")) uwesSin++; }
  resolver();
  const b=$(AVANZA); if(!b) break;
  if (b.textContent.includes("Enviar")) break;
  if (b.disabled) break;
  b.click();
}
ok(esc6, "escala de 6 puntos (autoeficacia)");
ok(esc7, "escala de 7 puntos (UWES)");
ok(uwesSin === 0, "la instruccion del UWES sale en todas sus preguntas, tambien si se empieza por Turnos");
ok($(AVANZA)?.textContent.includes("Enviar"), "llega al envio");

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
const botonEnviar = $(AVANZA);
ok(aviso && botonEnviar &&
   (aviso.compareDocumentPosition(botonEnviar) & 4) !== 0,
   "y va antes del boton de enviar, no despues");
const s=JSON.parse(store["gra2_sesion"]);
ok(Object.keys(s.respuestas).length === 62, `62 respuestas (hay ${Object.keys(s.respuestas).length})`);
ok(s.objetos_con_items.length === 7, `7 objetos con preguntas usados (hay ${s.objetos_con_items.length})`);
ok(s.orden_objetos.length > 7, `registra el orden de interaccion (${s.orden_objetos.length} pulsaciones)`);
ok(GU.veredictos.opciones.includes(s.veredicto), "veredicto de la lista: " + s.veredicto);
console.log("\n7. Despues de enviar se puede volver al menu");
{
  const leer = global.fetch; let enviado = null;
  global.fetch = async (r, o) => o?.method === "POST" ? (enviado = JSON.parse(o.body), { ok: true, status: 200 }) : leer(r);
  $(AVANZA).click();
  await new Promise(r => setTimeout(r, 60));
  ok(Object.keys(enviado?.respuestas || {}).length === 62, "se envian las 62 respuestas");
  ok(enviado?.ajustes?.audio === true, "y consta si se entro con sonido");
  const volver = $$("#contenido button").find(x => x.textContent === "Volver al menú principal");
  ok(volver, "la ultima pantalla ofrece volver al menu principal");
  volver.click();
  ok(document.body.dataset.fase === "inicio" && !document.body.classList.contains("en-escena"), "vuelve a la portada");
  ok(!$$(".menu .btn").some(x => x.textContent === "Continuar"), "sin partida a medias que continuar");
  $$(".menu .btn").find(x => x.textContent === "Jugar").click();
  document.getElementById("cons-acepto").click();
  const n = JSON.parse(store["gra2_sesion"] || "{}");
  ok($(".intro") && Object.keys(n.respuestas || {}).length === 0 && !n.veredicto, "y una partida nueva empieza de cero");
}
console.log(fallos.length?`\nFALLOS: ${fallos.length}`:"\nTodo correcto.");
process.exit(fallos.length?1:0);
