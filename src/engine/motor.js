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

let CFG, BANCO, GUION, PUNTOS, S;
let tIni = {}, tOpcionales = 0;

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
// Lo que la IA dice al llegar a una sala por haber cruzado andando. Se consume
// al pintar la sala: es de un viaje, no un estado de la sala.
let dichoAlLlegar = null;
let presentando = false;
let objetoActivo = null; // objeto cuyas preguntas se están respondiendo
let pantallaObjeto = 0;  // pantalla dentro de ese objeto
let iItem = 0;           // pregunta dentro del objeto, cuando van de una en una

const salaActual = () => GUION.salas[SALAS()[iSala]];

// El fondo de la escena es el render de Unity de la sala en la que se esta.
// Mientras una sala no tenga render, se queda en negro: mejor nada que la
// imagen de otro sitio.
// El pasillo por el que se sale de un modulo. Mismo render, otro encuadre:
// assets/render/criogenizacion.webp -> assets/render/criogenizacion__transito.webp
function transitoDe(sala) {
  const f = sala?.fondo;
  return f ? f.replace(/\.webp$/, "__transito.webp") : null;
}

// Donde esta plantado el jugador dentro del modulo.
//
// Hasta ahora cada modulo se veia desde un unico sitio, siempre el mismo, y
// eso hace que la sala se lea como un decorado: uno va a un objeto, vuelve, y
// el plano es exactamente el de antes. Se cambia de puesto al terminar con un
// objeto, asi que la sala se ve distinta cada vez que se vuelve a ella.
//
// Vive en la sesion, no en una variable suelta, para que al retomar una
// partida el jugador siga donde estaba y no reaparezca en la puerta.
function puestosDeSala() {
  const s = salaActual();
  return (PUNTOS?.salas && s?.plano) ? PUNTOS.salas[s.plano] : null;
}

function iPuesto() {
  const s = salaActual();
  const n = puestosDeSala()?.puestos?.length || 1;
  return ((S.puestos?.[s?.numero] || 0) % n + n) % n;
}

function cambiarDePuesto() {
  const s = salaActual();
  const n = puestosDeSala()?.puestos?.length || 1;
  if (n < 2 || !s) return;
  S.puestos = { ...(S.puestos || {}), [s.numero]: (iPuesto() + 1) % n };
  alm.guardar(S);
}

// Los puntos interactuables del plano, desde donde esta el jugador.
function puntosDeSala() {
  return puestosDeSala()?.puestos?.[iPuesto()] || null;
}

// El render del modulo desde donde esta el jugador.
function fondoDePuesto() {
  const f = puestosDeSala()?.fondos;
  return (f && f[iPuesto()]) || salaActual()?.fondo || null;
}

// Con plano, el render va dentro de la sala y no de fondo: si estuviera en los
// dos sitios se veria la misma imagen dos veces y los puntos no cuadrarian,
// porque el fondo recorta y el plano no.
// La descripcion de la sala. La corta va de alt del render; la larga se pide
// con un boton que esta para todo el mundo, no escondido para lectores de
// pantalla: esconderlo seria dar a unos lo que no tienen otros, que es la
// asimetria que ya quitamos de los rotulos.
function descripcionDe(sala) {
  const d = sala?.descripcion;
  if (!d) return { corta: "", larga: "" };
  return typeof d === "string" ? { corta: d, larga: d } : d;
}

function fondoDeSala() {
  esc.imagen(fondoDePuesto(), descripcionDe(salaActual()).corta);
}

