// Pantalla de inicio. Está FUERA de la ficción: el juego empieza al pulsar
// jugar. Todo lo que es mundo real (consentimiento, ajustes, créditos, contacto)
// vive aquí, para que el consentimiento no se confunda con la narrativa.

import * as v from "./vista.js";

export function fondo(config, movimientoReducido) {
  const vid = document.getElementById("video-fondo");
  if (!vid) return;
  // Con movimiento reducido el bucle se sustituye por el fotograma fijo del
  // poster, que ya está puesto como atributo.
  if (movimientoReducido || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    vid.removeAttribute("src"); vid.load?.(); return;
  }
  if (vid.src) return;
  vid.src = "assets/video/inicio.mp4";
  vid.loop = true; vid.muted = true;
  // Los botones ya están dibujados: el vídeo entra cuando pueda y no retrasa nada.
  vid.play?.().catch(() => {});
}

export function pintarInicio({ onJugar, onComoSeJuega, onCreditos, onAjustes }) {
  v.limpiar();
  v.contenido().append(
    v.el("div", { class: "inicio" }, [
      v.el("h1", { texto: "Verificación de tripulante" }),
      v.el("p", { class: "subtitulo", texto: "Protocolo post-criosueño" }),
      v.el("nav", { class: "menu", "aria-label": "Menú principal" }, [
        v.el("button", { type: "button", class: "btn btn-primario", texto: "Jugar", onclick: onJugar }),
        v.el("button", { type: "button", class: "btn", texto: "¿Cómo se juega?", onclick: onComoSeJuega }),
        v.el("button", { type: "button", class: "btn", texto: "Accesibilidad", onclick: onAjustes }),
        v.el("button", { type: "button", class: "btn", texto: "Créditos", onclick: onCreditos })
      ])
    ])
  );
  v.foco();
}

export function pintarComoSeJuega(volver) {
  v.limpiar();
  v.contenido().append(
    v.el("h1", { texto: "¿Cómo se juega?" }),
    v.el("div", { class: "consola consola-voz" }, [
      v.el("div", { class: "consola-cuerpo" }, [
        v.el("p", { texto: "El juego te lleva solo. No hay que moverse, ni apuntar, ni darse prisa." }),
        v.el("p", { texto: "En cada módulo de la nave encontrarás objetos con los que puedes interactuar. Algunos te cuentan cosas sobre la misión y son opcionales. Otros abren las preguntas que la inteligencia artificial de la nave necesita hacerte." }),
        v.el("p", { texto: "Lo único que se te pide es responder cuando te pregunte, con sinceridad. No hay respuestas correctas ni incorrectas." }),
        v.el("p", { texto: "Puedes recorrer los objetos con el tabulador y activarlos con intro. No hay límite de tiempo en ninguna pantalla." }),
        v.el("p", { texto: "Si cierras la ventana por error, al volver podrás continuar donde lo dejaste. Nada se envía hasta que pulses el botón del final." })
      ])
    ]),
    v.botones([{ texto: "Volver", primario: true, accion: volver }])
  );
  v.foco();
}

export function pintarCreditos(config, volver) {
  const c = config.creditos || {};
  const bloque = (titulo, hijos) => [v.el("h3", { texto: titulo }), ...hijos];
  v.limpiar();
  v.contenido().append(
    v.el("h1", { texto: "Créditos" }),
    v.el("div", { class: "creditos" }, [
      ...bloque("Autoría", [
        v.el("p", { texto: c.investigadorResponsable || "Jorge Cebrián Ventura" }),
        c.institucion ? v.el("p", { texto: c.institucion }) : null
      ]),
      ...bloque("Instrumentos de evaluación", [
        v.el("ul", {}, [
          v.el("li", {}, v.el("span", { class: "cita", texto:
            "Soto, C. J., y John, O. P. (2017). The next Big Five Inventory (BFI-2). Journal of Personality and Social Psychology, 113(1), 117-143." })),
          v.el("li", {}, v.el("span", { class: "cita", texto:
            "Escala de autoeficacia creativa, Carmeli. Versión española." })),
          v.el("li", {}, v.el("span", { class: "cita", texto:
            "Schaufeli, W. B., y Bakker, A. B. (2003). Utrecht Work Engagement Scale (UWES). Versión española." }))
        ]),
        v.el("p", { class: "cita", texto:
          "Los tres instrumentos se utilizan con permiso de sus titulares para investigación no comercial." })
      ]),
      ...bloque("Recursos con licencia abierta", [
        v.el("ul", {}, (c.assets || [
          { obra: "Modular Sci-Fi MegaKit", autor: "Quaternius", licencia: "CC0 1.0 Universal" },
          { obra: "Sci-Fi Essentials Kit", autor: "Quaternius", licencia: "CC0 1.0 Universal" }
        ]).map(a => v.el("li", { texto: `${a.obra}, de ${a.autor}. ${a.licencia}.` }))),
        v.el("p", { class: "cita", texto:
          "Esta lista se genera desde el registro de licencias del proyecto." })
      ]),
      ...bloque("Sobre el estudio", [
        v.el("p", { texto: c.referenciaEtica
          ? `Investigación aprobada por el Comité de Ética de la Investigación de la Comunidad Autónoma de Aragón (CEICA), referencia ${c.referenciaEtica.replace(/^CEICA\s*/, "")}.`
          : "Investigación aprobada por el Comité de Ética de la Investigación de la Comunidad Autónoma de Aragón (CEICA)." }),
        c.contacto ? v.el("p", { texto: "Contacto: " + c.contacto }) : null
      ])
    ]),
    v.botones([{ texto: "Volver", primario: true, accion: volver }])
  );
  v.foco();
}

export function pedirConsentimiento(config, onAcepta) {
  const d = document.getElementById("consentimiento");
  const c = config.creditos || {};
  const cuerpo = document.getElementById("cons-texto");
  cuerpo.replaceChildren(
    v.el("p", { texto: "Vas a participar en un estudio de investigación sobre instrumentos de evaluación presentados en formato de juego." }),
    v.el("p", { texto: "Se te pedirá información sobre tu situación laboral y responderás a tres cuestionarios. Dura entre quince y veinte minutos." }),
    v.el("p", { texto: "Tus respuestas se tratan de forma seudonimizada: se guardan junto a tu identificador de participante, nunca junto a tu nombre." }),
    v.el("p", { texto: "Nada se envía hasta que pulses el botón del final. Puedes abandonar en cualquier momento cerrando la ventana, y en ese caso no se enviará nada." }),
    v.el("p", { texto: c.referenciaEtica
      ? `Estudio aprobado por el CEICA con referencia ${c.referenciaEtica.replace(/^CEICA\s*/, "")}.`
      : "Estudio aprobado por el CEICA." }),
    c.contacto ? v.el("p", { texto: "Si tienes dudas, puedes escribir a " + c.contacto + "." }) : null
  );
  document.getElementById("cons-acepto").onclick = () => { d.close(); onAcepta(); };
  document.getElementById("cons-no").onclick = () => {
    d.close();
    v.limpiar();
    v.contenido().append(
      v.el("h1", { texto: "Gracias de todas formas" }),
      v.el("p", { texto: "No se ha guardado ni enviado ninguna respuesta. Ya puedes cerrar esta ventana." })
    );
    v.foco();
  };
  d.showModal();
}
