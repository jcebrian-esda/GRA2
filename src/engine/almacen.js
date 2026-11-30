// Persistencia local y envío.
//
// Dos cosas distintas y conviene no confundirlas:
//   - Guardar: continuo, en el navegador del participante. No sale nada de su
//     equipo. Sirve para poder retomar si se cierra la pestaña.
//   - Enviar: una sola vez, al final, y solo cuando pulsa el botón.

const CLAVE = "gra2_sesion";

export function nuevaSesion(id) {
  // id puede ser una cadena suelta o lo que devuelve datos.idParticipante().
  const i = (id && typeof id === "object") ? id : { valor: id || null, bruto: id || null, fuente: null, tipo: null };
  return {
    sesion_id: crypto.randomUUID(),
    participante: i.valor,
    participante_tipo: i.tipo,
    participante_fuente: i.fuente,
    participante_url: i.bruto,
    inicio: new Date().toISOString(),
    respuestas: {},
    tiempos: {},
    contenidos_abiertos: [],
    orden_hub: [],
    tiempo_en_opcionales_ms: 0,
    ajustes: {},
    enviado: false
  };
}

export function guardar(sesion) {
  try { localStorage.setItem(CLAVE, JSON.stringify(sesion)); }
  catch { /* modo privado o cuota: el juego sigue, solo se pierde el retomar */ }
}

export function recuperar() {
  try {
    const s = JSON.parse(localStorage.getItem(CLAVE) || "null");
    return s && !s.enviado ? s : null;
  } catch { return null; }
}

export function limpiar() {
  try { localStorage.removeItem(CLAVE); } catch {}
}

export async function enviar(sesion, config) {
  const cuerpo = {
    ...sesion,
    fin: new Date().toISOString(),
    duracion_min: ((Date.now() - new Date(sesion.inicio)) / 60000).toFixed(1),
    despliegue: config.despliegue,
    dispositivo: navigator.userAgent,
    ventana: `${window.innerWidth}x${window.innerHeight}`
  };
  if (!config.datos.endpoint) {
    console.warn("Sin endpoint configurado. Payload:", cuerpo);
    return { ok: false, motivo: "sin-endpoint", cuerpo };
  }
  let ultimo;
  for (let i = 0; i < (config.datos.reintentos || 1); i++) {
    try {
      const r = await fetch(config.datos.endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(cuerpo)
      });
      if (r.ok) return { ok: true };
      ultimo = `HTTP ${r.status}`;
    } catch (e) { ultimo = e.message; }
    await new Promise(r => setTimeout(r, 1200 * (i + 1)));
  }
  return { ok: false, motivo: ultimo };
}
