// Los efectos: pisadas, avisos de consola y la compuerta.
//
// Las tres reglas, de docs/00-accesibilidad.md, y por que:
//
// - Detras de una pantalla de items no suena nada. Donde se mide, no se
//   decora: un ruido mientras alguien decide cuanto se parece a una frase es
//   una variable que el estudio no controla.
// - Ningun sonido es el unico canal. Todos acompañan algo que ya se ve: la
//   pisada va con el recorrido, el aviso con el objeto abriendose, la
//   compuerta con la puerta subiendo. Quien no los oiga no se pierde nada.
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
  for (const n of ["paso1", "paso2", "objeto", "puerta"]) cargar(n);
}

export function efecto(nombre, { volumen: v, respaldo } = {}) {
  if (callado || !quiereSonido()) return false;
  let base = cargar(nombre);
  // Si un objeto no tiene sonido propio suena el generico, en vez de dejar un
  // hueco de silencio justo donde los demas objetos responden.
  if (base && respaldo && !existe(nombre)) base = cargar(respaldo);
  if (!base) return false;
  try {
    // Una copia por disparo: dos pisadas seguidas se solapan un poco, y con
    // un solo elemento la segunda cortaria a la primera.
    const a = base.cloneNode();
    a.volume = Math.max(0, Math.min(1, (v ?? 1) * volumen));
    const p = a.play();
    if (p && p.catch) p.catch(() => {});
    return true;
  } catch { return false; }
}

// Las pisadas del recorrido. Van repartidas a lo largo del clip, alternando
// las dos muestras: con una sola repetida suena a metralleta, que es lo que
// delata que es un archivo y no alguien andando.
//
// Con movimiento reducido no hay recorrido, asi que tampoco pisadas: sonarian
// sin que nada se moviera.
export function pisadas(ms) {
  if (callado || !quiereSonido() || sinMovimiento()) return;
  const cada = 340;
  const cuantas = Math.max(1, Math.round((ms - 120) / cada));
  for (let i = 0; i < cuantas; i++)
    setTimeout(() => efecto(i % 2 ? "paso2" : "paso1", { volumen: 0.85 }), 110 + i * cada);
}
