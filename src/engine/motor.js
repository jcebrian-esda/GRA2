// Máquina de estados del juego.
//
// El motor no sabe nada del BFI-2, de Carmeli ni del UWES. Recorre las salas del
// guion y los bloques del banco de ítems. Añadir un instrumento es editar datos.
//
// Una sala es una lista de objetos. Unos abren preguntas, otros cuentan algo y
// uno es la salida. Todos son botones reales: se recorren con el tabulador y su
// nombre accesible dice qué son y qué contienen.
//
// Regla que conserva la psicometría: el participante elige a qué objeto va, pero
// cada objeto entrega el siguiente tramo en el orden publicado del instrumento.
// La agencia no altera el orden de los ítems.

import { cargar, idParticipante } from "./datos.js";
import * as v from "./vista.js";
import * as alm from "./almacen.js";
import * as ini from "./inicio.js";
import * as esc from "./escena.js";
import * as voz from "./voz.js";
import * as sfx from "./sonido.js";

let CFG, BANCO, GUION, PLANOS, PUZLES, S;
let tIni = {}, tAntes = {}, tOpcionales = 0;

const SALAS = () => Object.keys(GUION.salas);
const bloque = id => BANCO.bloques.find(b => b.id === id);
const sec = k => GUION.secuencias[k];

// Todos los textos que la IA puede decir. Sirve para precalcular sus firmas y
// poder callar si un audio se ha quedado atras respecto al guion.
function textosLocutables() {
  const out = [];
  const anda = n => {
    if (Array.isArray(n)) return n.forEach(anda);
    if (!n || typeof n !== "object") return;
    if (n.texto && (n.voz === "ia_fuerte" || n.voz === "ia_suave") && n.origen !== "instrumento")
      out.push(n.texto);
    Object.values(n).forEach(anda);
  };
  anda(GUION);
  return out;
}

let fase = "aviso";      // aviso | inicio | intro | apertura | sala | cierre
let slide = 0;           // diapositiva de la introduccion
let iSala = 0;           // índice en SALAS()
let tramoPendiente = 0;  // siguiente tramo sin consumir de la sala
// Si la descripcion de la sala esta desplegada. Se reinicia al cambiar de
// sala: cada modulo se describe solo cuando se pide.
let describiendo = false;
// Al entrar en un modulo se describe antes de nada, si el ajuste esta
// encendido. Primero la descripcion, al cerrarla la narrativa: no compiten por
// el mismo sitio, van en orden. Ver docs/00-accesibilidad.md.
const entraDescribiendo = () => !!document.getElementById("aj-descripcion")?.checked;
// El objeto cuenta su historia y DESPUES pregunta, con un boton de por medio.
// Antes la narrativa y los items compartian pantalla, y entonces la ficcion se
// lee como parte del enunciado: justo la frontera que este estudio necesita
// limpia para poder defender que los dos formatos preguntan lo mismo.
// Lo que la IA dice al entrar en una sala, un mensaje cada vez. Mientras habla
// no hay nada que pulsar en la sala: asi la banda nunca tapa un objeto.
let mensajes = null, iMensaje = 0;
let presentando = false;
let objetoActivo = null; // objeto cuyas preguntas se están respondiendo
let avance = null;        // paso automatico a la siguiente pregunta, si esta en marcha
let iItem = 0;           // pregunta dentro del objeto, cuando van de una en una

const salaActual = () => GUION.salas[SALAS()[iSala]];

// Lo que se ve en esta sala: imagen, zonas pulsables, primeros planos y clips.
// Cada sala se ve desde un unico sitio. Ver src/escenas/planos.json.
const plano = () => PLANOS?.salas?.[salaActual()?.plano] || null;
const vistaDe = o => plano()?.objetos?.[o?.id] || {};

// La descripcion de la sala. La corta va de alt del render; la larga se pide
// con un boton que esta para todo el mundo, no escondido para lectores de
// pantalla: esconderlo seria dar a unos lo que no tienen otros, que es la
// asimetria que ya quitamos de los rotulos.
function descripcionDe(sala) {
  const d = sala?.descripcion;
  if (!d) return { corta: "", larga: "" };
  return typeof d === "string" ? { corta: d, larga: d } : d;
}

function fondoDeSala(op) {
  esc.imagen(plano()?.fondo || null, descripcionDe(salaActual()).corta, op);
}

function responder(id, valor) {
  S.respuestas[id] = valor;
  // Al volver con "Atras" y cambiar la respuesta, el tiempo se suma al de antes.
  S.tiempos[id] = (tAntes[id] || 0) + Date.now() - (tIni[id] || Date.now());
  alm.guardar(S);
  // Acotado al contenido: fuera de el hay otro .btn-primario, el de aceptar el
  // consentimiento, y un querySelector suelto lo alcanza cuando la pantalla de
  // turno no tiene boton propio.
  const btn = document.querySelector("#contenido .tablero-pie .btn-primario");
  if (btn) btn.disabled = !pantallaCompleta();
}

