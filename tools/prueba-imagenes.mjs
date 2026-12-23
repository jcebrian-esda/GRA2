// Todo archivo que se nombra en los datos tiene que existir en el disco.
//
// Un descuadre no da error en consola: da una sala en negro, y eso se ve tarde o
// no se ve. Se buscan las rutas en el texto entero de cada archivo de datos, sin
// depender de su estructura: la version anterior la recorria a mano y durante un
// tiempo comprobo cuatro imagenes de setenta y salio en verde.
//
//   node tools/prueba-imagenes.mjs
import { readFileSync, existsSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const fallos = []; const ok = (c, m) => { console.log((c ? "  ✓ " : "  ✗ ") + m); if (!c) fallos.push(m); };
const rutas = new Set();
for (const f of ["src/escenas/planos.json", "src/escenas/puzles.json", "src/engine/escena.js", "index.html"])
  for (const m of readFileSync(join(raiz, f), "utf8").matchAll(/assets\/[\w./-]+\.(?:webp|mp4|jpg|png|mp3)/g)) rutas.add(m[0]);
ok(rutas.size > 30, `${rutas.size} archivos nombrados`);
let peso = 0;
for (const r of [...rutas].sort()) {
  const hay = existsSync(join(raiz, r)), n = hay ? statSync(join(raiz, r)).size : 0;
  peso += n; ok(n > 1000, `${r} (${Math.round(n / 1024)} KB)`);
}
console.log(`\nEn total, ${(peso / 1048576).toFixed(1)} MB.`);
console.log(fallos.length ? `\nFALLOS: ${fallos.length}` : "\nTodo correcto.");
process.exit(fallos.length ? 1 : 0);
