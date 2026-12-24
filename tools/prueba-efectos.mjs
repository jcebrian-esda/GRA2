// Los efectos de sonido: pisadas, aviso de consola y compuerta.
//
// Lo que esta prueba defiende no es que suenen, sino las tres reglas de
// 00-accesibilidad.md, que es donde esta el riesgo para el estudio:
//
// - Detras de una pantalla de items NO suena nada. Un ruido mientras alguien
//   decide cuanto se parece a una frase es una variable que el estudio no
//   controla, y afectaria solo a la condicion gamificada.
// - Ningun sonido es el unico canal: todos acompañan algo que ya se ve.
// - Siguen el interruptor de sonido que se elige en la puerta, el mismo que
//   la musica. No hay un segundo interruptor para lo mismo.
//
// Y una de calidad: las pisadas alternan dos muestras. Con una sola repetida
// suena a metralleta, que es lo que delata que es un archivo.
//
//   node tools/prueba-efectos.mjs

import { JSDOM } from "jsdom";
import fs from "fs"; import path from "path";
const RAIZ = process.env.RAIZ || new URL("..", import.meta.url).pathname;
const L = (ok, t) => { console.log(`  ${ok ? "✓" : "✗"} ${t}`); if (!ok) malas++; };
let malas = 0;
const esperar = ms => new Promise(r => setTimeout(r, ms));

const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://local/" });
global.window = dom.window; global.document = dom.window.document;
const store = {};
const almacen = { getItem: k => store[k] ?? null, setItem: (k, v) => store[k] = String(v), removeItem: k => delete store[k] };
global.localStorage = almacen;
Object.defineProperty(dom.window, "localStorage", { value: almacen, configurable: true });
global.matchMedia = () => ({ matches: false, addEventListener() {} });
dom.window.matchMedia = global.matchMedia;

const sonados = [];
dom.window.HTMLMediaElement.prototype.play = function () { sonados.push(this.src); return Promise.resolve(); };
dom.window.HTMLMediaElement.prototype.load = function () {};

const sfx = await import(path.join(RAIZ, "src/engine/sonido.js"));

console.log("\nLos archivos");
const dir = path.join(RAIZ, "assets/audio/efectos");
for (const n of ["objeto", "puerta"]) {
  const f = path.join(dir, n + ".mp3");
  L(fs.existsSync(f) && fs.statSync(f).size > 1000,
    `${n}.mp3 ${fs.existsSync(f) ? Math.round(fs.statSync(f).size / 1024) + " KB" : "NO ESTÁ"}`);
}

console.log("\nCon el sonido puesto");
sfx.ajustar({ volumen: 0.8 });
L(sfx.efecto("objeto") === true, "suena el aviso de consola");
L(sonados.at(-1)?.includes("objeto.mp3"), "y es su archivo");

console.log("\nDetrás de una pantalla de ítems, nada");
sfx.silencio(true);
const antes = sonados.length;
L(sfx.efecto("objeto") === false, "el aviso no suena");
L(sfx.efecto("obj-taza") === false, "ni el de un objeto: donde se mide, no se decora");
L(sonados.length === antes, "y no se crea ningún audio");
sfx.silencio(false);

console.log("\nSin sonido, nada tampoco");
localStorage.setItem("gra2.sonido", "no");
const antes2 = sonados.length;
L(sfx.efecto("puerta") === false, "la compuerta calla");
L(sonados.length === antes2, "y no se crea ningún audio");
localStorage.setItem("gra2.sonido", "si");

// Las pisadas se quitaron el 1 de diciembre: un paso grabado se repite
// identico y el oido lo caza a la tercera, con lo que delataba el recorrido en
// vez de hacerlo creible. Se comprueba que no han vuelto por la puerta de
// atras, porque "lo quitamos" es facil de deshacer sin querer.
console.log("\nLas pisadas, fuera");
L(!fs.existsSync(path.join(dir, "paso1.mp3")) && !fs.existsSync(path.join(dir, "paso2.mp3")),
  "no quedan archivos de pisada");
L(typeof sfx.pisadas !== "function", "ni función que las dispare");

