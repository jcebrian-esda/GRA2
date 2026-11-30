// Prueba del identificador de participante.
//
//   node tools/prueba-identificador.mjs
//
// Lo que garantiza: que no se pierde informacion. El identificador puede ser un
// codigo de Prolific, un correo o cualquier otra cosa, y venir por varios
// nombres de parametro. Nunca se descarta por no encajar en un patron.

import { JSDOM } from "jsdom";
import fs from "fs"; import path from "path";
const RAIZ = process.env.RAIZ || new URL("..", import.meta.url).pathname;
const fallos = []; const ok = (c, m) => c ? console.log("  ✓ " + m) : (fallos.push(m), console.log("  ✗ " + m));

const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://local/" });
global.window = dom.window; global.document = dom.window.document;

const { idParticipante, tipoDeId } = await import(path.join(RAIZ, "src/engine/datos.js"));
const config = JSON.parse(fs.readFileSync(path.join(RAIZ, "config.example.json"), "utf8"));

function conUrl(busqueda) {
  Object.defineProperty(global, "location", { value: { search: busqueda }, configurable: true });
  return idParticipante(config);
}

console.log("1. Reconoce de que tipo es, pero no rechaza ninguno");
ok(tipoDeId("abcdefghij0123456789ABCD") === "prolific", "un codigo de 24 caracteres es de Prolific");
ok(tipoDeId("jcebrian@esda.es") === "correo", "un correo es un correo");
ok(tipoDeId("4417") === "dni4", "cuatro digitos se marcan como los del DNI");
ok(tipoDeId("PILOTO-07") === "otro", "cualquier otra cosa es otro, no un error");
ok(tipoDeId("raro@sinpunto") === "correo-dudoso", "y lo que lleva arroba pero no cuadra se marca, no se tira");

console.log("\n2. Lo coge venga por el nombre de parametro que venga");
ok(conUrl("?PROLIFIC_PID=abcdefghij0123456789ABCD").valor === "abcdefghij0123456789ABCD", "PROLIFIC_PID");
ok(conUrl("?pid=PILOTO-07").valor === "PILOTO-07", "pid");
ok(conUrl("?email=jcebrian%40esda.es").valor === "jcebrian@esda.es", "email");
ok(conUrl("?participante=X9").valor === "X9", "participante");

console.log("\n3. No pierde nada");
const correo = conUrl("?email=jcebrian%40esda.es");
ok(correo.bruto === "jcebrian@esda.es", "guarda el valor tal cual llego");
ok(correo.tipo === "correo", "y ademas lo que cree que es");
ok(correo.fuente === "url", "y de donde salio");
ok(correo.parametro === "email", "y por que parametro: " + correo.parametro);
const feo = conUrl("?PROLIFIC_PID=%20%20ABC-123%20%20");
ok(feo.valor === "ABC-123", "recorta espacios pero no descarta: " + JSON.stringify(feo.valor));
ok(conUrl("").valor === null, "sin identificador en la URL, no se inventa ninguno");

console.log("\n4. El banco ya no exige formato de Prolific");
const banco = JSON.parse(fs.readFileSync(path.join(RAIZ, "data/items/es-v1.json"), "utf8"));
const campo = banco.bloques.flatMap(b => b.items).find(i => i.clave === "prolific_id");
ok(!!campo, "el campo existe en la ficha");
ok(!campo.patron, "y no lleva patron que rechace correos");
ok(!/^Identificador de Prolific$/.test(campo.enunciado), "ni se llama solo de Prolific: " + campo.enunciado);
// Decision de Jorge: el campo se llama "ID participante" y no sugiere formato.
// Quien llega sabe por su via de reclutamiento que tiene que poner, y de paso
// desaparece la sugerencia del DNI, que era el cuasi-identificador anotado en
// 07-endpoint.md.
ok(campo.enunciado === "ID participante", "se llama ID participante: " + campo.enunciado);
ok(!campo.ayuda, "y no sugiere formato");
ok(!/DNI/.test(JSON.stringify(campo)), "ya no se pide el DNI en ninguna parte del campo");
console.log(fallos.length ? `\nFALLOS: ${fallos.length}` : "\nTodo correcto.");
process.exit(fallos.length ? 1 : 0);