// Las preguntas se muestran de una en una, con su enunciado y sus opciones,
// y se avanza con "Siguiente". Antes salian las diez juntas en una lista:
// pedia leer, elegir y bajar diez veces antes de que pasara nada, y se parecia
// mas a rellenar un formulario que a jugar.
//
// No vale para la ficha del terminal: ahi no hay preguntas con opciones, hay
// campos de un formulario (identificador, edad, estudios), y partirlos en
// siete pantallas de un campo cada una es peor, no mejor. Lo que decide es si
// la sala tiene escala de respuesta, que es lo que distingue un instrumento
// de un registro administrativo.
const unoPorPantalla = () => !!salaActual()?.escala;

// Todas las preguntas que le tocan a este objeto, seguidas. El reparto por
// tramos sigue mandando: fija que items le tocan a cada objeto y en que orden,
// que es cosa del instrumento y no del participante (UWES obliga a respetar el
// orden original). Aqui solo se juntan para recorrerlas de una en una.
function itemsDelObjeto() {
  const s = salaActual();
  const base = S.tramoDeObjeto[objetoActivo.id];
  const items = bloque(s.bloque).items;
  const todos = [];
  for (let k = 0; k < objetoActivo.pantallas; k++) {
    const [a, z] = s.tramos[base + k];
    todos.push(...items.slice(a, z));
  }
  return todos;
}

function itemsDePantalla() {
  if (unoPorPantalla()) {
    const todos = itemsDelObjeto();
    return todos[iItem] ? [todos[iItem]] : [];
  }
  // La ficha se ensena entera, en una sola pantalla.
  return itemsDelObjeto();
}

function respondido(item) {
  const r = S.respuestas[item.id];
  if (r == null || r === "") return false;
  if (item.tipo === "duracion")
    return item.campos.every(c => r[c.clave] != null && r[c.clave] !== "");
  return true;
}
const pantallaCompleta = () => itemsDePantalla().every(respondido);

function objetosCompletados(s) {
  return s.objetos.filter(o => o.accion === "items")
                  .every(o => S.objetos_hechos.includes(o.id));
}

// --- Pantallas ---

// --- Introduccion ---
//
// Entre pulsar jugar y la primera sala. Sin esto se pasa del menu a la IA
// hablando, que es brusco: VASSIP metia aqui una introduccion con fundidos.
//
// Dos diferencias con aquella, las dos por accesibilidad: el texto aparece
// entero en vez de escribirse letra a letra, porque el efecto de maquina de
// escribir impide que un lector de pantalla lo lea; y avanza el participante,
// no un temporizador, porque ninguna pantalla de este juego tiene limite de
// tiempo. El ritmo lo dan los fundidos, no el reloj.
function pintarIntro() {
  const seq = sec("introduccion");
  const s = seq.slides[slide];

  if (s.fondo === "negro") esc.negro(); else esc.video();

  v.limpiar();
  const banda = v.el("div", { class: "intro-banda" },
    s.lineas.map(l => v.el("p", { texto: l })));
  const acciones = [{
    texto: slide + 1 < seq.slides.length ? "Continuar" : "Entrar en la nave",
    primario: true,
    accion: () => { slide++; if (slide < seq.slides.length) pintarIntro(); else entrarEnLaNave(); }
  }];
  if (seq.escapable !== false && slide + 1 < seq.slides.length)
    acciones.push({ texto: "Saltar la introducción", accion: entrarEnLaNave });

  v.contenido().append(v.el("div", { class: "intro" }, [
    v.el("div", { class: "intro-pie" }, [banda, v.botones(acciones)])
  ]));
  v.progreso("");
  v.foco();
}

// El despertar: lo primero que se ve de la nave, desde los ojos del jugador. El
// clip termina en el plano de la primera sala y ahi habla la IA. Con movimiento
// reducido no hay clip: se empieza directamente en la sala.
function entrarEnLaNave() {
  slide = 0;
  fase = "apertura";
  document.body.dataset.fase = "juego";
  document.body.classList.add("en-escena");
  v.limpiar();
  esc.recorridoEnVideo(plano()?.despertar, pintar, {
    fin: plano()?.fondo, alt: descripcionDe(salaActual()).corta,
    sonido: !!S.ajustes?.audio, volumen: S.ajustes?.volumen ?? 0.8, saltar: "Saltar el vídeo"
  });
}

// La apertura va por bloques: una linea cada vez en la banda de abajo, y una
// flecha para pasar a la siguiente.
//
// Tres cosas que esto NO hace, y por que:
//
// - No escribe las letras una a una. Un efecto de maquina de escribir impide
//   que un lector de pantalla lea el texto y no deja controlar el ritmo. El
//   bloque aparece entero; lo que se escalona son los bloques.
// - No avanza solo pasado un tiempo. Quien lee despacio no tiene que correr, y
//   quien ya lo ha leido no tiene que esperar.
// - No espera a que acabe el audio para dejar avanzar. Quien entro sin sonido
//   no oira nada, y quien entro con el manda sobre la voz y no al reves.
//   Avanzar corta la linea en curso.
let bloqueApertura = 0;