console.log("\nTambién suenan los objetos que sólo se leen");
// Estaba solo en la rama de los objetos que presentan su historia antes de
// preguntar, asi que los ocho que solo se leen (diarios, ventana, muestras,
// pertenencias, capsulas, mesa) se abrian en silencio: se pulsaba una cosa y
// no respondia nada.
const motorTxt = fs.readFileSync(path.join(RAIZ, "src/engine/motor.js"), "utf8");
const abrir = motorTxt.slice(motorTxt.indexOf("function abrirContenido"),
                             motorTxt.indexOf("function abrirContenido") + 1600);
L(/sfx\.efecto\("obj-" \+ o\.id/.test(abrir),
  "abrirContenido también dispara el sonido del objeto");
const guionTxt = JSON.parse(fs.readFileSync(path.join(RAIZ, "src/escenas/guion-es.json"), "utf8"));
const manif = JSON.parse(fs.readFileSync(path.join(dir, "manifiesto.json"), "utf8"));
const soloLeer = [];
for (const s2 of Object.values(guionTxt.salas))
  for (const o of s2.objetos || []) if (o.accion === "leer") soloLeer.push(o.id);
const sinSon = soloLeer.filter(id => !manif.includes("obj-" + id));
L(sinSon.length === 0,
  sinSon.length ? `sin sonido: ${sinSon.join(", ")}` : `los ${soloLeer.length} de leer tienen el suyo`);

console.log("\nEl motor");
const motor = fs.readFileSync(path.join(RAIZ, "src/engine/motor.js"), "utf8");
L(/sfx\.silencio\(true\)/.test(motor), "manda callar al entrar en los ítems");
L(/sfx\.silencio\(false\)/.test(motor), "y lo levanta al volver al módulo");
L(!/sfx\.pisadas\(/.test(motor), "el motor ya no dispara pisadas");
// El 24 de diciembre vuelven, solo en los trayectos y dentro de cada video: una
// por paso y todas distintas. Los demas clips siguen mudos.
{
  const planos = JSON.parse(fs.readFileSync(path.join(RAIZ, "src/escenas/planos.json"), "utf8"));
  const conSonido = f => fs.readFileSync(path.join(RAIZ, f)).includes("mp4a");
  const cruces = Object.values(planos.salas).map(s => s.cruce).filter(Boolean);
  L(cruces.length === 3 && cruces.every(f => conSonido(f) && conSonido(f.replace("salas/", "salas/ligero/"))), "los tres trayectos llevan puertas y pisadas, tambien en ligero");
  L(Object.values(planos.salas).flatMap(s => Object.values(s.objetos)).every(o => !o.ida || (!conSonido(o.ida) && !conSonido(o.vuelta))), "los acercamientos a un objeto, no");
  // La puerta va dentro del video: si ademas la disparase el motor, sonaria dos veces.
  L(!/enTiempo/.test(motor.slice(motor.indexOf("function cruzarAlSiguiente"), motor.indexOf("function abrirItems"))), "la puerta del trayecto no suena dos veces");
  // CC BY 4.0: sin el credito, las grabaciones no se pueden usar.
  L(/Oculus Audio Pack 01[^}]*CC BY 4\.0/s.test(fs.readFileSync(path.join(RAIZ, "src/engine/inicio.js"), "utf8")), "y las grabaciones estan citadas en los creditos");
  L(/recorridoEnVideo\(p\.cruce, seguir,[^;]*sonido: !!S\.ajustes\?\.audio/s.test(motor), "y siguen el interruptor de sonido");
}
L(/sfx\.efecto\("puerta"\)/.test(motor), "la compuerta al abrir la puerta");
L(/sfx\.efecto\("obj-" \+ o\.id/.test(motor), "y el sonido propio de cada objeto");
L(/sfx\.ajustar\(\{ volumen/.test(motor), "y sigue el control de volumen");
// El clip es mudo a proposito: si el sonido fuera dentro del video, apagarlo
// obligaria a recodificar 38 archivos.
const video = fs.readFileSync(path.join(RAIZ, "src/engine/escena.js"), "utf8");
L(/v\.muted = true/.test(video), "el clip del recorrido va mudo: el sonido es aparte");

console.log(malas ? `\n${malas} fallos.` : "\nTodo correcto.");
process.exit(malas ? 1 : 0);
