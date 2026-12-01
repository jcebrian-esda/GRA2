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
// El viaje hacia un objeto: la escena entera se acerca al punto pulsado. Lo
// hace la escena porque la escena ES la pantalla.
// --- luz ---
//
// La luz de las salas esta cocida en el render: Unity ya la puso. Esto es solo
// la luz que se mueve, que un PNG no puede tener. Son tres y ninguna es
// decoracion suelta:
//   viaje     la lampara barre hacia donde vas, mientras te acercas
//   llegada   se asienta al llegar, como un foco que termina de encender
//   ambiente  deriva lentisima, para que la nave no parezca una foto
//
// Dos reglas duras. Con movimiento reducido no se enciende ninguna. Y ninguna
// puede estar viva detras de un item: si la luz cambia mientras alguien lee un
// enunciado y elige una opcion, las condiciones de lectura dejan de ser las
// mismas para todos, y esa es justo la diferencia que el estudio mide. Ver
// docs/02-direccion-visual.md.

function capaLuz() {
  const e = $("escena");
  if (!e) return null;
  let l = e.querySelector(".luz");
  if (!l) { l = document.createElement("div"); l.className = "luz"; l.setAttribute("aria-hidden", "true"); e.appendChild(l); }
  return l;
}

export function luz(modo, x, y) {
  const l = capaLuz();
  if (!l) return;
  l.classList.remove("viaje", "llegada", "ambiente");
  if (!modo || sinMovimiento()) return;
  if (x != null) l.style.setProperty("--luz-x", (x * 100).toFixed(2) + "%");
  if (y != null) l.style.setProperty("--luz-y", (y * 100).toFixed(2) + "%");
  void l.offsetWidth;
  l.classList.add(modo);
}

export function apagarLuz() { luz(null); }

// El recorrido: los fotogramas que Unity ha renderizado a lo largo del camino
// hasta el objeto. Esto es andar. El acercamiento por CSS de mas abajo solo
// finge andar, porque amplia una imagen quieta y no hay paralaje; se queda como
// respaldo para los puntos que no tengan fotogramas.
const precargadas = new Map();

export function precargar(lista) {
  // document.createElement en vez de new Image(): Image es un global del
  // navegador que no tiene por que existir en otros entornos, y una precarga,
  // que es una optimizacion, no puede tumbar la pantalla que la pide. De ahi
  // tambien el try: si esto falla, se juega igual, solo que el primer
  // fotograma del viaje llega un pelin tarde.
  try {
    for (const src of lista || []) {
      if (precargadas.has(src)) continue;
      const im = document.createElement("img");
      im.src = src;
      precargadas.set(src, im);
    }
  } catch { /* se juega igual */ }
}

// --- el recorrido en video ---
//
// Tres imagenes por recorrido son cinco por segundo, y eso no se lee como
// moverse sino como un pase de diapositivas. El clip va a 30 y pesa unos
// 100 KB, que es menos que las tres imagenes que sustituye.
//
// El <video> se crea aparte y se pone encima del fondo mientras dura; al
// acabar se quita y queda la imagen del primer plano, que es exactamente el
// ultimo fotograma del clip, asi que no hay salto.
const precargados = new Map();

export function precargarVideo(src) {
  if (!src || precargados.has(src) || sinMovimiento()) return;
  try {
    const v = document.createElement("video");
    v.preload = "auto"; v.muted = true; v.playsInline = true; v.src = src;
    precargados.set(src, v);
  } catch { /* se juega igual */ }
}

