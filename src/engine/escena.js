// La escena es el fondo del juego. En el menu es el video en bucle, con su
// audio, igual que en VASSIP: el sonido es la mitad de lo que hace que arrancar
// el juego parezca arrancar un juego. Dentro de la nave es el render de la sala
// en la que esta el participante.
//
// Esta capa es decoracion y solo decoracion. Va detras de todo, esta oculta a
// los lectores de pantalla y el velo garantiza el contraste del texto encima.
// Nada de lo que se mide depende de ella.

const VIDEO   = "assets/video/inicio.mp4";
// El sonido NO sale del video. El mainmenu.mp4 de VASSIP trae una pista de
// audio vacia, de -91 dB, y la musica la ponia un AudioSource aparte con
// Audio/music.mp3. Aqui igual: un elemento de audio propio.
const CLAVE   = "gra2.sonido";
const VOLUMEN = 0.55;

const $ = id => document.getElementById(id);
let reducido = false;
let fundido = null;

export function reducirMovimiento(si) { reducido = !!si; }

export function sinMovimiento() {
  return reducido || (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
}

export function quiereSonido() {
  try { return localStorage.getItem(CLAVE) !== "no"; } catch { return true; }
}
function recordar(si) {
  try { localStorage.setItem(CLAVE, si ? "si" : "no"); } catch {}
}

// Hay navegadores en los que play() no devuelve promesa. Se normaliza aqui
// para que una excepcion de reproduccion nunca tumbe el dibujado.
function reproducir(v) {
  try { return Promise.resolve(v.play?.()); } catch (e) { return Promise.reject(e); }
}

const musica = () => $("musica");

export function sonando() {
  const m = musica();
  return !!m && !m.paused && !m.muted && m.volume > 0.01;
}

// Los navegadores solo dejan sonar un video despues de que la persona haya
// tocado la pagina. Asi que esto falla la primera vez y no pasa nada: el boton
// de sonido del menu vuelve a pedirlo, y entonces ya hay gesto y suena.
export async function sonido(si) {
  const m = musica();
  recordar(si);
  if (!m) return false;
  if (!si) { bajar(m); avisar(); return false; }
  if (sinMovimiento()) { avisar(); return false; }
  m.muted = false;
  m.volume = 0;
  try { await reproducir(m); } catch { /* lo resuelve la comprobacion de abajo */ }
  // No basta con mirar si play() ha fallado: hay navegadores que resuelven la
  // promesa y acto seguido pausan. Lo que decide es si esta sonando.
  if (m.paused) { avisar(); return false; }
  subir(m);
  avisar();
  return true;
}

function avisar() {
  try { document.dispatchEvent(new CustomEvent("gra2:sonido")); } catch {}
}

// Los navegadores no dejan sonar nada hasta que la persona toca la pagina. En
// cuanto toca cualquier cosa, incluido el boton de jugar, el sonido entra. Esto
// es lo que hace que suene como sonaba en VASSIP sin pedirle nada a nadie.
let armado = false, huboGesto = false;

// Lo llama el aviso de sonido: su boton ya es el gesto que el navegador pide,
// asi que a partir de ahi se puede sonar sin esperar a nada mas.
export function gestoHecho() { huboGesto = true; }

function alPrimerGesto() {
  if (armado) return;
  armado = true;
  const abrir = () => {
    huboGesto = true;
    document.removeEventListener("pointerdown", abrir, true);
    document.removeEventListener("keydown", abrir, true);
    if (quiereSonido()) sonido(true);
  };
  document.addEventListener("pointerdown", abrir, true);
  document.addEventListener("keydown", abrir, true);
}

function subir(v) {
  clearInterval(fundido);
  fundido = setInterval(() => {
    v.volume = Math.min(VOLUMEN, v.volume + VOLUMEN / 14);
    if (v.volume >= VOLUMEN - 0.001) clearInterval(fundido);
  }, 60);
}

function bajar(v, luegoParar = false) {
  clearInterval(fundido);
  if (v.muted || !v.volume) { v.muted = true; if (luegoParar) v.pause?.(); return; }
  fundido = setInterval(() => {
    v.volume = Math.max(0, v.volume - VOLUMEN / 8);
    if (v.volume <= 0.001) {
      clearInterval(fundido);
      v.muted = true;
      if (luegoParar) v.pause?.();
    }
  }, 50);
}

// --- Lo que se ve ---

// armar: si se queda a la escucha del primer gesto para meter el sonido. En el
// aviso NO se arma, porque el oyente se dispara en la fase de captura y llegaria
// antes que el boton: quien pulsa "entrar sin sonido" oiria un golpe de audio
// justo antes de que se lo quiten.
export function video({ armar = true } = {}) {
  const v = $("video-fondo"), img = $("img-fondo");
  encender();
  if (img) { img.hidden = true; img.removeAttribute("src"); }
  if (!v) return;
  v.hidden = false;
  if (sinMovimiento()) {                      // se queda el poster fijo
    v.removeAttribute("src");
    v.load?.();
    v.muted = true;
    return;
  }
  if (!v.src) { v.src = VIDEO; v.loop = true; }
  // El video va siempre mudo, que ademas es lo unico que un navegador permite
  // reproducir sin gesto. La musica es otro elemento y entra por su cuenta.
  v.muted = true;
  v.volume = 0;
  reproducir(v).catch(() => {});
  // Nada de intentar el sonido aqui: pedirlo en el mismo instante cancela la
  // reproduccion muda y el video se queda en el poster. Se espera al gesto. Si
  // ya ha habido uno antes (volver al menu desde el juego), entra directo.
  if (quiereSonido()) { if (huboGesto) sonido(true); else if (armar) alPrimerGesto(); }
}

// Negro: ni video ni render. Es el estado de la mitad de la introduccion, el
// mismo fundido a negro que hacia VASSIP entre bloques de slides.
// Negro solo de imagen. La musica no se toca: en la introduccion el fundido a
// negro es parte de la narrativa y cortar el sonido ahi se lee como un fallo.
// El paso a negro es un fundido, no un corte. Cortarlo en seco se lee como un
// fallo del video, y en la introduccion es parte de la narrativa.
export function negro() {
  const esc = $("escena");
  if (esc) esc.classList.add("apagada");
}

function encender() {
  const esc = $("escena");
  if (esc) esc.classList.remove("apagada");
}

// Entrar al juego: se va la imagen del menu y con ella la musica, que es del
// menu y de la introduccion, no de la nave.
// La luz de las salas va en el render. Aqui no se mueve ninguna: detras de un
// item, las condiciones de lectura tienen que ser las mismas para todos.
export function apagarLuz() { $("escena")?.querySelector(".luz")?.remove(); }

// --- el paso entre dos vistas ---
//
// Una sala se ve desde un solo sitio. Al pulsar un objeto la camara va hasta
// el sin cortes, y al terminar vuelve por el mismo camino al mismo plano.
//
// La sala se encuadra entera (contain), para que ningun objeto quede fuera de
// la pantalla. Un primer plano la llena, porque ahi el panel tapa un lado. En
// una ventana mas ancha que 16:9 eso son dos tamanos distintos, y pasar de uno
// a otro de golpe seria un salto: por eso el clip crece mientras se reproduce,
// y termina exactamente al tamano de la imagen que lo releva.
export function medirMarco() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const ancho = Math.min(vw, vh * 16 / 9);
  document.documentElement.style.setProperty("--lleno", String(Math.max(1, vw / ancho)));
}