function responder(id, valor) {
  S.respuestas[id] = valor;
  S.tiempos[id] = Date.now() - (tIni[id] || Date.now());
  alm.guardar(S);
  // Acotado al contenido: fuera de el hay otro .btn-primario, el de aceptar el
  // consentimiento, y un querySelector suelto lo alcanza cuando la pantalla de
  // turno no tiene boton propio.
  const btn = document.querySelector("#contenido .btn-primario");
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
  const s = salaActual();
  const idx = S.tramoDeObjeto[objetoActivo.id] + pantallaObjeto;
  const [a, z] = s.tramos[idx];
  return bloque(s.bloque).items.slice(a, z);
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

function entrarEnLaNave() {
  slide = 0;
  fase = "apertura";
  pintar();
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

function pintarSala() {
  sfx.silencio(false);
  const s = salaActual();
  fondoDeSala();
  const listo = objetosCompletados(s);
  const primeraVez = !S.salas_vistas.includes(s.numero);
  // La sala no se da por vista mientras se esta describiendo. Si se diera, al
  // cerrar la descripcion la narrativa de entrada ya estaria consumida y la
  // banda saldria vacia: quien activa la descripcion se quedaria sin lo que
  // dice la IA, que es justo el fallo que esto venia a arreglar.
  if (primeraVez && !describiendo) { S.salas_vistas.push(s.numero); alm.guardar(S); }

  v.limpiar();
  const c = v.contenido();
  c.append(v.el("h1", { class: "sala-titulo", texto: s.nombre }));
  // Lo que la IA decia en la pantalla de transito se dice aqui cuando se ha
  // llegado andando, delante de lo que dice al entrar.
  const alLlegar = dichoAlLlegar ? [dichoAlLlegar] : [];
  dichoAlLlegar = null;
  const dicho = primeraVez ? [...alLlegar, ...s.entrada]
              : alLlegar.length ? alLlegar
              : listo ? [{ texto: "Verificación de este módulo completada." }] : null;
  // Solo suena lo que dice la IA la primera vez. El recordatorio de "modulo
  // completado" no se locuta porque no esta grabado: no es narrativa, es
  // estado, y se genera en el motor.
  if (primeraVez && !describiendo) voz.decirVarias(dicho);

  const objetos = s.objetos.map(o => ({
    ...o,
    // La salida no se habilita hasta terminar las preguntas de la sala.
    desactivado: o.accion === "avanzar" && !listo,
    hecho: S.objetos_hechos.includes(o.id) || S.contenidos_abiertos.includes(o.contenido)
  }));
  const puntos = puntosDeSala();
  document.body.classList.toggle("en-escena", !!puntos);
  const desc = descripcionDe(s);
  if (puntos) {
    esc.luz("ambiente", 0.5, 0.42);
    if (!esc.sinMovimiento())
      for (const q of Object.values(puntos)) {
        esc.precargar(q?.pasos); esc.precargar(q?.abre);
        // El clip del recorrido pesa unos 100 KB y tiene que empezar en cuanto
        // se pulsa: si se baja en ese momento, se ve el paron justo donde el
        // juego promete movimiento.
        esc.precargarVideo(q?.video);
      }
    c.append(v.puntosDelPlano(objetos, puntos, elegir));
    // El boton existe solo con el ajuste encendido. A quien ve el plano no le
    // aporta nada y le alarga la partida; a quien no lo ve, le hace falta desde
    // el primer modulo. Ver docs/00-accesibilidad.md.
    const quiereDesc = !!document.getElementById("aj-descripcion")?.checked;
    const describir = (desc.larga && quiereDesc)
      ? v.botones([{ texto: describiendo ? "Continuar" : "Describir el módulo",
                     accion: () => { describiendo = !describiendo; pintar(); } }])
      : null;
    const lineas = describiendo ? [{ texto: desc.larga }] : (dicho || []);
    if (lineas.length || describir)
      c.append(v.banda(lineas, describiendo ? "Descripción del módulo" : "IA de a bordo", describir));
  } else {
    if (dicho) c.append(v.dialogoIA(dicho));
    c.append(v.objetosDeSala(objetos, elegir));
  }
  v.progreso(`Módulo ${s.numero} de ${SALAS().length}`);
  v.foco();

  function elegir(o) {
    S.orden_objetos.push({ sala: s.numero, objeto: o.id, t: Date.now() });
    alm.guardar(S);
    // Primero se va hasta el objeto, y despues se interactua. El desplazamiento
    // es lo que convierte esto en un sitio por el que uno se mueve y no en un
    // menu con fondo.
    viajarA(o, () => {
      if (o.accion === "avanzar") return cruzarAlSiguiente(o);
      if (o.accion === "items")  return abrirItems(o);
      return abrirContenido(o);
    });
  }
}

// El viaje: el plano se acerca al punto pulsado y, al llegar, se cambia de
// pantalla. Con movimiento reducido no hay viaje, se llega y ya: el requisito
// vestibular manda sobre el efecto.
function viajarA(o, alLlegar) {
  const p = puntosDeSala()?.[o.id];
  if (!p || esc.sinMovimiento()) return alLlegar();
  document.querySelector(".capa-puntos")?.classList.add("yendo");
  // Tres escalones, de mejor a peor, para que ninguna pieza que falte deje al
  // participante sin poder avanzar:
  //   1. El clip de 30 fps renderizado en Unity desde donde esta plantado.
  //   2. Los fotogramas sueltos, si quedara alguno de la tuberia vieja.
  //   3. El acercamiento por CSS, que no necesita ningun archivo.
  if (p.video) {
    return esc.recorridoEnVideo(p.video, alLlegar, { fin: p.cerca });
  }
  if (p.pasos?.length) return esc.recorrido(p.pasos, p.x, p.y, 620, alLlegar);
  esc.viajar(p.x, p.y);
  setTimeout(alLlegar, 620);
}

// La puerta se abre antes de cruzarla. Sin esto, pulsar la puerta y aparecer
// en el pasillo es teletransportarse: lo que convierte una transicion en un
// gesto es ver moverse la cosa que uno ha tocado.
//
// Si el punto no trae fotogramas de apertura, o el participante ha pedido
// movimiento reducido, se cruza directamente. Ninguna informacion vive aqui.
function abrirPuertaY(o, alSeguir) {
  const p = puntosDeSala()?.[o.id];
  if (!p?.abre?.length || esc.sinMovimiento()) return alSeguir();
  sfx.efecto("puerta");
  esc.secuencia(p.abre, 540, alSeguir);
}

// Cruzar a la sala siguiente, en una sola toma.
//
// Esto eran cuatro cortes seguidos: el clip de acercarse a la puerta, tres
// fotogramas de apertura a cinco imagenes por segundo, una pantalla fija del
// pasillo con un boton "Entrar", y un corte a la sala nueva. Jorge lo describio
// como que "de repente desaparece una escena para aparecer otra", y tenia
// razon: no era falta de fluidez, es que no habia transicion, habia cuatro
// saltos.
//
// Ahora el cruce es un unico clip que arranca justo donde termino el clip de
// acercarse (el primer plano de la puerta), la abre, recorre el pasillo y
// llega al primer puesto de la sala siguiente. Sin boton de por medio: el
// boton era el cuarto corte.
//
// Lo que la IA decia al cruzar no se pierde. Se dice al llegar, en la banda de
// la sala nueva, junto a lo que ya dice al entrar.
//
// Sin clip, o con movimiento reducido, se mantiene el camino de antes: la
// pantalla de transito con su boton. Quien pide movimiento reducido lo pide
// por mareo, y un travelling de cinco segundos es exactamente lo que no debe
// recibir.
// Mientras se cruza no se admite otro clic. Sin esto, la salida sigue en el
// DOM detras del video y un segundo clic vuelve a entrar aqui: se encadenan
// dos avances y el participante se salta un modulo entero, o sea un
// instrumento completo. No es un problema de estetica, es un agujero en los
// datos. Lo encontro la auditoria del 1 de diciembre, que al recorrer el juego
// se salto la sala comun sin que nada fallara a la vista.
let cruzando = false;

function cruzarAlSiguiente(o) {
  if (cruzando) return;
  const cruce = puestosDeSala()?.cruce;
  if (!cruce || esc.sinMovimiento()) return abrirPuertaY(o, avanzarSala);
  cruzando = true;
  sfx.efecto("puerta");
  const siguiente = SALAS()[iSala + 1];
  const llegada = (siguiente?.plano && PUNTOS?.salas?.[siguiente.plano]?.fondos?.[0])
                  || siguiente?.fondo || null;
  esc.recorridoEnVideo(cruce, () => {
    cruzando = false;
    dichoAlLlegar = siguiente?.transito || null;
    avanzarSala({ directo: true });
  }, { fin: llegada });
}

// La vuelta del objeto al modulo, en dos tramos encadenados.
//
// Antes esto era un corte seco: se cerraba el objeto, la imagen cambiaba de
// golpe, y encima cambiaba el puesto, asi que saltaban dos cosas a la vez.
// Jorge lo describio como que "se congelan los frames". No era congelacion,
// era que no habia nada entre las dos imagenes.
//
// Ahora: primero el camino de ida reproducido al reves (uno se retira de lo
// que estaba mirando), y despues el traslado al otro puesto. Ninguno de los
// dos hace falta que exista: si falta cualquiera se sigue, y lo peor que pasa
// es que vuelve el corte de antes.
//
// La vuelta se reproduce mas deprisa que la ida. Uno se acerca a mirar algo
// despacio y se retira de un paso, y ademas recorta medio segundo por objeto,
// que por diecinueve objetos son diez segundos de partida.
const VUELTA_MAS_RAPIDA = 1.35;

function vueltaDe(o) {
  const v = puntosDeSala()?.[o?.id]?.video;
  return v ? v.replace(/\.mp4$/, "__vuelta.mp4") : null;
}

function trasladoAlSiguiente() {
  const n = puestosDeSala()?.puestos?.length || 1;
  if (n < 2) return null;
  return puestosDeSala()?.traslados?.[`${iPuesto()}-${(iPuesto() + 1) % n}`] || null;
}

function volverAlModulo(o, alFinal) {
  const vuelta = vueltaDe(o);
  const seguir = () => {
    const traslado = trasladoAlSiguiente();
    const destino = () => { cambiarDePuesto(); alFinal(); };
    if (!traslado || esc.sinMovimiento()) return destino();
    // El traslado termina en el plano general del OTRO puesto, que es donde
    // se queda el jugador: hay que decirselo para que el relevo no parpadee.
    const n = puestosDeSala()?.puestos?.length || 1;
    const fin = puestosDeSala()?.fondos?.[(iPuesto() + 1) % n] || null;
    esc.recorridoEnVideo(traslado, destino, { fin });
  };
  if (!vuelta || esc.sinMovimiento()) return seguir();
  esc.recorridoEnVideo(vuelta, seguir,
                       { velocidad: VUELTA_MAS_RAPIDA, fin: fondoDePuesto() });
}

// El plano corto del objeto en el que se esta, si lo hay.
function cercaDe(o) {
  const p = puntosDeSala()?.[o?.id];
  return p?.cerca || null;
}

function abrirItems(o) {
  objetoActivo = o;
  pantallaObjeto = 0;
  iItem = 0;
  presentando = !!o.intro;
  if (S.tramoDeObjeto[o.id] == null) {
    // Toma el siguiente tramo sin consumir: el orden lo fija el instrumento,
    // no la elección del participante.
    S.tramoDeObjeto[o.id] = tramoPendiente;
    tramoPendiente += o.pantallas;
    S.objetos_con_items.push(o.id);
    alm.guardar(S);
  }
  pintarPantallaItems();
}

function pintarPantallaItems() {
  const s = salaActual();
  const o = objetoActivo;
  const b = bloque(s.bloque);
  // escalaItem, no esc: esc es el modulo de la escena y aqui se usa.
  const escalaItem = s.escala ? BANCO.escalas[s.escala] : null;
  const items = itemsDePantalla();

  const cerca = cercaDe(o);
  esc.imagen(cerca || s.fondo || null);
  if (presentando && cerca) esc.luz("llegada", 0.5, 0.5); else esc.apagarLuz();
  document.body.classList.toggle("en-escena", !!cerca);
  v.limpiar();
  const c = v.contenido();
  const dentro = [];

  // Pantalla de presentacion: solo lo que el objeto cuenta, y un boton.
  if (presentando) {
    // Los botones sueltos, sin panel de consola: un panel con el nombre del
    // objeto y nada dentro salvo dos botones se ve hueco, y la consola es
    // para lo que se responde, no para lo que se lee.
    dentro.push(v.dialogoIA([o.intro]));
    // Y lo que el objeto le remueve, que es lo que enlaza con las preguntas.
    // Hasta ahora del objeto se saltaba al banco de items sin nada en medio:
    // la descripcion no llevaba a ninguna parte y las preguntas aparecian
    // porque si. No se narra: la voz es solo de la IA y esto lo piensa quien
    // juega. No lo dice nadie de a bordo.
    if (o.puente) dentro.push(v.pensamiento(o.puente.texto || o.puente));
    sfx.silencio(false);
    // Cada objeto suena a lo que es. No es adorno: si todo suena igual, el
    // jugador aprende que el sonido significa "he pulsado"; si cada cosa suena
    // a lo suyo, aprende que significa "he abierto una taquilla". Si a un
    // objeto le faltara su sonido, queda el generico y no se nota un agujero.
    sfx.efecto("obj-" + o.id, { respaldo: "objeto" });
    voz.decir(o.intro);
    dentro.push(v.botones([{
      texto: "Responder preguntas", primario: true,
      accion: () => { presentando = false; pintarPantallaItems(); }
    }, {
      texto: "Volver al módulo",
      accion: () => { presentando = false; objetoActivo = null; pintar(); }
    }]));
    c.append(v.flotante(dentro));
    v.foco();
    return;
  }

  // Detras de una pantalla de items no suena nada. Donde se mide, no se decora.
  voz.callar();
  sfx.silencio(true);

  // Pantalla de preguntas: las instrucciones van aqui, pegadas a los items,
  // que es donde estan en el formulario en papel. Ver docs/01-instrumentos.md.
  // Con las preguntas de una en una la instruccion va en todas: en el
  // cuestionario en papel encabeza la pagina y se tiene delante mientras se
  // responde. Ensenarla solo en la primera dejaria sin marco de respuesta a
  // las otras nueve, que no es la misma prueba.
  if (pantallaObjeto === 0 || unoPorPantalla()) {
    // Lo que dice la IA va en su consola; lo que es del instrumento, no.
    // "Nunca en boca de la IA" (docs/01-instrumentos.md): hasta hoy estaba en
    // la pantalla correcta pero dentro del marco rotulado "IA de a bordo", o
    // sea atribuida a un personaje. En la condicion de control la misma
    // instruccion es texto del cuestionario y nada mas, y esa diferencia de
    // atribucion es justo la clase de cosa que este estudio existe para no
    // tener. El dato que decide es "origen", que ya lo traia el guion.
    const esDelInstrumento = x => x && x.origen === "instrumento";
    const suyas = [o.instruccion, o.instruccion_instrumento].filter(x => x && !esDelInstrumento(x));
    const delInstrumento = [o.instruccion, o.instruccion_instrumento].filter(esDelInstrumento);
    if (suyas.length) dentro.push(v.dialogoIA(suyas));
    for (const x of delInstrumento) dentro.push(v.instruccionInstrumento(x.texto));
  }

  const form = v.el("form", { novalidate: "" });
  form.addEventListener("submit", e => e.preventDefault());
  for (const it of items) {
    tIni[it.id] = Date.now();
    // Si el identificador vino en el enlace, se enseña y no se vuelve a pedir:
    // escribir 24 caracteres a mano es una fuente de erratas justo en el campo
    // que une cada respuesta con su participante.
    let item = it;
    if (it.clave === "prolific_id" && S.participante) {
      // Se rellena al llegar a la ficha, no al cargar: si se rellenase antes,
      // el menu creeria que hay una partida empezada y ofreceria continuar.
      if (!S.respuestas[it.id]) { S.respuestas[it.id] = S.participante; alm.guardar(S); }
      item = { ...it, soloLectura: true, ayuda: "Viene de su enlace. No hace falta escribirlo." };
    }
    form.append(escalaItem
      ? v.itemLikert(item, escalaItem, b.raiz, S.respuestas[item.id], responder)
      : v.itemFicha(item, S.respuestas[item.id], responder));
  }

  const total = unoPorPantalla() ? itemsDelObjeto().length : 0;
  const quedan = unoPorPantalla()
    ? iItem + 1 < total
    : pantallaObjeto + 1 < o.pantallas;

  dentro.push(v.panelConsola(o.etiqueta, [form, v.botones([{
    texto: quedan ? "Siguiente" : "Volver al módulo",
    primario: true, desactivado: !pantallaCompleta(),
    accion: () => {
      if (!pantallaCompleta()) return;
      if (unoPorPantalla()) {
        if (quedan) { iItem++; return pintarPantallaItems(); }
      } else {
        pantallaObjeto++;
        if (pantallaObjeto < o.pantallas) return pintarPantallaItems();
      }
      if (!S.objetos_hechos.includes(o.id)) S.objetos_hechos.push(o.id);
      presentando = false;
      alm.guardar(S);
      anunciarHito(salaActual().bloque);
      // Se retira del objeto y camina al otro puesto; cambiarDePuesto() va
      // dentro, al final, para que el traslado salga de donde se estaba.
      volverAlModulo(o, () => { objetoActivo = null; pintarSala(); });
    }
  }])]));
  c.append(v.flotante(dentro));

  if (unoPorPantalla()) v.progreso(`${o.etiqueta} · pregunta ${iItem + 1} de ${total}`);
  else if (o.pantallas > 1) v.progreso(`${o.etiqueta} · parte ${pantallaObjeto + 1} de ${o.pantallas}`);
  v.foco();
}

function abrirContenido(o) {
  const t0 = Date.now();
  const cont = GUION.contenidos_opcionales[o.contenido];
  if (!S.contenidos_abiertos.includes(o.contenido)) S.contenidos_abiertos.push(o.contenido);
  alm.guardar(S);
  const cerca = cercaDe(o);
  esc.imagen(cerca || salaActual().fondo || null);
  if (cerca) esc.luz("llegada", 0.5, 0.5); else esc.apagarLuz();
  document.body.classList.toggle("en-escena", !!cerca);
  // El sonido del objeto suena tambien aqui. Estaba solo en la rama de los
  // objetos que presentan su historia antes de preguntar, asi que los ocho que
  // solo se leen (diarios, ventana, muestras, pertenencias, capsulas, mesa) se
  // abrian en silencio: se pulsaba una cosa y no respondia.
  sfx.silencio(false);
  sfx.efecto("obj-" + o.id, { respaldo: "objeto" });

  // Esto NO lo locuta la voz del juego. Un diario, una ficha o un registro son
  // documentos que el jugador lee; no los esta diciendo la IA. Quien no pueda
  // leerlos los oye con su lector de pantalla, igual que la descripcion del
  // modulo y por el mismo motivo. Se locuto por error el 1 de diciembre y lo
  // corrigio Jorge al oirlo.
  voz.callar();
  v.limpiar();
  v.contenido().append(
    v.consolaFlotante(cont.titulo, [
    v.el("h2", { texto: cont.titulo }),
    v.el("p", { texto: cont.texto }),
    v.botones([{ texto: "Volver al módulo", primario: true, accion: () => {
      tOpcionales += Date.now() - t0;
      S.tiempo_en_opcionales_ms = tOpcionales;
      S.n_contenidos_abiertos = S.contenidos_abiertos.length;
      alm.guardar(S);
      volverAlModulo(o, pintarSala);
    }}])
    ])
  );
  v.foco();
}

function anunciarHito(bloqueId) {
  const h = (GUION.progreso?.hitos || []).find(x => x.tras === bloqueId);
  const s = salaActual();
  if (!h || !objetosCompletados(s)) return;
  v.progreso(h.texto);
  v.anunciar(h.texto);
}

function avanzarSala(op = {}) {
  const dejando = salaActual();
  iSala++;
  describiendo = entraDescribiendo();
  tramoPendiente = 0;
  if (iSala >= SALAS().length) { fase = "cierre"; return pintar(); }
  // Se ha llegado andando: la sala ya esta en pantalla al acabar el clip, y
  // meter aqui una pantalla con un boton seria volver a cortar el camino.
  if (op.directo) { fondoDeSala(); return pintar(); }
  // Tránsito explícito: sin él, cruzar la puerta es saltar de una imagen a otra
  // y no se percibe que uno se ha movido de sitio. Lo que se ve es el pasillo
  // del módulo del que se sale, no el destino: el destino se enseña al llegar.
  const s = salaActual();
  if (!s.transito) { fondoDeSala(); return pintar(); }
  const pasillo = transitoDe(dejando);
  esc.imagen(pasillo || s.fondo || null);
  document.body.classList.toggle("en-escena", !!pasillo);
  v.limpiar();
  v.contenido().append(
    v.el("h1", { class: "destino", texto: s.nombre }),
    v.banda([s.transito], "IA de a bordo",
      v.botones([{ texto: "Entrar", primario: true, accion: pintar }]))
  );
  voz.decir(s.transito);
  v.progreso(`Módulo ${s.numero} de 4`);
  v.anunciar(`Entrando en: ${s.nombre}`);
  v.foco();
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
                 accion: () => { fase = "resultado"; pintar(); } }])
  );
  v.progreso("Verificación completada");
  v.foco();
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