function pintarApertura() {
  fondoDeSala();
  // La apertura es ya el juego, no una portada: escena a pantalla completa y
  // la banda encima. Sin esto, .principal pintaba su columna oscura de 46rem
  // en medio del plano y se veia un cuadro negro flotando sobre la nave.
  document.body.classList.add("en-escena");
  const lineas = sec("apertura").lineas;
  const i = Math.min(bloqueApertura, lineas.length - 1);
  const ultimo = i >= lineas.length - 1;

  v.limpiar();
  v.contenido().append(
    // Dentro de la ficcion el encabezado es el procedimiento, no el nombre del
    // juego: la IA de a bordo no sabe que esto se llama VASSIP.
    // El titulo se mantiene en el arbol pero no a la vista: quita el cartel de
    // encima del plano sin dejar la pantalla sin encabezado, que romperia la
    // estructura de titulos que la auditoria comprueba.
    v.el("h1", { class: "visualmente-oculto", texto: "Verificación de tripulante" }),
    v.banda([lineas[i]], "IA de a bordo",
      v.botones([{
        texto: ultimo ? "Continuar" : "Siguiente",
        primario: true,
        flecha: !ultimo,
        accion: () => {
          if (ultimo) { bloqueApertura = 0; fase = "sala"; describiendo = entraDescribiendo(); return pintar(); }
          bloqueApertura = i + 1;
          pintar();
        }
      }]))
  );
  v.progreso(`Mensaje ${i + 1} de ${lineas.length}`);
  voz.decir(lineas[i]);
  v.foco();
}

function pintarSala(op = {}) {
  sfx.silencio(false);
  const s = salaActual();
  fondoDeSala(op);
  document.body.classList.toggle("en-escena", !!plano());
  const desc = descripcionDe(s);
  const primeraVez = !S.salas_vistas.includes(s.numero);

  // Primero la descripcion, si se ha pedido; despues lo que dice la IA; y solo
  // entonces los objetos. No compiten por el mismo sitio, van en orden.
  if (describiendo) return pintarBanda([{ texto: desc.larga }], "Descripción del módulo", "Continuar",
                                       () => { describiendo = false; pintar(); });
  if (primeraVez) {
    mensajes ||= [iSala > 0 ? s.transito : null, ...s.entrada].filter(Boolean);
    const ultimo = iMensaje >= mensajes.length - 1;
    voz.decir(mensajes[iMensaje]);
    return pintarBanda([mensajes[iMensaje]], "IA de a bordo", ultimo ? "Continuar" : "Siguiente", () => {
      voz.callar();
      if (!ultimo) { iMensaje++; return pintarSala(); }
      mensajes = null; iMensaje = 0;
      S.salas_vistas.push(s.numero); alm.guardar(S);
      pintarSala();
    });
  }

  const listo = objetosCompletados(s);
  v.limpiar();
  const c = v.contenido();
  c.append(v.el("h1", { class: "sala-titulo", texto: s.nombre }));
  const objetos = s.objetos.map(o => ({
    ...o,
    // La salida no se habilita hasta terminar las preguntas de la sala.
    // "cerrada" es una puerta que se ve y no se usa desde esta sala.
    desactivado: o.accion === "cerrada" || (o.accion === "avanzar" && !listo),
    hecho: S.objetos_hechos.includes(o.id) || S.contenidos_abiertos.includes(o.contenido)
  }));
  const p = plano();
  if (p) {
    for (const q of Object.values(p.objetos)) { esc.precargar([q.cerca]); esc.precargarVideo(q.ida); esc.precargarVideo(q.vuelta); }
    esc.precargarVideo(p.cruce, { urgente: listo });
    if (listo) { esc.precargar([PLANOS.salas[GUION.salas[SALAS()[iSala + 1]]?.plano]?.fondo]); }
    c.append(v.zonasDeSala(objetos, p, elegir));
    if (desc.larga && document.getElementById("aj-descripcion")?.checked)
      c.append(v.el("div", { class: "describir" }, [v.botones([{ texto: "Describir el módulo",
        accion: () => { describiendo = true; pintar(); } }])]));
  } else c.append(v.objetosDeSala(objetos, elegir));
  v.progreso(`Módulo ${s.numero} de ${SALAS().length}` + (listo ? ", completado" : ""));
  v.foco();

  function elegir(o) {
    S.orden_objetos.push({ sala: s.numero, objeto: o.id, t: Date.now() });
    alm.guardar(S);
    if (o.accion === "avanzar") return cruzarAlSiguiente();
    // Primero se va hasta el objeto y despues se abre.
    irA(o, () => o.accion === "items" ? abrirItems(o) : abrirContenido(o));
  }
}

function pintarBanda(lineas, etiqueta, boton, alSeguir) {
  v.limpiar();
  v.contenido().append(
    v.el("h1", { class: "visualmente-oculto", texto: salaActual().nombre }),
    v.banda(lineas, etiqueta, v.botones([{ texto: boton, primario: true, flecha: boton === "Siguiente", accion: alSeguir }])));
  v.progreso(mensajes && mensajes.length > 1 ? `Mensaje ${iMensaje + 1} de ${mensajes.length}` : "");
  v.foco();
}

// Del plano de la sala al primer plano del objeto, y vuelta. Un solo clip por
// objeto y sentido, que empieza y termina en las dos imagenes fijas. Si no hay
// clip, se funden las dos imagenes.
let moviendose = false;