const precargadas = new Map();

export function precargar(lista) {
  try {
    for (const src of lista || []) {
      if (!src || precargadas.has(src)) continue;
      const im = document.createElement("img");
      im.src = src;
      precargadas.set(src, im);
    }
  } catch { /* se juega igual */ }
}

// Los clips van a 2368x1080 y 60 imagenes por segundo. Un equipo que no pueda
// con eso los veria a tirones, que marea mas que verlos con menos detalle: a ese
// se le dan los de assets/salas/ligero, iguales pero a 1578x720 y 30. Los finales
// no tienen version ligera: ya son de 720p.
let ligero = false;
export async function elegirCalidad() {
  try {
    const red = navigator.connection;
    if (red && (red.saveData || /2g|3g/.test(red.effectiveType || ""))) { ligero = true; return ligero; }
    const r = await navigator.mediaCapabilities?.decodingInfo({ type: "file", video: {
      contentType: 'video/mp4; codecs="avc1.640033"', width: 2368, height: 1080, bitrate: 8e6, framerate: 60 } });
    if (r) ligero = !(r.supported && r.smooth);
  } catch { /* sin datos, se queda la buena */ }
  return ligero;
}
// El navegador a veces dice que puede y no puede. Se mira cuantas imagenes ha
// perdido cada clip: si son muchas, los siguientes van en ligero.
function medirCalidad(v) {
  const q = v.getVideoPlaybackQuality?.();
  if (q && q.totalVideoFrames > 40 && q.droppedVideoFrames / q.totalVideoFrames > .2) ligero = true;
}
const segunEquipo = src => ligero && src ? src.replace(/^(assets\/salas\/)((?!final-)[^/]+\.mp4)$/, "$1ligero/$2") : src;

