// Carga y validación de los tres archivos de datos del juego.
// El motor no conoce ningún instrumento: todo viene de aquí.

const CONFIG_POR_DEFECTO = {
  despliegue: "local",
  datos: { endpoint: "", reintentos: 3 },
  participante: { fuente: "url", parametro: "PROLIFIC_PID", patron: "^[A-Za-z0-9]{24}$", obligatorio: false },
  instrumentos: "data/items/es-v1.json",
  accesibilidad: { audioDisponible: true, audioPorDefecto: false, subtitulosPorDefecto: true },
  creditos: {}
};

async function json(ruta) {
  const r = await fetch(ruta, { cache: "no-store" });
  if (!r.ok) throw new Error(`No se pudo cargar ${ruta} (${r.status})`);
  return r.json();
}

export async function cargar() {
  let config;
  try {
    config = { ...CONFIG_POR_DEFECTO, ...(await json("config.json")) };
  } catch {
    config = CONFIG_POR_DEFECTO;   // en local vale el ejemplo
  }
  const [banco, guion] = await Promise.all([
    json(config.instrumentos),
    json("src/escenas/guion-es.json")
  ]);
  // Los puntos interactuables de cada plano los exporta Unity. Si no estan, el
  // juego sigue funcionando con la lista de objetos: es una capa de
  // presentacion, no un requisito.
  let puntos = null;
  try { puntos = await json("src/escenas/puntos.json"); } catch { puntos = null; }
  validar(banco, guion);
  return { config, banco, guion, puntos };
}

// Falla pronto y en voz alta: un desajuste entre guion y banco es un error de
// datos que no debe descubrirse con el participante delante.
function validar(banco, guion) {
  const fallos = [];
  const escalas = new Set(Object.keys(banco.escalas));

  for (const b of banco.bloques) {
    if (b.escala && !escalas.has(b.escala)) fallos.push(`bloque ${b.id}: escala ${b.escala} no existe`);
    if (!b.items?.length) fallos.push(`bloque ${b.id}: sin ítems`);
    for (const it of b.items) {
      if (!it.id) fallos.push(`bloque ${b.id}: ítem sin id`);
      if (!it.enunciado) fallos.push(`ítem ${it.id}: sin enunciado`);
    }
  }
  const contenidos = new Set(Object.keys(guion.contenidos_opcionales || {}));
  for (const [k, s] of Object.entries(guion.secuencias)) {
    for (const o of s.opciones || []) {
      if (o.contenido && !contenidos.has(o.contenido))
        fallos.push(`${k}: contenido "${o.contenido}" no existe`);
    }
  }
  if (fallos.length) throw new Error("Datos inconsistentes:\n" + fallos.join("\n"));
}

// El ID de Prolific viene en la URL. Pedirlo a mano son 24 caracteres y una
// fuente de errores de transcripción.
export function idParticipante(config) {
  const p = config.participante;
  const v = new URLSearchParams(location.search).get(p.parametro);
  if (!v) return { valor: null, valido: !p.obligatorio };
  return { valor: v, valido: new RegExp(p.patron).test(v) };
}
