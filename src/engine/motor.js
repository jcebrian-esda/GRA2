// Máquina de estados del juego.
//
// El motor no sabe nada del BFI-2, de Carmeli ni del UWES. Recorre los bloques
// que encuentra en el banco de ítems y las secuencias que encuentra en el guion.
// Añadir un cuarto instrumento es editar datos, no tocar este archivo.

import { cargar, idParticipante } from "./datos.js";
import * as v from "./vista.js";
import * as alm from "./almacen.js";

let CFG, BANCO, GUION, S;
let tIni = {};          // marcas de tiempo por pantalla
let tOpcionales = 0;

const bloque = id => BANCO.bloques.find(b => b.id === id);
const escalaDe = b => BANCO.escalas[b.escala];
const sec = k => GUION.secuencias[k];

// Secuencia del juego. Cambiar el orden es cambiar esta lista y nada más.
const PASOS = [
  { tipo: "apertura" },
  { tipo: "ficha",   bloque: "sociodemograficos", secuencia: "sala1_ficha", tramos: [[0,3],[3,5],[5,7]] },
  { tipo: "hub",     secuencia: "hub_sala1", hito: "sociodemograficos" },
  { tipo: "items",   bloque: "bfi2s", secuencia: "sala2_entrada",
    tramos: [[0,10],[10,20],[20,30]], entreTramos: ["sala2_tramo1_2", "sala2_tramo2_3"] },
  { tipo: "hub",     secuencia: "hub_sala2", hito: "bfi2s" },
  { tipo: "items",   bloque: "autoeficacia", secuencia: "sala3_entrada", tramos: [[0,8]] },
  { tipo: "hub",     secuencia: "hub_sala3", hito: "autoeficacia" },
  { tipo: "items",   bloque: "uwes", secuencia: "sala4_entrada", tramos: [[0,9],[9,17]] },
  { tipo: "cierre",  hito: "uwes" }
];

let iPaso = 0, iTramo = 0;

function responder(id, valor) {
  S.respuestas[id] = valor;
  S.tiempos[id] = Date.now() - (tIni[id] || Date.now());
  alm.guardar(S);
  const btn = document.querySelector(".btn-primario");
  if (btn) btn.disabled = !tramoCompleto();
}

function tramoActual() {
  const p = PASOS[iPaso];
  if (!p.tramos) return [];
  const b = bloque(p.bloque);
  const [a, z] = p.tramos[iTramo];
  return b.items.slice(a, z);
}

function respondido(item) {
  const r = S.respuestas[item.id];
  if (r == null || r === "") return false;
  // Una duración a medias no cuenta: hay que rellenar todos sus campos.
  if (item.tipo === "duracion")
    return item.campos.every(c => r[c.clave] != null && r[c.clave] !== "");
  return true;
}

function tramoCompleto() { return tramoActual().every(respondido); }

function anunciarHito(hito) {
  const h = (GUION.progreso?.hitos || []).find(x => x.tras === hito);
  if (!h) return;
  v.progreso(h.texto);
  v.anunciar(h.texto);
}

// --- Pantallas ---

function pintarApertura() {
  v.limpiar();
  v.contenido().append(
    v.el("h1", { texto: "Verificación de tripulante" }),
    v.dialogoIA(sec("apertura").lineas),
    v.botones([{ texto: "Continuar", primario: true, accion: siguientePaso }])
  );
  v.foco();
}

function pintarTramo() {
  const p = PASOS[iPaso];
  const b = bloque(p.bloque);
  const esc = p.tipo === "items" ? escalaDe(b) : null;
  const items = tramoActual();
  v.limpiar();
  const c = v.contenido();

  // La entrada de sala y las transiciones solo en el tramo que toca
  if (iTramo === 0 && p.secuencia) c.append(v.dialogoIA(sec(p.secuencia).lineas));
  else if (p.entreTramos?.[iTramo - 1]) c.append(v.dialogoIA(sec(p.entreTramos[iTramo - 1]).lineas));

  const form = v.el("form", { novalidate: "" });
  form.addEventListener("submit", e => e.preventDefault());
  for (const it of items) {
    tIni[it.id] = Date.now();
    form.append(p.tipo === "items"
      ? v.itemLikert(it, esc, b.raiz, S.respuestas[it.id], responder)
      : v.itemFicha(it, S.respuestas[it.id], responder));
  }
  const titulo = p.tipo === "items" ? "Terminal de verificación" : "Registro de tripulante";
  c.append(v.panelConsola(titulo, form), v.botones([{
    texto: "Continuar", primario: true, desactivado: !tramoCompleto(),
    accion: () => {
      if (!tramoCompleto()) return;
      iTramo++;
      if (iTramo < p.tramos.length) pintarTramo();
      else { iTramo = 0; siguientePaso(); }
    }
  }]));

  const total = p.tramos.length;
  v.progreso(`Bloque ${iPaso} · parte ${iTramo + 1} de ${total}`);
  v.foco();
}

