// Toda imagen referenciada tiene que existir en el disco.
//
// Esta prueba nace de pasar los renders a WebP: Unity escribe PNG y el juego
// pide WebP, asi que hay dos sitios donde la extension puede descuadrarse (el
// exportador y el guion, que es a mano). Un descuadre no da error en consola:
// da una sala en negro, y eso se ve tarde o no se ve.
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const fallos = [];
const ok = (c, m) => { console.log((c ? "  ✓ " : "  ✗ ") + m); if (!c) fallos.push(m); };

const puntos = JSON.parse(readFileSync(join(raiz, "src/escenas/puntos.json"), "utf8"));
const guion  = JSON.parse(readFileSync(join(raiz, "src/escenas/guion-es.json"), "utf8"));

const rutas = new Set();
let conPasos = 0;
// puntos.json es { nota, salas: { "01_...": { objeto: {...} } } }. Recorrer
// Object.values(puntos) directamente daba la nota y el bloque de salas, nunca
// un objeto, asi que esta prueba comprobaba cuatro imagenes de setenta y salia
// en verde. La delato el contador de fotogramas, que dio cero teniendo 38.
for (const sala of Object.values(puntos.salas || {}))
  for (const o of Object.values(sala)) {
    if (!o || typeof o !== "object") continue;
    if (o.cerca) rutas.add(o.cerca);
    // Los fotogramas del recorrido: si falta uno, el viaje da un tiron en
    // mitad y no hay error que lo delate.
    for (const q of o.pasos || []) { rutas.add(q); conPasos++; }
  }
const salas = Object.values(guion.salas || {}).sort((a, b) => a.numero - b.numero);
for (const s of salas)
  if (s.fondo && s.fondo !== "video") rutas.add(s.fondo);

console.log(`${rutas.size} imagenes referenciadas`);
ok(rutas.size > 0, "el guion y los puntos referencian imagenes");
ok(conPasos > 0, `hay fotogramas de recorrido (${conPasos})`);

for (const r of [...rutas].sort())
  ok(existsSync(join(raiz, r)), r);

// Los transitos se derivan de la ruta del fondo sustituyendo la extension:
// si el fondo deja de ser .webp, esa derivacion deja de encontrar el archivo.
salas.forEach((s, i) => {
  if (i === salas.length - 1) return;        // el ultimo no sale a ninguna parte
  if (!s.fondo || s.fondo === "video") return;
  const t = s.fondo.replace(/\.webp$/, "__transito.webp");
  ok(t !== s.fondo, `el transito de ${s.nombre} se deriva bien de su fondo`);
  ok(existsSync(join(raiz, t)), t);
});

// Y que no quede ninguna ruta apuntando a PNG, que es el error que esta
// prueba existe para cazar.
for (const r of rutas)
  ok(!r.endsWith(".png"), `${r} no apunta a PNG`);

console.log(fallos.length ? `\nFALLOS: ${fallos.length}` : "\nTodo correcto.");
process.exit(fallos.length ? 1 : 0);
