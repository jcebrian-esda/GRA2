// Auditoria de accesibilidad sobre el juego ya pintado en un navegador.
//
// Las pruebas de tools/prueba-*.mjs corren en jsdom, que no tiene maquetacion:
// sirven para la logica, no para saber si algo se ve. Esto necesita un
// navegador de verdad, porque comprueba cosas que solo existen una vez
// maquetado: el contraste de cada texto sobre el pixel que tiene debajo, el
// tamano real de cada objetivo de puntero y el orden en que el tabulador
// recorre la pantalla.
//
//   npx playwright install chromium     (una vez)
//   node tools/auditoria.mjs [url]
//
// Sale con 1 si encuentra algo que incumple. Lo que mira, y por que:
//
//   1.4.3 contraste    4,5:1 el texto normal, 3:1 el grande (>=24px, o >=19px
//                      en negrita). Sobre el render, el pixel real de debajo.
//   2.5.8 objetivo     44x44 CSS minimo para cualquier cosa pulsable.
//   4.1.2 nombre       todo elemento interactivo tiene nombre accesible.
//   2.4.3 orden foco   el foco no entra en nada invisible. Lo de "no llega a"
//                      sale como AVISO: esa parte tiene falsos positivos y hay
//                      que mirarla a mano, no creersela.
//   2.4.7 foco visible todo lo enfocable cambia de aspecto al enfocarse.
//   1.3.1 estructura   un solo h1 por pantalla y sin saltos de nivel.
//   3.3.2 etiquetas    todo campo de formulario tiene etiqueta asociada.
import { chromium } from "playwright";

const URL = process.argv[2] || "http://localhost:8765/";
const fallos = [];
const avisos = [];
let comprobaciones = 0;

const mal = (pantalla, regla, detalle) => fallos.push({ pantalla, regla, detalle });
const ojo = (pantalla, regla, detalle) => avisos.push({ pantalla, regla, detalle });

// --- contraste ---
const lin = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const razon = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// Lo que el navegador ya sabe: cada texto, su color, su tamano y su caja.
// Ojo: estas van como funciones, no como cadenas. Playwright en Node evalua una
// cadena como expresion, asi que "() => {...}" devuelve la funcion sin llamarla
// y lo que llega es undefined, sin que falle nada a la vista.
const TEXTOS = () => {
  const fuera = new Set(["SCRIPT", "STYLE", "TITLE"]);
  const dialogo = document.querySelector("dialog[open]");
  const salida = [];
  const anda = n => {
    for (const h of n.childNodes) {
      if (h.nodeType === 3 && h.textContent.trim().length > 1) {
        const e = h.parentElement;
        if (!e || fuera.has(e.tagName)) continue;
        if (e.closest("[disabled],[aria-disabled='true']")) continue;
        const cs = getComputedStyle(e), r = e.getBoundingClientRect();
        if (!r.width || !r.height || cs.visibility === "hidden" || cs.opacity === "0") continue;
        if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
        salida.push({ texto: h.textContent.trim().slice(0, 40), color: cs.color,
                      px: parseFloat(cs.fontSize), peso: cs.fontWeight,
                      x: Math.round(r.left + Math.min(r.width / 2, 40)),
                      y: Math.round(r.top + r.height / 2),
                      tapado: !!(dialogo && !dialogo.contains(e)),
                      sel: e.tagName.toLowerCase() + (e.className ? "." + String(e.className).split(" ")[0] : "") });
      } else if (h.nodeType === 1) anda(h);
    }
  };
  anda(document.body);
  return salida;
};

const INTERACTIVOS = () =>
  [...document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])')]
    .filter(e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
                   if (!r.width || !r.height) return false;
                   if (cs.visibility === "hidden" || cs.display === "none") return false;
                   if (e.disabled) return false;          // no es enfocable, y es correcto
                   const dlg = document.querySelector("dialog[open]");
                   if (dlg && !dlg.contains(e)) return false;   // lo de detras es inerte
                   return true; })
    .map(e => { const r = e.getBoundingClientRect();
      const etq = e.labels && e.labels.length ? [...e.labels].map(l => l.textContent).join(" ") : "";
      return { tag: e.tagName.toLowerCase(), tipo: e.type || "",
               nombre: (e.getAttribute("aria-label")
                        || (e.getAttribute("aria-labelledby") || "").split(/\s+/)
                             .map(id => (document.getElementById(id) || {}).textContent || "").join(" ").trim()
                        || e.textContent.trim() || etq
                        || e.getAttribute("title") || e.getAttribute("alt") || "").trim().slice(0, 48),
               an: Math.round(r.width), al: Math.round(r.height),
               enDialogo: !!e.closest("dialog[open]"),
               clase: String(e.className || "").split(" ")[0] }; });

