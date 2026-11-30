// La escena es el fondo del juego. En el menu es el video en bucle, con su
// audio, igual que en VASSIP: el sonido es la mitad de lo que hace que arrancar
// el juego parezca arrancar un juego. Dentro de la nave es el render de la sala
// en la que esta el participante.
//
// Esta capa es decoracion y solo decoracion. Va detras de todo, esta oculta a
// los lectores de pantalla y el velo garantiza el contraste del texto encima.
// Nada de lo que se mide depende de ella.

const VIDEO   = "assets/video/inicio.mp4";
const CLAVE   = "gra2.sonido";
const VOLUMEN = 0.55;

const $ = id => document.getElementById(id);
let reducido = false;
let fundido = null;

export function reducirMovimiento(si) { reducido = !!si; }

function sinMovimiento() {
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

export function sonando() {
  const v = $("video-fondo");
  return !!v && !!v.src && !v.muted && !v.paused;
}

// Los navegadores solo dejan sonar un video despues de que la persona haya
// tocado la pagina. Asi que esto falla la primera vez y no pasa nada: el boton
// de sonido del menu vuelve a pedirlo, y entonces ya hay gesto y suena.
export async function sonido(si) {
  const v = $("video-fondo");
  recordar(si);
  if (!v || !v.src) return false;
  if (!si) { bajar(v); return false; }
  v.muted = false;
  v.volume = 0;
  try { await reproducir(v); } catch { /* lo resuelve la comprobacion de abajo */ }
  // No basta con mirar si play() ha fallado: hay navegadores que resuelven la
  // promesa y acto seguido pausan el video. Lo que decide es si esta sonando.
  if (v.paused) {
    v.muted = true; v.volume = 0;
    reproducir(v).catch(() => {});
    avisar();
    return false;
  }
  subir(v);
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
  // Primero el bucle mudo, que es lo unico que un navegador permite sin gesto.
  // Tocar muted antes de que esa reproduccion arranque la cancela, y entonces
  // el video se queda parado en el poster: sin movimiento y sin sonido.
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
export function negro() {
  const v = $("video-fondo"), img = $("img-fondo");
  if (v) { bajar(v, true); v.hidden = true; }
  if (img) { img.hidden = true; img.removeAttribute("src"); }
}

export function imagen(src) {
  const v = $("video-fondo"), img = $("img-fondo");
  if (v) { bajar(v, true); v.hidden = true; }
  if (!img) return;
  if (!src) { img.hidden = true; img.removeAttribute("src"); return; }
  img.src = src;
  img.hidden = false;
}
