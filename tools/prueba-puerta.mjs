// La puerta se abre antes de cruzarla.
//
// Lo que defiende esta prueba es que los fotogramas de apertura existen de
// verdad y que el motor los reproduce antes de avanzar. Las dos mitades
// importan: unos fotogramas que nadie reproduce no se notan, y un motor que
// reproduce rutas que no existen deja la pantalla en negro justo al cruzar.
//
// Tambien comprueba que el rotulo de la puerta dice que esta cerrada: si no lo
// dice, la apertura no se lee como consecuencia de haberla pulsado.
//
//   node tools/prueba-puerta.mjs

import fs from "fs"; import path from "path";
const RAIZ = process.env.RAIZ || new URL("..", import.meta.url).pathname;
const L = (ok, t) => { console.log(`  ${ok ? "✓" : "✗"} ${t}`); if (!ok) malas++; };
let malas = 0;

const guion = JSON.parse(fs.readFileSync(path.join(RAIZ, "src/escenas/guion-es.json"), "utf8"));
const puntos = JSON.parse(fs.readFileSync(path.join(RAIZ, "src/escenas/puntos.json"), "utf8")).salas;

// Las puertas del guion: las que hacen avanzar de modulo. El "Terminal de
// salida" del ultimo modulo tambien avanza, pero no es una puerta y no tiene
// por que abrirse.
const salas = Object.values(guion.salas);
const puertas = [];
for (const s of salas)
  for (const o of s.objetos || [])
    if (o.accion === "avanzar" && o.id.startsWith("puerta") && o.id !== "puerta4")
      puertas.push({ sala: s, o });

console.log(`\nPuertas que se abren: ${puertas.length}`);
L(puertas.length === 3, "son las tres de los modulos 1, 2 y 3");

for (const { sala, o } of puertas) {
  console.log(`\n${o.id}`);
  L(/cerrad/i.test(o.etiqueta), `el rotulo dice que esta cerrada: ${JSON.stringify(o.etiqueta)}`);

  // La clave de puntos.json es el nombre de escena, no el numero de sala.
  // El punto vive ahora dentro del puesto del jugador. Se mira el primero:
  // los fotogramas de apertura son los mismos desde donde se mire, porque la
  // camara no se mueve, se mueve la puerta.
  const clave = Object.keys(puntos).find(k => (puntos[k].puestos || [])[0]?.[o.id]);
  L(!!clave, "tiene punto en puntos.json");
  if (!clave) continue;

  const p = puntos[clave].puestos[0][o.id];
  L(Array.isArray(p.abre) && p.abre.length >= 3, `trae ${p.abre?.length ?? 0} fotogramas de apertura`);
  for (const r of p.abre || []) {
    const f = path.join(RAIZ, r);
    L(fs.existsSync(f), `existe ${r}`);
  }
  // El ultimo fotograma es la puerta abierta del todo: si no esta, el salto al
  // transito se hace con la puerta a medias.
  L((p.abre || []).some(r => /abre100\./.test(r)), "el ultimo es la apertura completa");
}

// --- El cruce de una sala a la siguiente, de una pieza ---
//
// La apertura por fotogramas sigue existiendo, pero solo para quien pide
// movimiento reducido. El camino normal es un unico clip: primer plano de la
// puerta, se abre, se cruza el pasillo y se llega a la sala siguiente.
console.log("\nEl cruce entre salas");
const conCruce = Object.keys(puntos).filter(k => puntos[k].cruce);
L(conCruce.length === 3, `tres salas con clip de cruce (hay ${conCruce.length})`);
for (const k of conCruce) {
  const f = path.join(RAIZ, puntos[k].cruce);
  L(fs.existsSync(f), `existe ${puntos[k].cruce}`);
}

// Y que el motor los use. Se lee el fuente en vez de montar el DOM entero:
// lo que puede romperse aqui es que alguien quite la llamada, no el pintado.
const motor = fs.readFileSync(path.join(RAIZ, "src/engine/motor.js"), "utf8");
console.log("\nEl motor");
L(/abrirPuertaY\s*\(\s*o\s*,\s*avanzarSala\s*\)/.test(motor),
  "sin clip, abre la puerta por fotogramas antes de avanzar");
L(/function cruzarAlSiguiente/.test(motor), "hay un camino propio para cruzar de una pieza");
const cruzar = motor.slice(motor.indexOf("function cruzarAlSiguiente"),
                           motor.indexOf("// La vuelta del objeto al modulo"));
L(/esc\.sinMovimiento\(\)/.test(cruzar),
  "y con movimiento reducido no se reproduce: se vuelve al camino de antes");
L(/recorridoEnVideo\(\s*cruce/.test(cruzar), "reproduce el clip del cruce");
L(/directo:\s*true/.test(cruzar), "y entra en la sala sin pantalla de transito de por medio");
// El boton "Entrar" era el cuarto corte del camino viejo. Que siga existiendo
// para el camino sin movimiento, pero que el cruce no pase por el.
L(!/texto:\s*"Entrar"/.test(cruzar), "sin boton Entrar en el cruce");
L(/esc\.secuencia\(\s*p\.abre/.test(motor), "reproduce p.abre con esc.secuencia");
L(/precargar\(\s*q\?\.abre\s*\)/.test(motor), "precarga los fotogramas de apertura");

// Dos cosas que rompieron el cruce sin que nada fallara a la vista, y que
// solo se vieron recorriendo el juego entero.
console.log("\nEl cruce no se corta ni se puede encadenar");
L(/let cruzando = false/.test(motor) && /if \(cruzando\) return/.test(motor),
  "un segundo clic en la salida durante el cruce no hace nada");
L(/cruzando = false/.test(motor.slice(motor.indexOf("recorridoEnVideo(cruce"))),
  "y se vuelve a admitir cuando el cruce termina");

const escena = fs.readFileSync(path.join(RAIZ, "src/engine/escena.js"), "utf8");
// La red de seguridad eran 4000 ms fijos, medidos cuando el clip mas largo
// duraba 1,4 s. El cruce dura casi ocho: la red saltaba a mitad de camino.
L(!/setTimeout\(acabar, 4000\)/.test(escena), "la red de seguridad ya no son 4 s fijos");
L(/loadedmetadata/.test(escena) && /v\.duration/.test(escena),
  "se ajusta a la duracion real del clip");
L(/export function secuencia/.test(escena), "escena.js exporta secuencia");
// La apertura no es un desplazamiento: barrer la luz de viaje aqui mentiria.
const cuerpo = escena.slice(escena.indexOf("export function secuencia"),
                            escena.indexOf("export function recorrido"));
L(!/luz\("viaje"/.test(cuerpo), "y no barre la luz de viaje al abrir");

console.log(malas ? `\n${malas} fallos.` : "\nTodo correcto.");
process.exit(malas ? 1 : 0);