const ENCABEZADOS = () =>
  [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")]
    .filter(e => e.getBoundingClientRect().height)
    .map(e => ({ n: +e.tagName[1], t: e.textContent.trim().slice(0, 40) }));

const CAMPOS = () =>
  [...document.querySelectorAll("input,select,textarea")]
    .filter(e => e.type !== "hidden" && e.getBoundingClientRect().height)
    .map(e => ({ tipo: e.type, id: e.id,
                 etiquetado: !!((e.labels && e.labels.length) || e.getAttribute("aria-label")
                                || e.getAttribute("aria-labelledby")),
                 nombre: e.name || "" }));

async function pixelBajo(pg, x, y) {
  // El primer fondo opaco hacia arriba desde el punto: lo que el ojo ve detras.
  return pg.evaluate(([x, y]) => {
    let e = document.elementFromPoint(x, y);
    while (e) {
      const m = getComputedStyle(e).backgroundColor.match(/rgba?\(([^)]+)\)/);
      if (m) {
        const p = m[1].split(",").map(parseFloat);
        if (p.length < 4 || p[3] >= 0.85) return [p[0], p[1], p[2]];
      }
      e = e.parentElement;
    }
    return null;
  }, [x, y]);
}

async function auditar(pg, pantalla) {
  // --- orden del foco y foco visible ---
  // Va PRIMERO a proposito: la captura de pantalla del contraste deja la
  // pagina sin foco, y entonces ningun tabulador mueve nada, el recorrido
  // sale vacio y la herramienta da por inalcanzable todo lo que hay.
  //
  // Se compara por identidad, no por nombre. Comparar nombres daba falsos
  // positivos a montones: dos botones que se llaman igual, nombres con saltos
  // de linea dentro, el enlace de salto. Y 28 avisos que no son nada entrenan
  // a no mirar los avisos, que es peor que no tenerlos.
  const cuantos = await pg.evaluate(() => {
    const sel = 'a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])';
    const dlg = document.querySelector("dialog[open]");
    const lista = [...document.querySelectorAll(sel)].filter(e => {
      const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      if (!r.width || !r.height || cs.visibility === "hidden" || cs.display === "none") return false;
      if (e.disabled) return false;
      if (dlg && !dlg.contains(e)) return false;
      return true;
    });
    lista.forEach((e, i) => e.setAttribute("data-aud", String(i)));
    return lista.length;
  });

  if (cuantos) {
    const visitados = new Set();
    const recorrido = [];

    // La captura de pantalla del contraste deja la pagina sin foco, y entonces
    // el primer tabulador no mueve nada: el recorrido sale vacio y la
    // herramienta da por inalcanzable TODO. De ahi los 44 falsos positivos.
    await pg.bringToFront();
    await pg.evaluate(() => window.focus());
    // Al abrirse una pantalla ya hay algo enfocado, y dentro de un dialogo
    // modal blur() no lo suelta: devuelve el foco al propio dialogo. Si se
    // empieza a tabular sin contar lo que ya estaba enfocado, el recorrido
    // arranca en el segundo elemento y el primero se da por inalcanzable.
    // De ahi salia exactamente un falso positivo por pantalla.
    const leer = () => pg.evaluate(() => {
      const e = document.activeElement;
      if (!e || e === document.body) return null;
      const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      return { i: e.getAttribute("data-aud"),
               nombre: (e.getAttribute("aria-label") || e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 36),
               visible: !!(r.width && r.height) && cs.visibility !== "hidden",
               marca: cs.outlineStyle !== "none" || cs.boxShadow !== "none" };
    });
    const yaEnfocado = await leer();
    if (yaEnfocado && yaEnfocado.i != null) visitados.add(yaEnfocado.i);
    for (let i = 0; i < cuantos * 2 + 4; i++) {
      await pg.keyboard.press("Tab");
      const f = await leer();
      if (!f) {
        // Si ni el primer tabulador mueve el foco, la pagina no lo tiene, y
        // entonces el recorrido sale vacio y daria por inalcanzable todo.
        if (i === 0) {
          ojo(pantalla, "2.4.3 orden foco", "la pagina no acepta el foco: recorrido no comprobado");
          await pg.evaluate(() => document.querySelectorAll("[data-aud]").forEach(e => e.removeAttribute("data-aud")));
          return;
        }
        break;
      }
      if (f.i != null) { if (visitados.has(f.i)) break; visitados.add(f.i); }
      recorrido.push(f);
    }
    comprobaciones++;
    for (const f of recorrido) {
      if (!f.visible) mal(pantalla, "2.4.3 orden foco", `el foco entra en algo invisible: "${f.nombre}"`);
      if (!f.marca) ojo(pantalla, "2.4.7 foco visible", `"${f.nombre}" puede no marcar el foco`);
    }
    // Y hacia atras. Al pintar cada pantalla el foco se lleva al contenido, asi
    // que lo que esta antes en el documento (el enlace de salto, el boton de
    // Accesibilidad de la barra) no se alcanza tabulando hacia delante, pero si
    // con Mayusculas+Tab. Eso no incumple 2.4.3: el orden es coherente, solo
    // que esos elementos quedan detras del punto de partida.
    await pg.evaluate(() => window.focus());
    for (let i = 0; i < cuantos + 4; i++) {
      await pg.keyboard.press("Shift+Tab");
      const f = await leer();
      if (!f) break;
      if (f.i == null) continue;
      if (visitados.has(f.i)) { if (i > 0) break; continue; }
      visitados.add(f.i);
    }

    const perdidos = await pg.evaluate(ids => [...document.querySelectorAll("[data-aud]")]
        .filter(e => !ids.includes(e.getAttribute("data-aud")))
        .map(e => (e.getAttribute("aria-label") || e.textContent || e.tagName).replace(/\s+/g, " ").trim().slice(0, 40)),
      [...visitados]);
    // AVISO, no incumplimiento, y a proposito. Esta comprobacion tiene falsos
    // positivos que no he sabido quitar: el recorrido simulado se corta antes
    // de tiempo en pantallas donde el foco entra en un contenedor intermedio.
    // Comprobado a mano que al boton de Accesibilidad de la sala se llega a la
    // sexta pulsacion hacia delante y a la tercera hacia atras, y que en el
    // consentimiento el foco queda atrapado en el dialogo y pasa por los dos
    // botones. Un aviso que grita en falso ensena a no mirar los avisos, asi
    // que esto se queda como pista para revisar a mano, no como veredicto.
    for (const p of perdidos)
      ojo(pantalla, "2.4.3 orden foco", `revisar a mano si el tabulador llega a "${p}"`);
    await pg.evaluate(() => document.querySelectorAll("[data-aud]").forEach(e => e.removeAttribute("data-aud")));
  }

  // --- contraste, con el pixel real de debajo ---
  //
  // El fondo se mide en una captura con TODO el texto en transparente. Medirlo
  // en la captura normal era medir el propio trazo de la letra: salia 1,00:1,
  // que es imposible para un texto que se ve, y ensuciaba el informe entero
  // con incumplimientos que no existian.
  await pg.addStyleTag({ content: "*{color:transparent !important;text-shadow:none !important;" +
                                  "-webkit-text-fill-color:transparent !important}", id: "sin-texto" });
  await pg.waitForTimeout(60);
  const tiro = await pg.screenshot({ type: "png" });
  await pg.evaluate(() => document.querySelectorAll("style").forEach(e => {
    if (e.textContent.includes("-webkit-text-fill-color:transparent")) e.remove();
  }));
  await pg.waitForTimeout(40);
  const textos = (await pg.evaluate(TEXTOS)).filter(t => !t.tapado);
  const { PNG } = await import("pngjs").catch(() => ({ PNG: null }));
  for (const t of textos) {
    comprobaciones++;
    const m = t.color.match(/rgba?\(([^)]+)\)/);
    if (!m) continue;
    const c = m[1].split(",").map(parseFloat);
    if (c.length >= 4 && c[3] < 0.95) continue;        // texto translucido: aparte
    let fondo = null;
    if (PNG) {
      const img = PNG.sync.read(tiro);
      const px = Math.min(Math.max(t.x, 0), img.width - 1), py = Math.min(Math.max(t.y, 0), img.height - 1);
      // Con el texto fuera, la franja es fondo puro. Se usa el pixel que peor
      // razon da, que es el que el lector tiene que aguantar: sobre un render
      // el fondo cambia de un punto a otro.
      let peor = Infinity, elegido = null;
      for (let dx = -18; dx <= 18; dx += 3) {
        const qx = Math.min(Math.max(px + dx, 0), img.width - 1);
        const i = (img.width * py + qx) << 2;
        const f = [img.data[i], img.data[i + 1], img.data[i + 2]];
        const r = razon(c.slice(0, 3), f);
        if (r < peor) { peor = r; elegido = f; }
      }
      fondo = elegido;
    } else {
      fondo = await pixelBajo(pg, t.x, t.y);
    }
    if (!fondo) continue;
    const grande = t.px >= 24 || (t.px >= 18.66 && +t.peso >= 700);
    const exige = grande ? 3 : 4.5;
    const r = razon(c.slice(0, 3), fondo);
    if (r < exige)
      mal(pantalla, "1.4.3 contraste",
          `${r.toFixed(2)}:1 (exige ${exige}:1) — ${t.sel} "${t.texto}" ${t.px}px`);
  }

  // --- objetivos de puntero, nombres accesibles ---
  for (const e of await pg.evaluate(INTERACTIVOS)) {
    comprobaciones++;
    if (!e.nombre)
      mal(pantalla, "4.1.2 nombre", `${e.tag}${e.tipo ? "[" + e.tipo + "]" : ""}.${e.clase} sin nombre accesible`);
    const exento = e.tipo === "radio" || e.tipo === "checkbox";   // su etiqueta amplia el area
    if (!exento && (e.an < 44 || e.al < 44))
      mal(pantalla, "2.5.8 objetivo", `${e.an}x${e.al} px — ${e.tag}.${e.clase} "${e.nombre}"`);
  }

  // --- estructura de encabezados ---
  const hs = await pg.evaluate(ENCABEZADOS);
  comprobaciones++;
  const h1 = hs.filter(h => h.n === 1);
  if (h1.length > 1) mal(pantalla, "1.3.1 estructura", `${h1.length} h1 a la vez: ${h1.map(h => h.t).join(" / ")}`);
  for (let i = 1; i < hs.length; i++)
    if (hs[i].n > hs[i - 1].n + 1)
      mal(pantalla, "1.3.1 estructura", `salto de h${hs[i - 1].n} a h${hs[i].n} en "${hs[i].t}"`);

  // --- campos de formulario ---
  for (const c of await pg.evaluate(CAMPOS)) {
    comprobaciones++;
    if (!c.etiquetado)
      mal(pantalla, "3.3.2 etiqueta", `campo ${c.tipo} ${c.id || c.nombre || "(sin id)"} sin etiqueta asociada`);
  }