function irA(o, alLlegar) {
  if (moviendose) return;
  const q = vistaDe(o);
  v.limpiar();
  if (!q.ida || esc.sinMovimiento()) return alLlegar();
  moviendose = true;
  esc.recorridoEnVideo(q.ida, () => { moviendose = false; alLlegar(); }, { fin: q.cerca, cerca: true, crece: "entra" });
}

function volverALaSala(o) {
  clearTimeout(avance); avance = null;
  if (moviendose) return;
  objetoActivo = null; presentando = false;
  const q = vistaDe(o);
  v.limpiar(); voz.callar();
  if (!q.vuelta || esc.sinMovimiento()) return pintarSala({ fundido: true });
  moviendose = true;
  esc.recorridoEnVideo(q.vuelta, () => { moviendose = false; pintarSala(); },
    { fin: plano().fondo, crece: "sale", alt: descripcionDe(salaActual()).corta });
}

// Cruzar a la sala siguiente, en una sola toma: se abre la puerta con la camara
// quieta y despues se avanza hasta el plano fijo de la sala nueva.
//
// Mientras se cruza no se admite otro clic. Un segundo clic encadenaria dos
// avances y el participante se saltaria un modulo entero, o sea un instrumento.
function cruzarAlSiguiente() {
  if (moviendose) return;
  moviendose = true;
  v.limpiar(); v.progreso("");
  const p = plano(), destino = PLANOS?.salas?.[GUION.salas[SALAS()[iSala + 1]]?.plano];
  // Sin video, la compuerta suena sola.
  if (!p?.cruce || esc.sinMovimiento()) sfx.efecto("puerta");
  const seguir = () => { moviendose = false; avanzarSala(); };
  if (!p?.cruce) return seguir();
  // Las puertas y las pisadas van en la pista del propio video: a la par de la
  // imagen, callan si se salta y siguen el interruptor de sonido.
  esc.recorridoEnVideo(p.cruce, seguir, { fin: destino?.fondo || null, saltar: "Saltar el vídeo",
    sonido: !!S.ajustes?.audio, volumen: S.ajustes?.volumen ?? 0.8 });
}

function abrirItems(o) {
  objetoActivo = o;
  presentando = !!o.intro;
  if (presentando) return pintarPantallaItems();
  empezarPreguntas(o);
}

// El tramo se reparte aqui, al salir la primera pregunta, y no al abrir el objeto:
// quien leia lo que cuenta un objeto y se volvia gastaba diez preguntas, y el
// siguiente objeto empezaba por la 11. Lo vigila tools/prueba-orden.mjs.
function empezarPreguntas(o) {
  objetoActivo = o;
  presentando = false;
  if (S.tramoDeObjeto[o.id] == null) {
    // Toma el siguiente tramo sin consumir: el orden lo fija el instrumento,
    // no la elección del participante.
    S.tramoDeObjeto[o.id] = tramoPendiente;
    tramoPendiente += o.pantallas;
    S.objetos_con_items.push(o.id);
    alm.guardar(S);
  }
  // Quien retoma un objeto a medias sigue en la primera sin responder.
  const todos = itemsDelObjeto(), falta = todos.findIndex(it => !respondido(it));
  iItem = unoPorPantalla() ? (falta < 0 ? todos.length - 1 : falta) : 0;
  pintarPantallaItems();
}

function verDeCerca(o) {
  const q = vistaDe(o);
  esc.imagen(q.cerca || plano()?.fondo || null, "", { cerca: !!q.cerca, fundido: true });
  document.body.classList.toggle("en-escena", !!plano());
}

// Al elegir con el raton o el dedo se pasa solo a la pregunta siguiente. Se avisa
// antes de empezar y se puede quitar en Accesibilidad (WCAG 3.2.2). La ultima
// pregunta de cada objeto no avanza sola: cerrar el objeto es un acto aparte.
const avanzaSolo = () => document.getElementById("aj-avance")?.checked !== false;
const AVISO_AVANCE = "Al elegir una respuesta con el ratón o el dedo se pasa a la siguiente pregunta. Con «Atrás» puede volver y cambiarla.";

function irAPregunta(n, { solo = false } = {}) {
  clearTimeout(avance); avance = null;
  iItem = n;
  pintarPantallaItems();
  const t = document.querySelector(".tablero");
  if (solo) {
    // El raton sigue donde estaba, encima de una opcion de la pregunta nueva. No
    // se resalta hasta que se mueva, y un doble clic no la responde.
    t.classList.add("recien");
    setTimeout(() => t.classList.remove("recien"), 350);
    t.classList.add("raton-quieto");
    let x = null, y = null;
    t.addEventListener("pointermove", function mira(e) {
      if (x == null) { x = e.clientX; y = e.clientY; return; }
      if (Math.hypot(e.clientX - x, e.clientY - y) < 8) return;
      t.classList.remove("raton-quieto"); t.removeEventListener("pointermove", mira);
    });
  }
  // El foco va a la respuesta marcada o a la primera opcion: quien usa teclado o
  // lector de pantalla sigue en la pregunta y no vuelve al principio de la pagina.
  (t.querySelector(".opcion input:checked") || t.querySelector(".opcion input"))?.focus({ preventScroll: true });
}

