// La narración de la IA.
//
// Reglas, todas con motivo (ver docs/00-accesibilidad.md):
//
// - No se detecta nada. No se puede saber desde una página si hay un lector de
//   pantalla activo, y los intentos que existen son huellas digitales
//   encubiertas. Se pregunta en la puerta, antes de que suene nada, y la
//   narración sigue esa elección.
// - Nunca es el único canal. Todo lo que dice está en el DOM como texto, así
//   que esto no informa de nada, sólo lo dice en voz alta.
// - Sólo habla la IA. Ni enunciados de ítems, ni opciones, ni instrucciones de
//   instrumento, ni descripciones de módulo. Eso lo decide el generador; aquí
//   sólo suena lo que exista en el manifiesto.
// - Detrás de una pantalla de ítems no suena nada. La misma regla que la luz
//   en movimiento: donde se mide, no se decora.
// - Avanzar corta lo que esté sonando. El participante manda sobre la voz y no
//   al revés, que es justo lo que no hace un vídeo con la narración pegada.
//
// Si falta el archivo, o el texto ha cambiado desde que se grabó, no suena y
// no pasa nada más: el texto sigue en pantalla. Un juego que se rompe porque
// falta un mp3 sería peor que un juego mudo.

let manifiesto = null;
let sonando = null;
let encendida = false;
let volumen = 0.8;

export async function cargar() {
  if (manifiesto) return manifiesto;
  try {
    const r = await fetch("data/audio/manifiesto.json");
    manifiesto = r.ok ? await r.json() : {};
  } catch { manifiesto = {}; }
  return manifiesto;
}

export function ajustar({ audio, volumen: vol }) {
  if (audio !== undefined) {
    encendida = !!audio;
    if (!encendida) callar();
  }
  if (vol !== undefined) {
    volumen = Math.max(0, Math.min(1, vol));
    if (sonando) sonando.volume = volumen;
  }
}

export function callar() {
  if (!sonando) return;
  try { sonando.pause(); sonando.currentTime = 0; } catch { /* da igual */ }
  sonando = null;
}

// Devuelve true si ha empezado a sonar algo. El llamante no necesita el dato,
// pero las pruebas sí: sin él habría que espiar el elemento de audio.
export function decir(linea) {
  callar();
  if (!encendida || !manifiesto || !linea) return false;
  const id = typeof linea === "string" ? linea : linea.id;
  const ficha = id && manifiesto[id];
  if (!ficha) return false;
  // Si el texto ha cambiado desde que se grabó, callar es más honesto que
  // decir la versión vieja: lo que se lee y lo que se oye dirían cosas
  // distintas. El manifiesto guarda la firma precisamente para esto.
  if (typeof linea === "object" && linea.texto && ficha.firma
      && ficha.firma !== firmaDe(linea.texto)) return false;
  try {
    const a = new Audio(ficha.archivo);
    a.volume = volumen;
    a.play().catch(() => { /* sin gesto previo del usuario; se queda mudo */ });
    sonando = a;
    return true;
  } catch { return false; }
}

// Varias líneas seguidas, en orden, sin solaparse. Lo usa la apertura si
// alguna vez muestra más de una a la vez.
export function decirVarias(lineas) {
  const cola = (lineas || []).filter(Boolean);
  if (!cola.length) return false;
  let i = 0;
  const siguiente = () => {
    if (i >= cola.length) return;
    const uno = cola[i++];
    if (!decir(uno)) return siguiente();
    if (sonando) sonando.addEventListener("ended", siguiente, { once: true });
  };
  siguiente();
  return true;
}

// La misma firma que escribe tools/generar_voz.py: sha256 del texto, 12
// caracteres. Se calcula aquí sin librerías porque sólo hay que compararla.
function firmaDe(texto) {
  // SubtleCrypto es asíncrono y esto tiene que decidir ahora mismo, así que se
  // compara contra una firma ya calculada en el arranque.
  return firmasCalculadas.get(texto) ?? null;
}

const firmasCalculadas = new Map();

// Se precalculan al cargar el guion: son 36 textos, no es coste.
export async function firmar(textos) {
  if (!globalThis.crypto?.subtle) return;          // sin subtle, no se compara
  for (const t of textos) {
    if (firmasCalculadas.has(t)) continue;
    try {
      const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
      firmasCalculadas.set(t,
        [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("").slice(0, 12));
    } catch { return; }
  }
}
