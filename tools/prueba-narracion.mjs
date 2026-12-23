// La narración de la IA: cuándo suena y, sobre todo, cuándo no.
//
// Lo que defiende esta prueba son los límites, que es donde está el riesgo:
//
// - Nace apagada. No se puede detectar un lector de pantalla desde una página
//   y los intentos que existen son huellas digitales encubiertas, así que no
//   se detecta nada: quien la quiere, la enciende.
// - Detrás de una pantalla de ítems no suena nada. Donde se mide, no se decora.
// - Si el audio se ha quedado atrás respecto al texto, calla. Decir la versión
//   vieja haría que lo que se lee y lo que se oye dijeran cosas distintas.
// - Si falta el archivo o el manifiesto, el juego sigue. Un juego que se rompe
//   porque falta un mp3 sería peor que un juego mudo.
//
//   node tools/prueba-narracion.mjs

import { JSDOM } from "jsdom";
import fs from "fs"; import path from "path";
import crypto from "crypto";
const RAIZ = process.env.RAIZ || new URL("..", import.meta.url).pathname;
const L = (ok, t) => { console.log(`  ${ok ? "✓" : "✗"} ${t}`); if (!ok) malas++; };
let malas = 0;

const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://local/" });
global.window = dom.window; global.document = dom.window.document;
global.TextEncoder = TextEncoder;
Object.defineProperty(global, "crypto", { value: crypto.webcrypto, configurable: true });

const TEXTO = "Bienvenido a bordo. Su periodo de hibernación ha finalizado.";
const firma = t => crypto.createHash("sha256").update(t, "utf8").digest("hex").slice(0, 12);

const sonados = [];
global.Audio = class {
  constructor(src) { this.src = src; this.volume = 1; sonados.push(src); }
  play() { return Promise.resolve(); }
  pause() {}
  addEventListener() {}
};
global.fetch = async () => ({
  ok: true, status: 200,
  json: async () => ({
    ap01: { archivo: "data/audio/ia_fuerte/ap01.mp3", perfil: "ia_fuerte", firma: firma(TEXTO) },
    ap02: { archivo: "data/audio/ia_fuerte/ap02.mp3", perfil: "ia_fuerte", firma: "000000000000" }
  })
});

const voz = await import(path.join(RAIZ, "src/engine/voz.js"));
await voz.cargar();
await voz.firmar([TEXTO, "Otro texto cualquiera."]);

console.log("\nNace apagada");
L(voz.decir({ id: "ap01", texto: TEXTO }) === false, "sin encenderla no suena nada");
L(sonados.length === 0, "y no se ha creado ningún audio");

console.log("\nEncendida");
voz.ajustar({ audio: true, volumen: 0.5 });
L(voz.decir({ id: "ap01", texto: TEXTO }) === true, "suena la línea que está en el manifiesto");
L(sonados.at(-1) === "data/audio/ia_fuerte/ap01.mp3", "y es su archivo: " + sonados.at(-1));

console.log("\nLo que no suena");
const antes = sonados.length;
L(voz.decir({ id: "no-existe", texto: "x" }) === false, "una línea sin archivo no suena");
// La firma la escribe el generador con el texto que grabó. Si el texto cambia
// y nadie regenera, lo que se lee y lo que se oye dirían cosas distintas.
L(voz.decir({ id: "ap02", texto: "Otro texto cualquiera." }) === false,
  "una línea cuyo audio se quedó atrás tampoco");
L(sonados.length === antes, "y en ninguno de los dos casos se crea un audio");

console.log("\nApagarla calla lo que suene");
voz.decir({ id: "ap01", texto: TEXTO });
voz.ajustar({ audio: false });
L(voz.decir({ id: "ap01", texto: TEXTO }) === false, "apagada, vuelve a no sonar");

console.log("\nSin manifiesto, el juego sigue");
global.fetch = async () => { throw new Error("sin red"); };
const voz2 = await import(path.join(RAIZ, "src/engine/voz.js") + "?otra");
await voz2.cargar();
voz2.ajustar({ audio: true });
L(voz2.decir({ id: "ap01", texto: TEXTO }) === false, "no suena");
L(true, "y no ha lanzado excepción al cargar");

console.log("\nLa elección se toma en la puerta");
const inicio = fs.readFileSync(path.join(RAIZ, "src/engine/inicio.js"), "utf8");
const html = fs.readFileSync(path.join(RAIZ, "index.html"), "utf8");
const motorTxt = fs.readFileSync(path.join(RAIZ, "src/engine/motor.js"), "utf8");
// Nacia apagada, y casi nadie abre el panel de accesibilidad, asi que la
// narracion no existia para casi nadie. Ahora sigue a lo elegido en la
// pantalla de sonido. Eso solo es legitimo si ahi se dice que el sonido
// incluye la voz, y se dice ANTES de que suene nada.
L(/una voz lee en alto/.test(inicio), "el aviso dice que con sonido hay una voz");
L(/lector de pantalla/.test(inicio), "y avisa a quien use lector de pantalla");
L(/Entrar sin sonido/.test(inicio), "con el botón de entrar sin sonido al lado");
L(/audio: conSonido/.test(motorTxt), "la narración sigue a esa elección");
L(/Se enciende o se apaga con la elección de sonido/.test(html),
  "y el panel de accesibilidad lo explica");
// Y que al retomar una partida el panel enseñe lo elegido, no lo de fabrica.
L(/aj-audio"\)\.checked = !!g\.audio/.test(motorTxt),
  "al retomar, el panel refleja lo que se eligió");

console.log("\nEl motor");
const motor = fs.readFileSync(path.join(RAIZ, "src/engine/motor.js"), "utf8");
const items = motor.slice(motor.indexOf("function pintarPantallaItems"),
                          motor.indexOf("function abrirContenido"));
L(/voz\.callar\(\)/.test(items), "calla al entrar en una pantalla de ítems");
L(/aj-volumen/.test(motor) && /voz\.ajustar\(\{ audio: a, volumen: vol \}\)/.test(motor),
  "lee el control de volumen, que antes no leía nadie");
L(/voz\.decir\(lineas\[i\]\)/.test(motor), "dice el bloque de apertura que está a la vista");
L(/s\.transito/.test(motor) && /voz\.decir\(mensajes\[iMensaje\]\)/.test(motor), "y lo que dice al llegar a cada sala, con la línea de cruzar la puerta");
// Un diario no lo dice la IA: lo lee el jugador.
const abrir = motor.slice(motor.indexOf("function abrirContenido"),
                          motor.indexOf("function abrirContenido") + 1400);
L(/voz\.callar\(\)/.test(abrir) && !/voz\.decir\(cont\)/.test(abrir),
  "y calla al abrir un contenido opcional, que no lo dice ella");

console.log(malas ? `\n${malas} fallos.` : "\nTodo correcto.");
process.exit(malas ? 1 : 0);
