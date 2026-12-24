// Los efectos: avisos de consola y la compuerta.
//
// Las tres reglas, de docs/00-accesibilidad.md, y por que:
//
// - Detras de una pantalla de items no suena nada. Donde se mide, no se
//   decora: un ruido mientras alguien decide cuanto se parece a una frase es
//   una variable que el estudio no controla.
// - Ningun sonido es el unico canal. Todos acompañan algo que ya se ve: el
//   aviso con el objeto abriendose, la compuerta con la puerta subiendo.
//   Quien no los oiga no se pierde nada.
// - Siguen el interruptor de sonido que se elige en la puerta, el mismo que
//   la musica. No se inventa un segundo interruptor para lo mismo.
//
// Si falta un archivo, no suena y ya. Un juego que se rompe porque falta un
// mp3 seria peor que un juego mudo.
import { quiereSonido, sinMovimiento } from "./escena.js";

const RUTA = "assets/audio/efectos/";
const cache = new Map();
let volumen = 0.8;
let callado = false;        // lo pone el motor al entrar en una pantalla de items

export function ajustar({ volumen: vol }) {
  if (vol !== undefined) volumen = Math.max(0, Math.min(1, vol));
}

// Lo llama el motor: en pantalla de items, true; al salir, false.
export function silencio(si) { callado = !!si; }

function cargar(nombre) {
  if (cache.has(nombre)) return cache.get(nombre);
  let a = null;
  try { a = document.createElement("audio"); a.src = RUTA + nombre + ".mp3"; a.preload = "auto"; }
  catch { a = null; }
  cache.set(nombre, a);
  return a;
}

// Que sonidos existen de verdad. Se lee del manifiesto que escribe
// tools/generar_sonidos.py: preguntarselo al servidor archivo por archivo
// serian veinte peticiones al arrancar.
let inventario = null;

export async function cargarInventario() {
  try {
    const r = await fetch(RUTA + "manifiesto.json");
    inventario = r.ok ? await r.json() : null;
  } catch { inventario = null; }
}

function existe(nombre) {
  // Sin manifiesto no se puede saber, y suponer que no existe dejaria el juego
  // mudo entero. Se supone que si.
  return !inventario || inventario.includes(nombre);
}

export function precargar() {
  for (const n of ["objeto", "puerta"]) cargar(n);
}

export function efecto(nombre, { volumen: v, respaldo } = {}) {
  if (callado || !quiereSonido()) return false;
  let base = cargar(nombre);
  // Si un objeto no tiene sonido propio suena el generico, en vez de dejar un
  // hueco de silencio justo donde los demas objetos responden.
  if (base && respaldo && !existe(nombre)) base = cargar(respaldo);
  if (!base) return false;
  try {
    // Una copia por disparo: dos seguidos se solapan un poco, y con
    // un solo elemento el segundo cortaria al primero.
    const a = base.cloneNode();
    a.volume = Math.max(0, Math.min(1, (v ?? 1) * volumen));
    const p = a.play();
    if (p && p.catch) p.catch(() => {});
    return true;
  } catch { return false; }
}

// Las pisadas no salen de aqui. Jorge las quito el 1 de diciembre ("son repetitivas
// y no suman nada": eran dos muestras que se alternaban en cada recorrido) y el 24
// pidio recuperarlas en los trayectos entre salas, donde se anda hasta veinte
// segundos. Van en la pista de audio de cada video, una por paso y todas distintas:
// tools/blender/pisadas.py. Los acercamientos a un objeto siguen sin ellas.
//
// Los sonidos de los objetos se quedan: esos suenan una vez cada uno.