export function recorridoEnVideo(src, alTerminar, { velocidad = 1, fin = null } = {}) {
  const capa = document.getElementById("escena");
  if (!capa || !src || sinMovimiento()) return alTerminar();
  let v;
  try {
    v = document.createElement("video");
  } catch { return alTerminar(); }
  v.className = "video-recorrido";
  v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = src;
  // Pase lo que pase se sigue: un clip que no carga no puede dejar al
  // participante mirando una pantalla quieta sin forma de continuar.
  let hecho = false;
  let red = null;
  const acabar = () => {
    if (hecho) return;
    hecho = true;
    if (red) { clearTimeout(red); red = null; }
    // El relevo, en este orden: primero se pone debajo la imagen en la que
    // termina el clip, y solo despues se quita el video. Al reves se veia un
    // parpadeo, porque entre quitar el video y tener la imagen cargada hay un
    // fotograma con el fondo anterior o con nada.
    const img = $("img-fondo");
    const soltar = () => { try { v.remove(); } catch { /* ya no estaba */ } alTerminar(); };
    if (fin && img && img.getAttribute("src") !== fin) {
      img.addEventListener("load", soltar, { once: true });
      img.addEventListener("error", soltar, { once: true });
      img.src = fin;
      img.hidden = false;
      setTimeout(soltar, 400);     // por si la imagen ya estaba en cache
    } else soltar();
  };
  v.addEventListener("ended", acabar, { once: true });
  v.addEventListener("error", acabar, { once: true });
  // Red de seguridad: si el navegador no dispara "ended" (pasa), el recorrido
  // no puede quedarse colgado para siempre.
  //
  // Pero la red tiene que ser mas larga que el clip, y antes eran cuatro
  // segundos fijos, medidos cuando el clip mas largo duraba 1,4. El cruce
  // entre salas dura casi ocho, asi que la red saltaba a mitad de camino y
  // cortaba el plano: exactamente el salto que el cruce venia a quitar.
  //
  // Se arranca con un valor prudente y, en cuanto el navegador dice cuanto
  // dura el clip, se ajusta a su duracion con margen.
  const margen = 1500;
  red = setTimeout(acabar, 6000);
  v.addEventListener("loadedmetadata", () => {
    if (hecho || !isFinite(v.duration) || v.duration <= 0) return;
    clearTimeout(red);
    red = setTimeout(acabar, (v.duration * 1000) / (velocidad || 1) + margen);
  }, { once: true });
  capa.append(v);
  // La vuelta se reproduce algo mas deprisa que la ida: uno se acerca a mirar
  // algo despacio y se retira de un paso. Ademas recorta medio segundo por
  // objeto, y son diecinueve.
  try { v.playbackRate = velocidad; } catch { /* no todos lo permiten */ }
  const p = v.play();
  if (p && p.catch) p.catch(acabar);
}

// Una secuencia de fotogramas sin viaje: la camara no se mueve, se mueve algo
// dentro del cuadro. Es lo que abre las puertas. No lleva luz de viaje a
// proposito: barrer la luz aqui diria "te estas desplazando", y no es cierto.
export function secuencia(lista, ms, alTerminar) {
  const img = $("img-fondo");
  if (!img || !lista?.length) return alTerminar();
  const cada = ms / lista.length;
  let i = 0;
  const siguiente = () => {
    if (i >= lista.length) return alTerminar();
    img.src = lista[i++];
    setTimeout(siguiente, cada);
  };
  siguiente();
}

export function recorrido(lista, x, y, ms, alTerminar) {
  const img = $("img-fondo");
  if (!img || !lista?.length) return alTerminar();
  luz("viaje", x, y);
  // El ultimo tramo lo ocupa el primer plano, que lo pinta quien nos llamo.
  const cada = ms / (lista.length + 1);
  let i = 0;
  const siguiente = () => {
    if (i >= lista.length) return alTerminar();
    img.src = lista[i++];
    setTimeout(siguiente, cada);
  };
  siguiente();
}

export function viajar(x, y) {
  const e = $("escena");
  if (!e) return;
  luz("viaje", x, y);
  e.style.setProperty("--hacia-x", (x * 100).toFixed(2) + "%");
  e.style.setProperty("--hacia-y", (y * 100).toFixed(2) + "%");
  e.classList.remove("viajando");
  void e.offsetWidth;                 // reiniciar la animacion
  e.classList.add("viajando");
}

// El alt no es un adorno: hasta ahora el render se servia con alt="", es decir
// declarado decorativo, y no lo es. La disposicion de la sala (que hay a la
// izquierda, que hay al fondo) solo estaba en la imagen, y eso es justo lo que
// la 1.1.1 pide dar en texto. Ver docs/00-accesibilidad.md.
export function imagen(src, alt = "") {
  const v = $("video-fondo"), img = $("img-fondo"), m = musica();
  encender();
  const ee = $("escena");
  if (ee) ee.classList.remove("viajando");
  if (v) { v.hidden = true; v.pause?.(); }
  if (m && !m.paused) bajar(m, true);
  if (!img) return;
  apagarLuz();            // cada pantalla enciende la suya, si le toca
  if (!src) { img.hidden = true; img.removeAttribute("src"); return; }
  img.src = src;
  img.alt = alt;
  img.hidden = false;
}