function pintarPantallaItems() {
  clearTimeout(avance); avance = null;
  const s = salaActual(), o = objetoActivo, b = bloque(s.bloque);
  const escalaItem = s.escala ? BANCO.escalas[s.escala] : null;
  verDeCerca(o);
  v.limpiar();

  // Lo que el objeto cuenta va antes y en pantalla aparte: la ficcion no puede
  // leerse como parte del enunciado.
  if (presentando) {
    sfx.silencio(false);
    sfx.efecto("obj-" + o.id, { respaldo: "objeto" });
    voz.decir(o.intro);
    v.contenido().append(v.panel({
      titulo: o.etiqueta, clase: "lectura",
      cuerpo: [v.el("p", { texto: o.intro.texto }), o.puente ? v.pensamiento(o.puente.texto || o.puente) : null,
               escalaItem && avanzaSolo() ? v.el("p", { class: "nota aviso-avance", texto: AVISO_AVANCE }) : null],
      izquierda: { texto: "Volver a la sala", accion: () => volverALaSala(o) },
      derecha: { texto: "Responder preguntas", accion: () => empezarPreguntas(o) }
    }));
    v.progreso(""); v.foco();
    return;
  }

  // Detras de una pantalla de items no suena nada. Donde se mide, no se decora.
  voz.callar();
  sfx.silencio(true);

  // La instruccion del instrumento va en todas las preguntas, como en papel, y
  // no en boca de la IA: lo decide "origen", que lo trae el guion.
  //
  // Es del cuestionario y no del objeto: si solo la llevara uno, quien empezase
  // por otro responderia sin ella. La IA no anuncia que cambia la escala: ya se
  // ve en cada pregunta, y dicho por ella rompia la historia.
  const deLaSala = k => s.objetos.map(x => x[k]).find(Boolean);
  const delInstrumento = deLaSala("instruccion_instrumento");
  const instruccion = [
    delInstrumento ? v.instruccionInstrumento(delInstrumento.texto) : null
  ];

  const items = itemsDePantalla();
  const total = unoPorPantalla() ? itemsDelObjeto().length : 0;
  const quedan = unoPorPantalla() && iItem + 1 < total;
  const seguir = () => {
    if (!pantallaCompleta()) return;
    if (quedan) return irAPregunta(iItem + 1);
    if (!S.objetos_hechos.includes(o.id)) S.objetos_hechos.push(o.id);
    alm.guardar(S);
    anunciarHito(s.bloque);
    volverALaSala(o);
  };
  const form = v.el("form", { novalidate: "", class: escalaItem ? "" : "ficha-completa" });
  // Intro sobre una respuesta hace lo mismo que el boton de avanzar.
  form.addEventListener("submit", e => e.preventDefault());
  if (escalaItem) form.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.repeat && e.target.matches("input")) { e.preventDefault(); seguir(); }
  });
  for (const it of items) {
    tIni[it.id] = Date.now(); tAntes[it.id] = S.tiempos[it.id] || 0;
    // Si el identificador vino en el enlace, se ensena y no se vuelve a pedir.
    let item = it;
    if (it.clave === "prolific_id" && S.participante) {
      if (!S.respuestas[it.id]) { S.respuestas[it.id] = S.participante; alm.guardar(S); }
      item = { ...it, soloLectura: true, ayuda: "Viene de su enlace. No hace falta escribirlo." };
    }
    form.append(escalaItem
      ? v.itemLikert(item, escalaItem, b.raiz, S.respuestas[item.id], responder, () => {
          if (!quedan || !avanzaSolo()) return;
          clearTimeout(avance);
          avance = setTimeout(() => irAPregunta(iItem + 1, { solo: true }), 350);   // lo justo para ver la marca
        })
      : v.itemFicha(item, S.respuestas[item.id], responder));
  }

  // Sin "Volver a la sala": una vez dentro solo se sale contestando. Lo decidio
  // Jorge el 25 de diciembre, y ademas es lo que garantiza el orden del cuestionario.
  v.contenido().append(v.panel({
    titulo: o.etiqueta, clase: "preguntas",
    progreso: unoPorPantalla() ? `Pregunta ${iItem + 1} de ${total}` : "Expediente",
    instruccion, cuerpo: [form],
    derecha: {
      texto: quedan ? "Siguiente" : unoPorPantalla() ? "Terminar" : "Guardar expediente",
      desactivado: !pantallaCompleta(),
      accion: seguir
    },
    medio: unoPorPantalla() && iItem > 0 ? { texto: "Atrás", accion: () => irAPregunta(iItem - 1) } : null
  }));
  v.progreso(""); v.foco();
}

