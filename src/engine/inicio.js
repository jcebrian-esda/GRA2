// Pantalla de inicio. Esta FUERA de la ficcion: el juego empieza al pulsar
// jugar. Todo lo que es mundo real (consentimiento, ajustes, creditos,
// contacto) vive aqui, para que el consentimiento no se confunda con la
// narrativa.
//
// La forma la hereda de VASSIP: el video en bucle con su audio ocupando la
// pantalla entera, la marca y la pila de botones en una columna a la izquierda,
// y los paneles de "como se juega" y "creditos" sustituyendo esa columna sin
// cortar el video. No es decoracion gratuita: es el unico momento del juego en
// el que la persona decide si entra, y tiene que parecer la puerta de un juego.

import * as v from "./vista.js";
import * as esc from "./escena.js";

export function fondo(config, movimientoReducido) {
  esc.reducirMovimiento(movimientoReducido);
  esc.video();
}

// Aviso de sonido, antes de todo lo demas.
//
// Hace dos cosas a la vez. Dice que esto suena, que es lo correcto con
// cualquier cosa que arranca con audio, y anuncia que hay ajustes de
// accesibilidad, que es la forma de que se usen: estando ahi no basta, hay que
// decir que estan. Y de paso resuelve un problema tecnico, porque el navegador
// no deja sonar nada hasta que la persona pulsa algo, y este boton es ese algo.
//
// Lo que NO es: una puerta a dos versiones del juego. Las dos opciones llevan
// al mismo sitio y lo unico que cambia es el sonido ambiente, que ademas se
// puede cambiar despues. La narracion en voz alta es otra cosa y sigue siendo
// un ajuste, nunca una pregunta de entrada. Ver docs/00-accesibilidad.md.
export function pintarAviso({ onEntrar }) {
  document.body.dataset.fase = "aviso";
  esc.video({ armar: false });                   // el bucle ya corre, en mudo
  v.limpiar();
  v.contenido().append(
    v.el("div", { class: "panel-inicio aviso" }, [
      v.el("p", { class: "distintivo", texto: "Antes de entrar" }),
      v.el("h1", { texto: "Este juego tiene sonido" }),
      v.el("p", { texto: "Puede entrar con él o sin él. Se cambia cuando quiera, también a mitad de partida." }),
      // Decir aqui que el sonido incluye la voz, y decirlo ANTES de que suene
      // nada, es lo que permite que la narracion venga encendida sin emboscar
      // a nadie: quien no la quiera tiene el otro boton al lado, no escondido
      // detras de un menu que habria que buscar con dos voces hablando encima.
      v.el("p", { texto: "Con sonido, una voz lee en alto lo que dice la inteligencia artificial de la nave. Si ya usa un lector de pantalla, entre sin sonido: si no, hablarían los dos a la vez. Nunca lee las preguntas ni las opciones de respuesta." }),
      v.el("p", { texto: "El juego tiene además opciones de accesibilidad: tamaño del texto, contraste alto, movimiento reducido y narración en voz alta. Están en Accesibilidad, en el menú, y se pueden tocar en cualquier momento sin perder lo respondido." }),
      v.el("div", { class: "acciones" }, [
        v.el("button", { type: "button", class: "btn btn-primario",
          texto: "Entrar con sonido", onclick: () => onEntrar(true) }),
        v.el("button", { type: "button", class: "btn",
          texto: "Entrar sin sonido", onclick: () => onEntrar(false) })
      ])
    ])
  );
  v.foco();
}

