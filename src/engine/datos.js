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
  // Lo que se ve en cada sala: imagen, zonas pulsables y clips. Si faltara, el
  // juego sigue con la lista de objetos: es presentacion, no un requisito.
  let planos = null, puzles = {};
  try { planos = await json("src/escenas/planos.json"); } catch { planos = null; }
  try { puzles = await json("src/escenas/puzles.json"); } catch { puzles = {}; }
  validar(banco, guion);
  return { config, banco, guion, planos, puzles };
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

// El identificador viene en la URL. Pedirlo a mano son 24 caracteres y una
// fuente de errores de transcripción.
//
// No todos los identificadores son de Prolific: puede llegar un correo, o un
// código de otra convocatoria. Aquí NO se rechaza nada. Se guarda lo que llegó,
// tal cual, y además lo que el juego cree que es. Limpiar se puede hacer
// después; recuperar lo que se descartó, no.
export function idParticipante(config) {
  const p = config.participante || {};
  const nombres = p.parametros || [p.parametro || "PROLIFIC_PID"];
  const url = new URLSearchParams(location.search);
  let bruto = null, parametro = null;
  for (const n of nombres) {
    const v = url.get(n);
    if (v != null && v.trim() !== "") { bruto = v.trim(); parametro = n; break; }
  }
  if (!bruto) return { valor: null, bruto: null, fuente: null, parametro: null, tipo: null };
  return { valor: bruto, bruto, fuente: "url", parametro, tipo: tipoDeId(bruto) };
}

// Clasificación informativa, nunca una puerta. Sirve para separar después en el
// análisis, no para decidir si el dato entra.
export function tipoDeId(v) {
  if (!v) return null;
  const s = String(v).trim();
  if (/^[A-Za-z0-9]{24}$/.test(s)) return "prolific";
  if (/^\d{4}$/.test(s)) return "dni4";
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return "correo";
  if (s.includes("@")) return "correo-dudoso";
  return "otro";
}