function abrirContenido(o) {
  let t0 = Date.now();
  const cont = GUION.contenidos_opcionales[o.contenido];
  if (!S.contenidos_abiertos.includes(o.contenido)) S.contenidos_abiertos.push(o.contenido);
  alm.guardar(S);
  verDeCerca(o);
  sfx.silencio(false);
  sfx.efecto("obj-" + o.id, { respaldo: "objeto" });
  // Esto no lo locuta la voz del juego: son cosas que el jugador lee, no las
  // esta diciendo la IA. Lo corrigio Jorge el 1 de diciembre.
  voz.callar();

  // El tiempo de lectura se cierra al salir o al abrir el puzle. Del puzle no se
  // guarda nada, tampoco cuanto se ha estado en el.
  const cerrarLectura = () => {
    if (t0 == null) return;
    tOpcionales += Date.now() - t0; t0 = null;
    S.tiempo_en_opcionales_ms = tOpcionales;
    S.n_contenidos_abiertos = S.contenidos_abiertos.length;
    alm.guardar(S);
  };
  const salir = { texto: "Volver a la sala", accion: () => { cerrarLectura(); volverALaSala(o); } };
  const pz = PUZLES?.[cont.puzle];
  const hayPuzle = pz && (!pz.tras_preguntas || objetosCompletados(salaActual()));
  v.limpiar();
  v.contenido().append(v.panel({
    titulo: o.etiqueta, clase: "lectura", cuerpo: [v.el("p", { texto: cont.texto })],
    izquierda: salir,
    derecha: hayPuzle ? { texto: "Mirar de cerca", accion: () => {
      cerrarLectura();
      v.limpiar();
      v.contenido().append(v.panel({ titulo: o.etiqueta, clase: "con-puzle",
        instruccion: [v.el("p", { class: "pregunta-puzle", texto: pz.pregunta })],
        cuerpo: [v.puzle(pz)], izquierda: salir }));
      v.foco();
    } } : null
  }));
  v.progreso(""); v.foco();
}

function anunciarHito(bloqueId) {
  const h = (GUION.progreso?.hitos || []).find(x => x.tras === bloqueId);
  const s = salaActual();
  if (!h || !objetosCompletados(s)) return;
  v.progreso(h.texto);
  v.anunciar(h.texto);
}

function avanzarSala() {
  iSala++;
  describiendo = entraDescribiendo();
  tramoPendiente = 0; mensajes = null; iMensaje = 0;
  if (iSala >= SALAS().length) fase = "cierre";
  pintar();
}

function pintarCierre() {
  if (!S.veredicto) {
    // Al azar, y no depende de las puntuaciones. Se guarda al generarlo para
    // que volver atras o recargar no cambie el resultado a mitad del final.
    S.veredicto = GUION.veredictos.opciones[Math.floor(Math.random() * GUION.veredictos.opciones.length)];
    alm.guardar(S);
  }
  v.limpiar();
  voz.decirVarias(sec("cierre").lineas);
  v.contenido().append(
    v.dialogoIA(sec("cierre").lineas),
    v.botones([{ texto: "Ver resultado", primario: true,
                 accion: verFinal }])
  );
  v.progreso("Verificación completada");
  v.foco();
}

// El final: el escaner, el personaje en silueta y lo que ha determinado la IA.
// El texto es texto de la pagina y no va dentro del video, para que lo lea un
// lector de pantalla. Con movimiento reducido se ve la imagen final, quieta.
function verFinal() {
  const q = PLANOS?.finales?.[S.veredicto];
  const seguir = () => { fase = "resultado"; pintar(); };
  if (!q) return seguir();
  voz.callar(); v.limpiar(); v.progreso("");
  document.body.classList.add("en-escena");
  const decir = () => { v.contenido().append(v.el("p", { class: "dictamen", texto: q.texto })); v.anunciar(q.texto); };
  if (esc.sinMovimiento()) {
    esc.imagen(q.imagen, "");
    decir();
    v.contenido().append(v.el("div", { class: "dictamen-pie" }, [v.botones([{ texto: "Continuar", primario: true, accion: seguir }])]));
    return v.foco();
  }
  esc.recorridoEnVideo(q.video, seguir, { sonido: !!S.ajustes?.audio, volumen: S.ajustes?.volumen ?? 0.8,
    saltar: "Saltar el vídeo", enTiempo: { segundo: q.segundo, funcion: decir } });
}

// La clasificacion, en pantalla propia.
//
// El aviso de que es ficcion y de que se asigna al azar va AQUI, debajo del
// resultado y antes del boton de enviar. En una pantalla posterior quien
// cerrase la pestaña despues de leer "organismo no identificado" se iria
// creyendo que el juego le ha dicho algo sobre si mismo, y ese texto existe
// precisamente para que eso no pase. Darle al veredicto pantalla propia hace
// el aviso mas necesario, no menos.
function pintarResultado() {
  v.limpiar();
  // El veredicto no se locuta: es un dato, no una linea de la IA. Lo que sigue
  // despues si, y el aviso de fuera de ficcion tampoco, que no lo dice ella.
  voz.decirVarias(sec("resultado").lineas);
  v.contenido().append(
    v.veredicto(sec("resultado").titulo || "Clasificación asignada", S.veredicto),
    v.dialogoIA(sec("resultado").lineas),
    v.fueraDeFiccion(sec("fuera_de_ficcion").lineas),
    v.botones([{ texto: "Enviar respuestas y finalizar el juego",
                 primario: true, accion: finalizar }])
  );
  v.progreso("Resultado");
  v.anunciar(`Clasificación asignada: ${S.veredicto}`);
  v.foco();
}