export function pintarInicio({ onJugar, onContinuar, onComoSeJuega, onCreditos, onAjustes }) {
  document.body.dataset.fase = "inicio";
  esc.video();
  v.limpiar();

  const menu = v.el("nav", { class: "menu", "aria-label": "Menú principal" });
  if (onContinuar) {
    menu.append(v.el("button", { type: "button", class: "btn btn-primario",
      texto: "Continuar", onclick: onContinuar }));
  }
  menu.append(
    v.el("button", { type: "button", class: onContinuar ? "btn" : "btn btn-primario",
      texto: onContinuar ? "Empezar de nuevo" : "Jugar", onclick: onJugar }),
    v.el("button", { type: "button", class: "btn", texto: "Cómo jugar", onclick: onComoSeJuega }),
    v.el("button", { type: "button", class: "btn", texto: "Accesibilidad", onclick: onAjustes }),
    v.el("button", { type: "button", class: "btn", texto: "Créditos", onclick: onCreditos })
  );

  v.contenido().append(
    v.el("div", { class: "inicio" }, [
      // Solo el nombre. Tenia encima "Protocolo post-criosueño" y debajo
      // "Verificacion de tripulante", y entre las tres lineas la portada se
      // leia como una ficha tecnica y no como un juego.
      //
      // Se quitan de verdad, no se esconden: dejarlas solo para lectores de
      // pantalla daria a quien escucha una informacion que nadie mas tiene, y
      // eso tambien es una asimetria. Ver docs/00-accesibilidad.md.
      v.el("div", { class: "marca" }, [
        v.el("h1", { texto: "VASSIP" })
      ]),
      menu,
      controlDeSonido()
    ])
  );
  v.foco();
}

// El sonido es un control visible, nunca una sorpresa. Arranca activado porque
// es lo que hace que el inicio tenga la calidad que tenia en VASSIP, pero se
// apaga en un clic y la eleccion se recuerda. Si el navegador bloquea el
// autoplay con sonido, el boton lo dice y lo arregla al pulsarlo.
function controlDeSonido() {
  const btn = v.el("button", { type: "button", class: "btn-sonido" });
  const glifo = v.el("span", { class: "glifo", "aria-hidden": "true" });
  const etq = v.el("span", {});
  btn.append(glifo, etq);

  function pintar() {
    const on = esc.sonando();
    const quiere = esc.quiereSonido();
    glifo.textContent = on ? "♪" : "✕";
    etq.textContent = on ? "Sonido activado"
                         : quiere ? "Activar sonido" : "Sonido desactivado";
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  }

  btn.addEventListener("click", async () => {
    await esc.sonido(!esc.sonando());
    pintar();
  });

  pintar();
  // El sonido puede entrar mas tarde, cuando la persona toca la pagina por
  // primera vez. La escena avisa y el boton se repinta.
  document.addEventListener("gra2:sonido", pintar);
  setTimeout(pintar, 400);
  return btn;
}

export function pintarComoSeJuega(volver) {
  v.limpiar();
  v.contenido().append(v.el("div", { class: "panel-inicio" }, [
    v.el("h1", { texto: "Cómo jugar" }),
    v.el("div", { class: "consola consola-voz" }, [
      v.el("div", { class: "consola-cuerpo" }, [
        v.el("p", { texto: "El juego le lleva solo. No hay que moverse ni darse prisa." }),
        v.el("p", { texto: "En cada módulo de la nave encontrará objetos señalados con un recuadro y su nombre. Algunos le cuentan cosas sobre la misión y son opcionales. Otros abren las preguntas que la inteligencia artificial de la nave necesita hacerle." }),
        v.el("p", { texto: "Lo único que se le pide es responder cuando le pregunte, con sinceridad. No hay respuestas correctas ni incorrectas." }),
        v.el("p", { texto: "Puede recorrer los objetos con el tabulador y activarlos con intro. No hay límite de tiempo en ninguna pantalla." }),
        v.el("p", { texto: "Si cierra la ventana por error, al volver podrá continuar donde lo dejó. Nada se envía hasta que pulse el botón del final." })
      ])
    ]),
    v.botones([{ texto: "Volver al menú", primario: true, accion: volver }])
  ]));
  v.foco();
}