// Los clips se bajan enteros antes de hacer falta, de dos en dos. Antes se
// precargaban con un <video> oculto por clip, y cada uno se quedaba con una
// conexion abierta: con diez en una sala, el trayecto siguiente no llegaba a
// cargar y se saltaba entero (visto el 24 de diciembre).
const precargados = new Map();                 // direccion -> blob: ya listo
const cola = [];
let bajando = 0;

function bajarClips() {
  while (bajando < 2 && cola.length) {
    const src = cola.shift();
    bajando++;
    fetch(src).then(r => r.ok ? r.blob() : Promise.reject(new Error(r.status)))
      .then(b => precargados.set(src, URL.createObjectURL(b)))
      .catch(() => precargados.delete(src))    // se pedira al reproducirlo
      .finally(() => { bajando--; bajarClips(); });
  }
}

// urgente: pasa delante de lo que este esperando.
export function precargarVideo(src, { urgente = false } = {}) {
  src = segunEquipo(src);
  if (!src || sinMovimiento() || typeof fetch !== "function" || typeof URL.createObjectURL !== "function") return;
  const espera = cola.indexOf(src);
  if (espera >= 0 && urgente) cola.unshift(...cola.splice(espera, 1));
  if (precargados.has(src)) return;
  precargados.set(src, null);
  cola[urgente ? "unshift" : "push"](src);
  bajarClips();
}