async function finalizar() {
  const btn = document.querySelector("#contenido .btn-primario");
  btn.disabled = true; btn.textContent = "Enviando...";
  const r = await alm.enviar(S, CFG);
  v.limpiar();
  if (r.ok) {
    S.enviado = true; alm.guardar(S); alm.limpiar();
    v.contenido().append(
      v.el("h1", { texto: "Respuestas enviadas" }),
      v.el("p", { texto: "Gracias por participar. Ya puede cerrar esta ventana." }),
      v.botones([{ texto: "Volver al menú principal", accion: () => {
        document.body.classList.remove("en-escena");
        menu(); v.foco();
      } }])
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

// Hay partida a medias cuando quedan respuestas guardadas en este navegador y
// todavia no se han enviado.
const hayPartida = () => !S.enviado && Object.keys(S.respuestas || {}).length > 0;

// Retomar no es volver al principio. Se deduce la sala por los objetos que ya
// estan hechos, y dentro de la sala, cuantos tramos de items se han repartido. Si
// se corto a mitad de un objeto, lo devuelve: se sigue por su pregunta pendiente, o
// se podria abrir otro y saltarse el orden.
function retomar() {
  const claves = SALAS();
  iSala = 0;
  while (iSala < claves.length && objetosCompletados(GUION.salas[claves[iSala]])) iSala++;
  if (iSala >= claves.length) { iSala = claves.length - 1; fase = "cierre"; return; }
  tramoPendiente = salaActual().objetos
    .filter(o => o.accion === "items" && S.tramoDeObjeto[o.id] != null)
    .reduce((n, o) => n + o.pantallas, 0);
  fase = "sala";
  describiendo = entraDescribiendo();
  return salaActual().objetos.find(o => o.accion === "items" && S.tramoDeObjeto[o.id] != null && !S.objetos_hechos.includes(o.id));
}

function empezarDeNuevo() {
  ini.pedirConsentimiento(CFG, () => {
    alm.limpiar();
    // Los ajustes son de la persona, no de la partida: si se eligio sonido o
    // letra grande en la puerta, siguen puestos y quedan registrados.
    const ajustes = S.ajustes;
    S = alm.nuevaSesion(idParticipante(CFG));
    S.ajustes = ajustes || {};
    tIni = {}; tAntes = {}; tOpcionales = 0;
    S.objetos_hechos = []; S.objetos_con_items = [];
    S.orden_objetos = []; S.salas_vistas = []; S.tramoDeObjeto = {};
    iSala = 0; tramoPendiente = 0; objetoActivo = null; mensajes = null; iMensaje = 0;
    slide = 0;
    fase = "intro";
    pintar();
  });
}

// El aviso de sonido abre la sesion. Su boton es ademas el gesto que el
// navegador exige para dejar sonar nada, asi que el video entra con sonido en
// cuanto se pulsa, sin que haya que pedirlo otra vez.
function aviso() {
  ini.pintarAviso({
    onEntrar: conSonido => {
      esc.gestoHecho();
      esc.sonido(conSonido);
      // La narracion sigue a lo que se ha elegido en la puerta.
      //
      // Nacia apagada, y el motivo era bueno: a quien usa lector de pantalla
      // no se le puede soltar una segunda voz encima sin avisar. Pero apagada
      // significa que casi nadie la oye, porque casi nadie abre el panel de
      // accesibilidad, y entonces la narracion no existe como parte de la
      // experiencia. Las dos cosas se arreglan preguntandolo en la puerta, que
      // es lo que esta pantalla ya hacia: la eleccion es explicita, se toma
      // antes de que suene nada, dice que el sonido incluye la voz, y el boton
      // de entrar sin sonido esta al lado y no escondido en un menu.
      S.ajustes = { ...S.ajustes, sonidoInicial: conSonido, audio: conSonido };
      alm.guardar(S);
      const cb = document.getElementById("aj-audio");
      if (cb) cb.checked = conSonido;
      voz.ajustar({ audio: conSonido, volumen: (S.ajustes.volumen ?? 0.8) });
      fase = "inicio";
      pintar();
    }
  });
  v.progreso("");
}

function menu() {
  fase = "inicio";
  document.body.dataset.fase = "inicio";
  ini.pintarInicio({
    onJugar: empezarDeNuevo,
    onContinuar: hayPartida() ? () => {
      const aMedias = retomar();
      if (!aMedias) return pintar();
      document.body.dataset.fase = "juego";
      empezarPreguntas(aMedias);
    } : null,
    onComoSeJuega: () => ini.pintarComoSeJuega(menu),
    onCreditos: () => ini.pintarCreditos(CFG, menu),
    onAjustes: abrirAjustes
  });
  v.progreso("");
}

function pintar() {
  if (fase === "aviso")  return aviso();
  if (fase === "inicio") return menu();
  if (fase === "intro") { document.body.dataset.fase = "intro"; return pintarIntro(); }
  document.body.dataset.fase = "juego";
  if (fase === "apertura") return pintarApertura();
  if (fase === "cierre")   { esc.negro(); document.body.classList.remove("en-escena"); return pintarCierre(); }
  if (fase === "resultado"){ esc.negro(); document.body.classList.remove("en-escena"); return pintarResultado(); }
  return pintarSala();
}

// --- Ajustes de accesibilidad: alcanzables en cualquier momento ---
let abrirAjustes = () => {};

function ajustes() {
  const d = document.getElementById("ajustes");
  const btn = document.getElementById("btn-ajustes");
  abrirAjustes = () => { d.showModal(); btn.setAttribute("aria-expanded", "true"); };
  btn.onclick = abrirAjustes;
  document.getElementById("aj-cerrar").onclick = () => { d.close(); btn.setAttribute("aria-expanded", "false"); };
  const aplica = () => {
    const t = document.getElementById("aj-texto").value;
    const c = document.getElementById("aj-contraste").checked;
    const m = document.getElementById("aj-movimiento").checked;
    const a = document.getElementById("aj-audio").checked;
    const desc = document.getElementById("aj-descripcion").checked;
    const solo = document.getElementById("aj-avance").checked;
    // El control de volumen estaba en el HTML desde el principio y no lo leia
    // nadie: movias el mando y no pasaba nada.
    const vol = Number(document.getElementById("aj-volumen").value) / 100;
    voz.ajustar({ audio: a, volumen: vol });
    sfx.ajustar({ volumen: vol });
    document.documentElement.dataset.texto = t;
    document.documentElement.dataset.contraste = c ? "alto" : "normal";
    // El video del menu solo vuelve si se esta en el menu. Tocar un ajuste en
    // mitad de una pregunta no puede cambiar lo que se ve detras.
    if (["sala", "apertura", "cierre", "resultado"].includes(fase)) esc.reducirMovimiento(m);
    else ini.fondo(CFG, m);
    S.ajustes = { texto: t, contraste: c, movimiento: m, audio: a, descripcion: desc, avance: solo,
                  volumen: vol, cambios: (S.ajustes.cambios || 0) + 1 };
    alm.guardar(S);
    // Si se enciende estando dentro de un modulo, se describe ya, sin esperar
    // al siguiente: quien lo activa es porque lo necesita ahora.
    if (fase === "sala" && !objetoActivo) { describiendo = desc; pintar(); }
  };
  // Al retomar una partida, los controles tienen que enseñar lo que se eligio,
  // no sus valores de fabrica: si alguien apago la voz y vuelve al dia
  // siguiente, el panel diria que esta encendida y la voz seguiria callada.
  const g = S.ajustes || {};
  if (g.texto) document.getElementById("aj-texto").value = g.texto;
  document.getElementById("aj-contraste").checked = !!g.contraste;
  document.getElementById("aj-movimiento").checked = !!g.movimiento;
  document.getElementById("aj-audio").checked = !!g.audio;
  document.getElementById("aj-descripcion").checked = !!g.descripcion;
  document.getElementById("aj-avance").checked = g.avance !== false;
  if (g.volumen != null) document.getElementById("aj-volumen").value = Math.round(g.volumen * 100);
  voz.ajustar({ audio: !!g.audio, volumen: g.volumen ?? 0.8 });

  for (const id of ["aj-texto", "aj-contraste", "aj-movimiento", "aj-audio", "aj-volumen", "aj-descripcion", "aj-avance"])
    document.getElementById(id).addEventListener("change", aplica);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches)
    document.getElementById("aj-movimiento").checked = true;
}

(async function inicio() {
  try {
    ({ config: CFG, banco: BANCO, guion: GUION, planos: PLANOS, puzles: PUZLES } = await cargar());
  } catch (e) {
    v.contenido().append(v.el("h1", { texto: "No se ha podido iniciar" }),
                         v.el("pre", { class: "error", texto: e.message }));
    return;
  }
  // La narracion: manifiesto y firmas de los textos. Si no hay archivos, esto
  // no falla ni avisa, simplemente no suena. El texto sigue en pantalla.
  await voz.cargar();
  voz.firmar(textosLocutables());
  await sfx.cargarInventario();
  sfx.precargar();

  const pid = idParticipante(CFG);
  S = alm.recuperar() || alm.nuevaSesion(pid);
  S.objetos_hechos ||= []; S.objetos_con_items ||= [];
  S.orden_objetos ||= []; S.salas_vistas ||= []; S.tramoDeObjeto ||= {};
  ajustes();
  esc.reducirMovimiento(document.getElementById("aj-movimiento").checked);
  esc.medirMarco();
  esc.elegirCalidad().then(() => esc.precargarVideo(PLANOS?.salas?.[GUION.salas[SALAS()[0]]?.plano]?.despertar));
  window.addEventListener("resize", esc.medirMarco);
  // El menu se ve SIEMPRE. Si habia una sesion a medias, se retoma desde ahi
  // con el boton "Continuar", pero nunca se entra al juego sin pasar por la
  // puerta: saltarsela fue lo que hizo creer que la pantalla de inicio no
  // funcionaba.
  pintar();
})();
