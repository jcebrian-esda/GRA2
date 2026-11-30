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
for (const sala of Object.values(puntos))
  for (const o of Object.values(sala))
    if (o && typeof o === "object" && o.cerca) rutas.add(o.cerca);
const salas = Object.values(guion.salas || {}).sort((a, b) => a.numero - b.numero);
for (const s of salas)
  if (s.fondo && s.fondo !== "video") rutas.add(s.fondo);

console.log(`${rutas.size} imagenes referenciadas`);
ok(rutas.size > 0, "el guion y los puntos referencian imagenes");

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
