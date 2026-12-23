// La apertura por bloques.
//
// Pedido el 1 de diciembre: las seis lineas de apertura dejan de salir juntas
// en un cuadro y pasan a mostrarse una cada vez en la banda de abajo, con una
// flecha para avanzar.
//
// Lo que esta prueba defiende no es el efecto sino sus limites:
//
// - Un bloque cada vez, y avanza solo al pulsar. Nada de temporizador: quien
//   lee despacio no tiene que correr y quien ya lo ha leido no espera.
// - El texto entra entero. Un efecto de maquina de escribir impediria que un
//   lector de pantalla lo lea.
// - La flecha es decoracion y va aria-hidden: el nombre accesible del boton
//   sigue siendo la palabra, porque un boton que se llame "→" no dice nada.
// - Se puede llegar hasta la sala sin raton ni audio. Quien entre sin sonido
//   recorrera esto en silencio, y tiene que poder.
//
//   node tools/prueba-apertura.mjs

import { JSDOM } from "jsdom";
import fs from "fs"; import path from "path";
const RAIZ = process.env.RAIZ || new URL("..", import.meta.url).pathname;
const L = (ok, t) => { console.log(`  ${ok ? "✓" : "✗"} ${t}`); if (!ok) malas++; };
let malas = 0;
const esperar = ms => new Promise(r => setTimeout(r, ms));

const dom = new JSDOM(fs.readFileSync(path.join(RAIZ, "index.html"), "utf8"),
  { url: "http://local/", runScripts: "outside-only", pretendToBeVisual: true });
const { window } = dom;
global.window = window; global.document = window.document;
Object.defineProperty(global, "navigator", { value: window.navigator, configurable: true });
Object.defineProperty(global, "location", { value: window.location, configurable: true });
Object.defineProperty(global, "crypto", { value: { randomUUID: () => "t" }, configurable: true });
global.matchMedia = () => ({ matches: false, addEventListener() {} });
const store = {};
const almacen = { getItem: k => store[k] ?? null, setItem: (k, v) => store[k] = String(v), removeItem: k => delete store[k] };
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

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
await import(path.join(RAIZ, "src/engine/motor.js"));
await esperar(250);

const guion = JSON.parse(fs.readFileSync(path.join(RAIZ, "src/escenas/guion-es.json"), "utf8"));
// Los seis mensajes de la apertura y, a continuacion, lo que la IA dice al
// entrar en la primera sala: todo va igual, un mensaje cada vez.
const apertura = [...guion.secuencias.apertura.lineas, ...guion.salas.sala1.entrada];

// El aviso de sonido va antes del menu.
$$("#contenido .acciones .btn").find(b => b.textContent.startsWith("Entrar"))?.click();
await esperar(120);

// El menu tarda en montarse porque el guion se carga por fetch.
let jugar = null;
for (let i = 0; i < 40 && !jugar; i++) {
  jugar = $$(".menu .btn").find(b => b.textContent === "Jugar");
  if (!jugar) await esperar(50);
}
if (!jugar) { console.log("  ✗ no aparece el menú"); process.exit(1); }
jugar.click();
document.getElementById("cons-acepto").click();
for (let i = 0; i < 10 && $(".intro"); i++) $("#contenido .btn-primario")?.click();
// El despertar es un video y en jsdom no se reproduce: se salta con su boton.
document.querySelector(".btn-saltar")?.click();
await new Promise(r => setTimeout(r, 1700));
await esperar(120);

console.log(`\nLa apertura, ${apertura.length} bloques`);
const SALA = ".zona, .objetos button";
const textos = [];
let vueltas = 0;
while (!$(SALA) && vueltas < 20) {
  const caja = $(".banda-caja");
  if (!caja) break;
  const parrafos = [...caja.querySelectorAll("p")].filter(p => !p.classList.contains("banda-etq"));
  textos.push(parrafos.map(p => p.textContent).join(" "));
  L(parrafos.length === 1, `bloque ${textos.length}: un solo texto a la vista`);
  const b = $("#contenido .btn-primario");
  if (!b) break;
  // El nombre accesible es la palabra, no la flecha.
  L(/^(Siguiente|Continuar)$/.test(b.textContent.replace("→", "").trim()),
    `  y su botón se llama ${JSON.stringify(b.textContent.replace("→", "").trim())}`);
  const flecha = b.querySelector(".flecha");
  if (flecha) L(flecha.getAttribute("aria-hidden") === "true", "  la flecha va aria-hidden");
  b.click();
  await esperar(40);
  vueltas++;
}

console.log("\nEl recorrido completo");
L(textos.length === apertura.length, `pasa por los ${apertura.length} bloques (pasó por ${textos.length})`);
L(textos.every((t, i) => t === apertura[i].texto), "y en el orden del guion, cada uno entero");
L(!!$(SALA), "y termina en la sala");

// El texto entra de una vez: si alguien metiera un efecto de maquina de
// escribir, el primer bloque empezaria con menos texto del que acaba teniendo.
console.log("\nSin cartel encima del plano");
// La apertura es ya el juego, no una portada. Sin "en-escena", .principal
// pintaba su columna oscura de 46rem en medio de la nave y se veia un cuadro
// negro flotando con el titulo dentro.
const motorApe = fs.readFileSync(path.join(RAIZ, "src/engine/motor.js"), "utf8");
const ape = motorApe.slice(motorApe.indexOf("function pintarApertura"),
                           motorApe.indexOf("function pintarSala"));
L(/classList\.add\("en-escena"\)/.test(ape), "la apertura va a pantalla completa");
L(/class: "visualmente-oculto", texto: "Verificación de tripulante"/.test(ape),
  "y el título queda en el árbol sin verse, para no romper la estructura");

console.log("\nSin efecto de máquina de escribir");
L(textos[0] === apertura[0].texto, "el primer bloque aparece completo desde el principio");
const motor = fs.readFileSync(path.join(RAIZ, "src/engine/motor.js"), "utf8");
const bloque = motor.slice(motor.indexOf("function pintarApertura"), motor.indexOf("function pintarSala"));
L(!/setTimeout|setInterval/.test(bloque), "y no hay temporizador que avance solo");

console.log(malas ? `\n${malas} fallos.` : "\nTodo correcto.");
process.exit(malas ? 1 : 0);