export function pintarCreditos(config, volver) {
  const c = config.creditos || {};
  const bloque = (titulo, hijos) => [v.el("h2", { texto: titulo }), ...hijos];
  v.limpiar();
  v.contenido().append(v.el("div", { class: "panel-inicio" }, [
    v.el("h1", { texto: "Créditos" }),
    v.el("p", { class: "nombre-juego", texto: "VASSIP" }),
    v.el("div", { class: "creditos" }, [
      ...bloque("Autoría", [
        v.el("p", { texto: (c.autores || ["Pedro J. Ramos Villagrasa", "Jorge Cebrián Ventura"]).join(" y ") }),
        c.grupo ? v.el("p", { texto: c.grupo }) : null,
        c.institucion ? v.el("p", { texto: c.institucion }) : null
      ]),
      // Cada instrumento: una linea que dice que se usa y de donde sale, y
      // debajo la referencia completa cuando la hay. La nota de uso no
      // comercial sale de aqui por decision de Jorge; la obligacion es no
      // usarlos comercialmente, no anunciarlo al participante, y la
      // declaracion sigue en docs/03-licencias-assets.md, que es donde un
      // comite o un revisor la busca.
      ...bloque("Instrumentos de evaluación", [
        v.el("ul", {}, [
          v.el("li", {}, [
            v.el("span", { texto: "Autoeficacia creativa. Escala de ocho ítems de Carmeli y Schaubroeck (2007), adaptada al español por:" }),
            v.el("span", { class: "cita", texto:
              "Cebrián, J., Sánchez-García, J., y Ramos-Villagrasa, P. J. (2026). Assessing creative self-efficacy in the Spanish workplace: Adaptation and validation of two self-report scales. Acta Psychologica, 269, 107544. https://doi.org/10.1016/j.actpsy.2026.107544" })
          ]),
          v.el("li", {}, [
            v.el("span", { texto: "Personalidad. Big Five Inventory-2-Short (BFI-2-S) de Soto y John (2017), adaptado al español por:" }),
            v.el("span", { class: "cita", texto:
              "Gallardo-Pujol, D., Rouco, V., Cortijos-Bernabeu, A., Oceja, L., Soto, C. J., y John, O. P. (2021). Factor structure, gender invariance, measurement properties, and short forms of the Spanish adaptation of the Big Five Inventory-2. Psychological Test Adaptation and Development, 3(1), 44-69. https://doi.org/10.1027/2698-1866/a000020" })
          ]),
          v.el("li", {}, [
            v.el("span", { texto: "Engagement laboral. Utrecht Work Engagement Scale (UWES) de Schaufeli y Bakker (2003), en su versión española:" }),
            // La referencia es el manual preliminar, que es la obra que se
            // cita de 2003. Lo que venia escrito antes aqui era la nota de
            // licencia impresa en la escala ("free for use for non-commercial
            // scientific research"), que no es un titulo.
            v.el("span", { class: "cita", texto:
              "Schaufeli, W. B., y Bakker, A. B. (2003). UWES - Utrecht Work Engagement Scale: Preliminary Manual. Occupational Health Psychology Unit, Universidad de Utrecht." })
          ])
        ])
      ]),
      ...bloque("Tipografía", [
        v.el("p", { class: "cita", texto:
          "JetBrains Mono, de JetBrains Mono Project Authors. SIL Open Font License 1.1." })
      ]),
      ...bloque("Recursos con licencia abierta", [
        v.el("ul", {}, (c.assets || [
          { obra: "Modular Sci-Fi MegaKit", autor: "Quaternius", licencia: "CC0 1.0 Universal" },
          { obra: "Sci-Fi Essentials Kit", autor: "Quaternius", licencia: "CC0 1.0 Universal" },
          { obra: "Oculus Audio Pack 01 (pisadas, modificadas)", autor: "Oculus VR, LLC", licencia: "CC BY 4.0",
            donde: "developers.meta.com/vr/downloads/package/oculus-audio-pack-1/" },
          { obra: "Synthwave Cyberpunk", autor: "fidelfortune", licencia: "Pixabay Content License",
            donde: "pixabay.com/music/synthwave-cyberpunk-synthwave-351505/" },
          { obra: "Space Station, Space Travel", autor: "AdisResic", licencia: "Pixabay Content License",
            donde: "pixabay.com/videos/space-station-space-travel-space-217994/" },
          { obra: "JetBrains Mono", autor: "JetBrains", licencia: "SIL Open Font License 1.1" }
        ]).map(a => v.el("li", {}, [
          v.el("span", { texto: `${a.obra}, de ${a.autor}. ${a.licencia}.` }),
          // La direccion va como texto y no como enlace: estos creditos se
          // abren desde el menu, y un enlace que se lleva al participante
          // fuera a mitad de un estudio no es un favor que haya que hacerle.
          a.donde ? v.el("span", { class: "cita", texto: a.donde }) : null
        ].filter(Boolean)))),
      ]),
      ...bloque("Financiación", [
        v.el("p", { texto: c.proyecto ||
          "Proyecto PID2024-158009NB-I00 financiado por el Ministerio de Ciencia, Innovación y Universidades." }),
        // El logotipo lleva dentro los tres financiadores y su texto, asi que
        // el alt los nombra en el mismo orden en que se leen en la imagen. No
        // es decorativo: es la unica forma de que quien no lo ve sepa que esta.
        v.el("img", { class: "logo-financiacion",
          src: "assets/img/financiacion.png",
          alt: "Ministerio de Ciencia, Innovación y Universidades. Cofinanciado por la Unión Europea. Agencia Estatal de Investigación." }),
        v.el("p", { texto: c.apoyo ||
          "Esta investigación ha contado con el apoyo del Gobierno de Aragón (Departamento de Educación, Ciencia y Universidades), a través del grupo de investigación S31_26R." })
      ]),
      ...bloque("Sobre el estudio", [
        v.el("p", { texto: c.referenciaEtica
          ? `Investigación aprobada por el Comité de Ética de la Investigación de la Comunidad Autónoma de Aragón (CEICA), referencia ${c.referenciaEtica.replace(/^CEICA\s*/, "")}.`
          : "Investigación aprobada por el Comité de Ética de la Investigación de la Comunidad Autónoma de Aragón (CEICA)." }),
        c.contacto ? v.el("p", { texto: "Contacto: " + c.contacto }) : null
      ])
    ]),
    v.botones([{ texto: "Volver al menú", primario: true, accion: volver }])
  ]));
  v.foco();
}

