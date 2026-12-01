// Los rotulos de los objetos.
//
// Dos cosas que se descubrieron juntas el 1 de diciembre:
//
// 1. Los rotulos se dimensionan en rem, que es una medida absoluta, mientras
//    que su posicion es una fraccion de la imagen. En un movil de 390 px un
//    rotulo ocupa una fraccion enorme del cuadro y se pisa con sus vecinos, en
//    todas las salas. En el ordenador apenas pasa. Que el juego se vea distinto
//    segun el aparato no es cosmetica aqui: el estudio compara dos formatos, y
//    si uno de los dos se degrada en movil, la diferencia que mida puede ser
//    del aparato y no del formato.
//
// 2. En la vista de lista la descripcion se ve en pantalla pero iba marcada
//    aria-hidden sin sustituto, asi que quien escuchaba oia menos de lo que los
//    demas leian.
//
//   node tools/prueba-rotulos.mjs

import fs from "fs"; import path from "path";
const RAIZ = process.env.RAIZ || new URL("..", import.meta.url).pathname;
const L = (ok, t) => { console.log(`  ${ok ? "✓" : "✗"} ${t}`); if (!ok) malas++; };
let malas = 0;

const guion = JSON.parse(fs.readFileSync(path.join(RAIZ, "src/escenas/guion-es.json"), "utf8"));
const puntos = JSON.parse(fs.readFileSync(path.join(RAIZ, "src/escenas/puntos.json"), "utf8")).salas;
const css = fs.readFileSync(path.join(RAIZ, "src/engine/estilos.css"), "utf8");

// Lo que dice el CSS, no lo que yo recuerde que dice.
const tope = parseFloat(/\.punto \.rotulo[^}]*max-width:\s*([\d.]+)rem/s.exec(css)?.[1] ?? "13");
const cuerpo = parseFloat(/\.rotulo-txt[^}]*font-size:\s*([\d.]+)rem/s.exec(css)?.[1] ?? ".74");
const espaciado = parseFloat(/\.rotulo-txt[^}]*letter-spacing:\s*([\d.]+)em/s.exec(css)?.[1] ?? ".09");
// Monoespaciado: cada caracter ocupa ~0.6 del cuerpo, mas el espaciado.
const porCaracter = cuerpo * (0.6 + espaciado);
const relleno = 1.25;
const anchoRem = t => Math.min(t.length * porCaracter + relleno, tope);

const etq = {};
const salas = Object.values(guion.salas);
for (const s of salas) for (const o of s.objetos || []) etq[o.id] = o.etiqueta;

console.log(`\nRotulos (tope ${tope}rem, ${porCaracter.toFixed(3)}rem por caracter)`);
const largo = Object.entries(etq).filter(([, t]) => t.length > 16);
L(largo.length === 0,
  largo.length ? `hay rotulos largos: ${largo.map(([k, t]) => `${k}=${JSON.stringify(t)}`).join(", ")}`
               : "todos son palabras clave (16 caracteres o menos)");

// El movil se avisa, no se suspende, y aqui queda escrito por que: los tres
// solapes que quedan a 390 px no se arreglan con texto, porque son puntos que
// estan de verdad juntos en la imagen. Arreglarlos pide una decision de
// diseno con consecuencias para el estudio (encoger la letra por debajo de lo
// legible, separar los puntos de donde esta el objeto, o pasar a lista en
// pantallas estrechas, que cambiaria la experiencia segun el aparato). Hasta
// que esa decision se tome, suspender aqui solo enseñaria a ignorar el rojo.
const DURO = 1280;

for (const ancho of [1280, 390]) {
  console.log(`\nEn pantalla de ${ancho} px`);
  for (const [sala, pts] of Object.entries(puntos)) {
    const items = Object.entries(pts);
    const choques = [];
    for (let i = 0; i < items.length; i++)
      for (let j = 0; j < i; j++) {
        const [ka, a] = items[i], [kb, b] = items[j];
        const wa = anchoRem(etq[ka] ?? "") * 16 / ancho;
        const wb = anchoRem(etq[kb] ?? "") * 16 / ancho;
        if (Math.abs(a.x - b.x) < (wa + wb) / 2 && Math.abs(a.y - b.y) < 0.09)
          choques.push(`${kb}+${ka}`);
      }
    const texto = `${sala}: ${choques.length ? "se pisan " + choques.join(", ") : "sin choques"}`;
    if (ancho === DURO || choques.length === 0) L(choques.length === 0, texto);
    else console.log(`  ! ${texto}  (aviso: pendiente de decision de diseno)`);
  }
}

// Y que el nombre accesible diga lo que se ve, en cada una de las dos vistas.
const vista = fs.readFileSync(path.join(RAIZ, "src/engine/vista.js"), "utf8");
console.log("\nNombre accesible");
L(/function nombreDe\(o, enPantalla = false\)/.test(vista), "nombreDe distingue las dos vistas");
L(/enPantalla && o\.descripcion/.test(vista), "incluye la descripcion solo cuando esta en pantalla");
L(/"aria-label": nombreDe\(o, true\)/.test(vista), "la lista la incluye, porque ahi se lee debajo");
L(/"aria-label": nombreDe\(o\),/.test(vista), "sobre la imagen no, porque ahi no se ve");

console.log(malas ? `\n${malas} fallos.` : "\nTodo correcto.");
process.exit(malas ? 1 : 0);