// --- el recorrido: se audita cada pantalla distinta del juego ---
}

// Ayudas del recorrido. Funciones, por lo mismo que arriba.
const pulsaPrimario = () => {
  const b = document.querySelector("#contenido .btn-primario");
  if (b && !b.disabled) { b.click(); return true; }
  return false;
};

const pulsaMenu = etiqueta => {
  const b = [...document.querySelectorAll(".menu .btn")].find(x => x.textContent.trim() === etiqueta);
  if (b) { b.click(); return true; }
  return false;
};

const rellenaPantalla = () => {
  for (const i of document.querySelectorAll("#contenido fieldset.item input")) {
    if (i.readOnly) continue;
    if (i.type === "radio") {
      if (!document.querySelector(`input[name="${i.name}"]:checked`)) i.click();
    } else {
      i.value = "5";
      i.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }
};

const abreObjetoConItems = () => {
  const o = [...document.querySelectorAll(".punto")]
    .find(b => b.className.includes("con-items") && !b.className.includes("hecho"));
  if (o) { o.click(); return true; }
  return false;
};

const abreSalida = () => {
  const p = [...document.querySelectorAll(".punto")]
    .find(b => !b.disabled && /Puerta|Terminal de salida/.test(b.getAttribute("aria-label") || ""));
  if (p) { p.click(); return true; }
  return false;
};

const tituloSala = () => (document.querySelector(".sala-titulo") || {}).textContent || "";

const main = async () => {
  // CHROMIUM_AUDITORIA permite apuntar a un Chromium ya instalado cuando el
  // que Playwright espera no esta (contenedores, maquinas sin descarga).
  const nav = await chromium.launch(
    process.env.CHROMIUM_AUDITORIA ? { executablePath: process.env.CHROMIUM_AUDITORIA } : {});
  const pg = await nav.newPage({ viewport: { width: 1440, height: 900 } });
  const consola = [];
  pg.on("console", m => m.type() === "error" && consola.push(m.text()));
  pg.on("response", r => r.status() >= 400 && consola.push(`${r.status()} ${r.url().split("/").pop()}`));

  // Cada pantalla suelta se audita desde una carga limpia. Encadenarlas
  // dependia de que cada una supiera volver al menu, y una que no vuelve bien
  // tumba el resto de la auditoria sin decir por que.
  const alMenu = async () => {
    await pg.goto(URL, { waitUntil: "domcontentloaded" });
    await pg.waitForTimeout(1400);
    const b = await pg.$('button:has-text("Entrar con sonido")');
    if (b) { await b.click(); await pg.waitForTimeout(400); }
  };

  await pg.goto(URL, { waitUntil: "domcontentloaded" });
  await pg.waitForTimeout(1400);
  await auditar(pg, "aviso de sonido");

  await alMenu();
  await auditar(pg, "menu");

  for (const nombre of ["Cómo jugar", "Accesibilidad", "Créditos"]) {
    await alMenu();
    const fue = await pg.evaluate(pulsaMenu, nombre);
    if (!fue) { ojo("menu", "recorrido", `no encuentro el boton "${nombre}"`); continue; }
    await pg.waitForTimeout(400);
    await auditar(pg, nombre.toLowerCase());
  }

  await alMenu();
  await pg.evaluate(pulsaMenu, "Jugar");
  await pg.waitForTimeout(300);
  await auditar(pg, "consentimiento");

  await pg.evaluate(() => document.getElementById("cons-acepto").click());
  await pg.waitForTimeout(400);
  await auditar(pg, "introduccion");
  for (let i = 0; i < 8; i++) {
    if (!(await pg.$(".intro"))) break;
    await pg.evaluate(pulsaPrimario);
    await pg.waitForTimeout(200);
  }
  await pg.evaluate(pulsaPrimario);
  await pg.waitForTimeout(1200);

  const salas = new Set();
  let items = 0, transitos = 0;
  for (let paso = 0; paso < 700; paso++) {
    if (await pg.$(".capa-puntos")) {
      const n = await pg.evaluate(tituloSala);
      if (!salas.has(n)) { salas.add(n); await auditar(pg, "sala: " + n); }
      const abrio = await pg.evaluate(abreObjetoConItems);
      if (abrio) { await pg.waitForTimeout(900); continue; }
      await pg.evaluate(abreSalida);
      await pg.waitForTimeout(900);
      continue;
    }
    if (await pg.$("#contenido .destino")) {
      if (transitos++ === 0) await auditar(pg, "transito");
      await pg.evaluate(pulsaPrimario);
      await pg.waitForTimeout(400);
      continue;
    }
    if (await pg.$("#contenido fieldset.item")) {
      if (items++ < 3) await auditar(pg, "items " + items);
    }
    await pg.evaluate(rellenaPantalla);
    const sigue = await pg.evaluate(pulsaPrimario);
    await pg.waitForTimeout(140);
    if (!sigue) break;
  }
  await auditar(pg, "cierre");

  // --- informe ---
  const porRegla = {};
  for (const f of fallos) (porRegla[f.regla] ||= []).push(f);
  console.log(`\nAuditoria sobre ${salas.size} salas y ${comprobaciones} comprobaciones.\n`);
  if (!fallos.length) console.log("Sin incumplimientos.");
  for (const regla of Object.keys(porRegla).sort()) {
    console.log(`\n== ${regla} — ${porRegla[regla].length} ==`);
    const vistos = new Set();
    for (const f of porRegla[regla]) {
      if (vistos.has(f.detalle)) continue;
      vistos.add(f.detalle);
      console.log(`  [${f.pantalla}] ${f.detalle}`);
    }
  }
  if (avisos.length) {
    console.log(`\n== para mirar a mano — ${avisos.length} ==`);
    const vistos = new Set();
    for (const a of avisos.slice(0, 40)) {
      const k = a.regla + a.detalle;
      if (vistos.has(k)) continue;
      vistos.add(k);
      console.log(`  ${a.regla} [${a.pantalla}] ${a.detalle}`);
    }
  }
  if (consola.length) {
    console.log(`\n== errores de consola o de red — ${consola.length} ==`);
    for (const c of [...new Set(consola)].slice(0, 10)) console.log("  " + c);
  }
  console.log(`\n${fallos.length} incumplimientos, ${avisos.length} avisos.`);
  await nav.close();
  process.exit(fallos.length ? 1 : 0);
};

main().catch(e => { console.error(e); process.exit(2); });