// Hay partida a medias cuando quedan respuestas guardadas en este navegador y
// todavia no se han enviado.
const hayPartida = () => !S.enviado && Object.keys(S.respuestas || {}).length > 0;

// Retomar no es volver al principio. Se deduce la sala por los objetos que ya
// estan hechos, y dentro de la sala, cuantos tramos de items se han repartido.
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
}

function empezarDeNuevo() {
  ini.pedirConsentimiento(CFG, () => {
    alm.limpiar();
    S = alm.nuevaSesion(idParticipante(CFG));
    S.objetos_hechos = []; S.objetos_con_items = [];
    S.orden_objetos = []; S.salas_vistas = []; S.tramoDeObjeto = {};
    iSala = 0; tramoPendiente = 0; objetoActivo = null; pantallaObjeto = 0;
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
    onContinuar: hayPartida() ? () => { retomar(); pintar(); } : null,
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
    // El control de volumen estaba en el HTML desde el principio y no lo leia
    // nadie: movias el mando y no pasaba nada.
    const vol = Number(document.getElementById("aj-volumen").value) / 100;
    voz.ajustar({ audio: a, volumen: vol });
    sfx.ajustar({ volumen: vol });
    document.documentElement.dataset.texto = t;
    document.documentElement.dataset.contraste = c ? "alto" : "normal";
    ini.fondo(CFG, m);
    S.ajustes = { texto: t, contraste: c, movimiento: m, audio: a, descripcion: desc,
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
  if (g.volumen != null) document.getElementById("aj-volumen").value = Math.round(g.volumen * 100);
  voz.ajustar({ audio: !!g.audio, volumen: g.volumen ?? 0.8 });

  for (const id of ["aj-texto", "aj-contraste", "aj-movimiento", "aj-audio", "aj-volumen", "aj-descripcion"])
    document.getElementById(id).addEventListener("change", aplica);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches)
    document.getElementById("aj-movimiento").checked = true;
}

(async function inicio() {
  try {
    ({ config: CFG, banco: BANCO, guion: GUION, puntos: PUNTOS } = await cargar());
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
  // El menu se ve SIEMPRE. Si habia una sesion a medias, se retoma desde ahi
  // con el boton "Continuar", pero nunca se entra al juego sin pasar por la
  // puerta: saltarsela fue lo que hizo creer que la pantalla de inicio no
  // funcionaba.
  pintar();
})();