function pintarHub() {
  const p = PASOS[iPaso];
  const s = sec(p.secuencia);
  anunciarHito(p.hito);
  v.limpiar();
  v.contenido().append(
    v.dialogoIA(s.lineas),
    v.distribuidor(s.opciones, S.contenidos_abiertos, elegir)
  );
  v.foco();

  function elegir(o) {
    S.orden_hub.push({ hub: p.secuencia, opcion: o.id, t: Date.now() });
    if (o.accion === "avanzar") { alm.guardar(S); return siguientePaso(); }
    const t0 = Date.now();
    const cont = GUION.contenidos_opcionales[o.contenido];
    if (!S.contenidos_abiertos.includes(o.contenido)) S.contenidos_abiertos.push(o.contenido);
    alm.guardar(S);
    v.limpiar();
    v.contenido().append(
      v.el("h2", { texto: cont.titulo }),
      v.el("p", { texto: cont.texto }),
      v.botones([{ texto: "Volver", primario: true, accion: () => {
        tOpcionales += Date.now() - t0;
        S.tiempo_en_opcionales_ms = tOpcionales;
        alm.guardar(S);
        pintarHub();
      }}])
    );
    v.foco();
  }
}

function pintarCierre() {
  anunciarHito(PASOS[iPaso].hito);
  const ver = GUION.veredictos.opciones[Math.floor(Math.random() * GUION.veredictos.opciones.length)];
  S.veredicto = ver;                       // aleatorio: no depende de las respuestas
  alm.guardar(S);
  const lineas = sec("cierre").lineas.map(l => ({ texto: l.texto.replace("{veredicto}", ver) }));
  v.limpiar();
  v.contenido().append(
    v.dialogoIA(lineas),
    v.el("hr"),
    v.dialogoIA(sec("fuera_de_ficcion").lineas),
    v.botones([{ texto: "Enviar mis respuestas y finalizar", primario: true, accion: finalizar }])
  );
  v.foco();
}

async function finalizar() {
  const btn = document.querySelector(".btn-primario");
  btn.disabled = true; btn.textContent = "Enviando...";
  const r = await alm.enviar(S, CFG);
  v.limpiar();
  if (r.ok) {
    S.enviado = true; alm.guardar(S); alm.limpiar();
    v.contenido().append(
      v.el("h1", { texto: "Respuestas enviadas" }),
      v.el("p", { texto: "Gracias por participar. Ya puede cerrar esta ventana." })
    );
  } else {
    v.contenido().append(
      v.el("h1", { texto: "No se han podido enviar" }),
      v.el("p", { class: "error", texto:
        "Sus respuestas siguen guardadas en este navegador. Vuelva a intentarlo; si falla otra vez, avise al investigador." }),
      v.botones([{ texto: "Reintentar", primario: true, accion: pintarCierre }])
    );
  }
  v.foco();
}

function siguientePaso() {
  iPaso++;
  if (iPaso >= PASOS.length) return;
  pintar();
}

function pintar() {
  const p = PASOS[iPaso];
  if (p.tipo === "apertura") return pintarApertura();
  if (p.tipo === "hub")      return pintarHub();
  if (p.tipo === "cierre")   return pintarCierre();
  return pintarTramo();
}

// --- Ajustes de accesibilidad: alcanzables en cualquier momento ---
function ajustes() {
  const d = document.getElementById("ajustes");
  const btn = document.getElementById("btn-ajustes");
  btn.onclick = () => { d.showModal(); btn.setAttribute("aria-expanded", "true"); };
  document.getElementById("aj-cerrar").onclick = () => { d.close(); btn.setAttribute("aria-expanded", "false"); };

  const aplica = () => {
    const t = document.getElementById("aj-texto").value;
    const c = document.getElementById("aj-contraste").checked;
    const m = document.getElementById("aj-movimiento").checked;
    const a = document.getElementById("aj-audio").checked;
    document.documentElement.dataset.texto = t;
    document.documentElement.dataset.contraste = c ? "alto" : "normal";
    S.ajustes = { texto: t, contraste: c, movimiento: m, audio: a, cambios: (S.ajustes.cambios || 0) + 1 };
    alm.guardar(S);
  };
  for (const id of ["aj-texto", "aj-contraste", "aj-movimiento", "aj-audio", "aj-volumen"])
    document.getElementById(id).addEventListener("change", aplica);

  if (matchMedia("(prefers-reduced-motion: reduce)").matches)
    document.getElementById("aj-movimiento").checked = true;
}

(async function inicio() {
  try {
    ({ config: CFG, banco: BANCO, guion: GUION } = await cargar());
  } catch (e) {
    v.contenido().append(v.el("h1", { texto: "No se ha podido iniciar" }),
                         v.el("pre", { class: "error", texto: e.message }));
    return;
  }
  const pid = idParticipante(CFG);
  S = alm.recuperar() || alm.nuevaSesion(pid.valor);
  ajustes();
  pintar();
})();