export function pedirConsentimiento(config, onAcepta) {
  const d = document.getElementById("consentimiento");
  const c = config.creditos || {};
  const cuerpo = document.getElementById("cons-texto");
  // replaceChildren convierte null en el texto "null". En el consentimiento
  // informado eso salia impreso en pantalla, debajo de la referencia del CEICA.
  const sinVacios = (...hijos) => cuerpo.replaceChildren(...hijos.filter(Boolean));
  sinVacios(
    v.el("p", { texto: "Vas a participar en un estudio de investigación sobre instrumentos de evaluación presentados en formato de juego." }),
    v.el("p", { texto: "Se te pedirá información sobre tu situación laboral y responderás a tres cuestionarios. Dura entre quince y veinte minutos." }),
    // Dos momentos distintos y conviene no mezclarlos. Al recoger, el
    // identificador esta junto a las respuestas: eso es seudonimizado, no
    // anonimo, y decir "anonimo" aqui seria falso mientras exista esa union.
    // Anonimo es lo que queda despues, cuando se separa. El texto dice las dos
    // cosas en ese orden porque es lo que de verdad ocurre.
    v.el("p", { texto: "Tus respuestas se guardan junto al identificador que escribas, y ese identificador sirve solo para poder encontrar tus datos si más adelante pides que se borren." }),
    v.el("p", { texto: "Antes de analizar nada, el identificador se separa de las respuestas. No se publicará ningún dato que permita identificarte, ni solo ni combinado con los demás." }),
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
      v.el("p", { texto: "No se ha guardado ni enviado ninguna respuesta. Ya puede cerrar esta ventana." })
    );
    v.foco();
  };
  d.showModal();
}