// Reproduce un clip y deja puesta la imagen en la que termina.
//
//   fin       imagen que queda al acabar, igual al ultimo fotograma
//   cerca     la imagen final es un primer plano
//   crece     "entra" (de sala a primer plano) o "sale" (al reves)
//   sonido    el clip trae su propia pista y la persona ha querido sonido
//   saltar    texto del boton para saltarlo, en los clips largos
//   enTiempo  { segundo, funcion }, o una lista, para lo que pasa durante el clip
export function recorridoEnVideo(src, alTerminar, op = {}) {
  const { fin = null, cerca = false, crece = null, sonido = false, volumen = 1,
          saltar = null, enTiempo = null, velocidad = 1, alt = "" } = op;
  const capa = $("escena");
  if (!capa || !src || sinMovimiento()) { if (fin) imagen(fin, alt, { cerca }); return alTerminar(); }
  encender();
  const v = document.createElement("video");
  v.className = "video-recorrido" + (crece ? " " + crece : "");
  v.muted = !sonido; v.volume = Math.max(0, Math.min(1, volumen));
  v.playsInline = true; v.preload = "auto";
  // Por orden: el que ya esta bajado, el que le toca a este equipo y el bueno.
  const intentos = [...new Set([precargados.get(segunEquipo(src)), segunEquipo(src), src])].filter(Boolean);
  v.src = intentos.shift();
  let boton = null, red = null, hecho = false;

  const acabar = () => {
    if (hecho) return;                       // una sola vez, pase lo que pase
    hecho = true;
    medirCalidad(v);
    clearInterval(red);
    boton?.remove();
    const img = $("img-fondo");
    let soltado = false;
    const soltar = () => {
      if (soltado) return;                   // "load" y la red de abajo no se suman
      soltado = true;
      v.pause(); v.remove();
      alTerminar();
    };
    if (!fin || !img) return soltar();
    // Primero se pone debajo la imagen final y solo despues se quita el clip.
    imagen(fin, alt, { cerca });
    if (img.complete && img.naturalWidth) return requestAnimationFrame(() => requestAnimationFrame(soltar));
    img.addEventListener("load", soltar, { once: true });
    img.addEventListener("error", soltar, { once: true });
    setTimeout(soltar, 1500);
  };

  v.addEventListener("ended", acabar, { once: true });
  const otro = () => {
    if (hecho) return;
    if (!intentos.length) return acabar();
    v.src = intentos.shift(); andar();
  };
  v.addEventListener("error", otro);
  const citas = [].concat(enTiempo || []).map(c => ({ ...c }));
  if (citas.length) v.addEventListener("timeupdate", () => {
    for (const c of citas) if (!c.hecha && v.currentTime >= c.segundo) { c.hecha = true; c.funcion(); }
  });
  // Red de seguridad: si el clip lleva ocho segundos sin avanzar, se sigue sin el
  // y los siguientes van en ligero. Mientras avance, aunque sea a ratos, se espera.
  let ultimo = -1, visto = Date.now();
  red = setInterval(() => {
    if (v.currentTime !== ultimo) { ultimo = v.currentTime; visto = Date.now(); }
    else if (Date.now() - visto > 8000) { ligero = true; acabar(); }
  }, 500);
  v.addEventListener("loadedmetadata", () => {
    if (!hecho && isFinite(v.duration) && v.duration > 0) v.style.setProperty("--dura", v.duration * 1000 / velocidad + "ms");
  });
  capa.append(v);
  if (saltar) {
    boton = document.createElement("button");
    boton.type = "button"; boton.className = "btn btn-saltar"; boton.textContent = saltar;
    boton.onclick = acabar;
    document.body.append(boton);
    boton.focus();
  }
  try { v.playbackRate = velocidad; } catch { /* no todos lo permiten */ }
  // Con sonido el navegador puede negarse; sin el, no. Se intenta mudo antes de
  // rendirse. Que falle el archivo es otra cosa, y de eso se ocupa "otro".
  function andar() {
    const p = v.play();
    if (p && p.catch) p.catch(e => {
      if (hecho || e?.name !== "NotAllowedError") return;
      if (v.muted) return acabar();
      v.muted = true;
      v.play().catch(acabar);
    });
  }
  andar();
}

// El alt no es un adorno: hasta ahora el render se servia con alt="", es decir
// declarado decorativo, y no lo es. La disposicion de la sala (que hay a la
// izquierda, que hay al fondo) solo estaba en la imagen, y eso es justo lo que
// la 1.1.1 pide dar en texto. Ver docs/00-accesibilidad.md.
export function imagen(src, alt = "", { cerca = false, fundido = false } = {}) {
  const v = $("video-fondo"), img = $("img-fondo"), m = musica();
  encender();
  if (v) { v.hidden = true; v.pause?.(); }
  if (m && !m.paused) bajar(m, true);
  if (!img) return;
  const ee = $("escena");
  // El fundido se hace con una copia de lo que habia, encima de lo nuevo.
  if (fundido && ee && !sinMovimiento() && !img.hidden && img.getAttribute("src") && img.getAttribute("src") !== src) {
    const c = img.cloneNode();
    c.removeAttribute("id"); c.alt = "";
    c.className = "saliente" + (ee.classList.contains("cerca") ? " era-cerca" : "");
    ee.append(c);
    setTimeout(() => c.remove(), 600);
  }
  ee?.classList.toggle("cerca", !!cerca);
  apagarLuz();
  if (!src) { img.hidden = true; img.removeAttribute("src"); return; }
  if (img.getAttribute("src") !== src) img.src = src;
  img.alt = alt;
  img.hidden = false;
}
