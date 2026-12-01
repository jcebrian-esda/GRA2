// Qué se locuta y qué no, y quién dice cada cosa.
//
// Dos reglas escritas que el código no cumplía, descubiertas el 1 de diciembre
// al ir a elegir la voz:
//
// 1. "La narración en voz alta es sólo para la IA de a bordo, no para los
//    enunciados ni las opciones de respuesta" (00-accesibilidad.md, 30 nov).
//    El generador recorría el banco de ítems y locutaba cada enunciado y cada
//    opción, o sea exactamente lo prohibido. Las "91 líneas" de la lista de
//    tareas eran esas; las de verdad son 42.
//
// 2. "En la pantalla del test, justo encima de los ítems. Nunca en boca de la
//    IA" (01-instrumentos.md, 1 dic). Estaba en la pantalla correcta pero
//    dentro del marco rotulado "IA de a bordo".
//
// El dato que decide es "origen": instrumento o no. Ya estaba en el guion y no
// lo miraba nadie.
//
//   node tools/prueba-voz.mjs

import fs from "fs"; import path from "path";
const RAIZ = process.env.RAIZ || new URL("..", import.meta.url).pathname;
const L = (ok, t) => { console.log(`  ${ok ? "✓" : "✗"} ${t}`); if (!ok) malas++; };
let malas = 0;

const guion = JSON.parse(fs.readFileSync(path.join(RAIZ, "src/escenas/guion-es.json"), "utf8"));
const gen = fs.readFileSync(path.join(RAIZ, "tools/generar_voz.py"), "utf8");
const motor = fs.readFileSync(path.join(RAIZ, "src/engine/motor.js"), "utf8");
const vista = fs.readFileSync(path.join(RAIZ, "src/engine/vista.js"), "utf8");

console.log("\nEl guion declara de quién es cada texto");
L(!!guion.origenes?.instrumento, "el vocabulario de orígenes recoge 'instrumento'");

const instrucciones = [];
for (const s of Object.values(guion.salas))
  for (const o of s.objetos || [])
    for (const k of ["instruccion", "instruccion_instrumento"])
      if (o[k]) instrucciones.push({ sala: s.numero, obj: o.id, campo: k, ...o[k] });

const delInstrumento = instrucciones.filter(x => x.origen === "instrumento");
L(delInstrumento.length === 5, `cinco instrucciones de instrumento (hay ${delInstrumento.length})`);
L(delInstrumento.every(x => x.campo === "instruccion_instrumento"),
  "y todas viven en el campo que les corresponde");
L(instrucciones.filter(x => x.campo === "instruccion").every(x => x.origen !== "instrumento"),
  "ninguna instrucción del juego se hace pasar por del instrumento");

console.log("\nSólo la IA tiene voz");
// Esto lo paró Jorge el 1 de diciembre: yo habia metido las descripciones de
// modulo en el generador, contradiciendo el argumento que el propio documento
// de accesibilidad ya daba. Quien no ve el plano las lee con su lector de
// pantalla, a su velocidad y pudiendo releer; una grabacion nuestra es peor.
L(!/descripcion-modulo/.test(gen), "las descripciones de módulo no se locutan");
// Corregido el 1 de diciembre al oirlo: un diario o una ficha son documentos
// que el jugador lee, no cosas que diga la IA.
L(/contenidos_opcionales\/"\)/.test(gen) || /startswith\("\/contenidos_opcionales/i.test(gen),
  "los contenidos opcionales tampoco: los lee el jugador");
L(/NO_LOCUTADAS/.test(gen), "lo que lleva voz y no se locuta está declarado, no se ignora");
L(!/VOZ_ACCESIBILIDAD/.test(gen), "una sola voz, no dos");
// Todos los niveles de modulacion y los dos perfiles acaban al mismo volumen:
// si no, elegir nivel seria elegir el mas alto, que es un sesgo del procesado.
L(Object.keys({}).length === 0 &&
  (gen.match(/NORMALIZA/g) || []).length >= 6,
  "todos los niveles acaban normalizados al mismo volumen");
L(/MODULACIONES\s*=\s*\{/.test(gen) && /MODULACION\s*=\s*"/.test(gen),
  "hay niveles de modulación para comparar y uno elegido");

console.log("\nEl generador");
L(/GUION\s*=/.test(gen) && !/BANCO\s*=/.test(gen), "lee el guion, no el banco de ítems");
L(/origen"\)\s*==\s*"instrumento"/.test(gen), "excluye por origen, no por nombre de campo");
// Las dos muletas que lo llevaron a locutar items: que mirara el banco, y que
// la lista de que locutar viviera aparte del guion.
L(!/lineas_del_banco/.test(gen), "ya no existe la función que recorría el banco");
L(/"voz" in nodo and "texto" in nodo/.test(gen), "el selector es el propio campo voz del guion");

console.log("\nQuién dice cada cosa en pantalla");
L(/esDelInstrumento/.test(motor), "el motor separa lo suyo de lo del instrumento");
L(/instruccionInstrumento/.test(motor) && /export function instruccionInstrumento/.test(vista),
  "y lo del instrumento se pinta fuera de la consola de la IA");
// Se ancla en esDelInstrumento, que es el reparto en si, y no en el "if" que
// lo envuelve: ese if cambia cada vez que cambia cuando se ensena la
// instruccion, y entonces el slice salia vacio y la prueba fallaba sin que
// nadie hubiera tocado quien dice que.
const bloque = motor.slice(motor.indexOf("const esDelInstrumento"), motor.indexOf("const form ="));
L(/dialogoIA\(suyas\)/.test(bloque), "a la consola de la IA sólo va lo suyo");
L(!/dialogoIA\(previas\)/.test(bloque), "ya no van juntas en el mismo marco");

console.log(malas ? `\n${malas} fallos.` : "\nTodo correcto.");
process.exit(malas ? 1 : 0);
