// Dibujado. Todo lo que se mide son controles de formulario reales en el DOM:
// nada de medida ocurre en un canvas. Ver docs/00-accesibilidad.md.

const $ = id => document.getElementById(id);
export const contenido = () => $("contenido");

export function limpiar() { contenido().replaceChildren(); }

export function anunciar(texto) {
  const a = $("anuncios");
  a.textContent = "";
  setTimeout(() => { a.textContent = texto; }, 60);
}

export function progreso(texto) { $("progreso").textContent = texto || ""; }

export function foco() {
  const p = $("principal");
  p.focus();
  p.scrollTop = 0;
  window.scrollTo(0, 0);
}

function el(tag, props = {}, hijos = []) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") n.className = v;
    else if (k === "texto") n.textContent = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2).toLowerCase(), v);
    else n.setAttribute(k, v);
  }
  for (const h of [].concat(hijos)) if (h) n.append(h);
  return n;
}
export { el };

export function dialogoIA(lineas, etiqueta = "IA de a bordo") {
  // El texto aparece completo de inmediato. Un efecto de máquina de escribir
  // impide que un lector de pantalla lo lea y no deja controlar el ritmo.
  // El marco es decoración: los controles de debajo siguen siendo nativos.
  return el("div", { class: "consola consola-voz" }, [
    el("p", { class: "consola-etq", "aria-hidden": "true", texto: etiqueta }),
    el("div", { class: "consola-cuerpo" },
      lineas.map(l => el("p", { texto: typeof l === "string" ? l : l.texto })))
  ]);
}

// Lo que piensa el jugador, no lo que dice la IA.
//
// Hace falta un tercer registro: la IA habla en su consola, el instrumento
// pone su instrucción sin marco ni personaje, y esto es la voz interior del
// participante, que enlaza el objeto con lo que va a responder. Sin marco de
// consola y sin rótulo de personaje, porque no lo dice nadie de a bordo; y
// sin voz, porque la narración es solo de la IA (docs/00-accesibilidad.md).
export function pensamiento(texto) {
  return el("p", { class: "pensamiento", texto });
}

// La clasificación, en grande y anunciada. No lleva marco de consola de la IA
// porque no es algo que la IA esté diciendo: es el dato en sí.
export function veredicto(titulo, texto) {
  return el("section", { class: "veredicto" }, [
    el("h1", { class: "veredicto-etq", texto: titulo }),
    el("p", { class: "veredicto-valor", texto })
  ]);
}

// El aviso de fuera de ficción. Sin marco de consola y sin rótulo de personaje
// a propósito: lo que dice es que lo anterior era ficción, así que decirlo con
// la misma voz de la ficción lo desmentiría. Ver docs/00-accesibilidad.md.
export function fueraDeFiccion(lineas) {
  return el("section", { class: "fuera-ficcion", role: "note" },
    lineas.map(l => el("p", { texto: typeof l === "string" ? l : l.texto })));
}

// La instrucción del instrumento, pegada a los ítems y sin marco de consola.
//
// No lleva el rótulo "IA de a bordo" ni su tipografía: es texto del
// cuestionario, igual que en la condición de control, y presentarlo como dicho
// por un personaje sería una diferencia de formato en material del
// instrumento. Ver docs/01-instrumentos.md.
export function instruccionInstrumento(texto) {
  return el("p", { class: "instruccion-instrumento", texto });
}

// Panel que envuelve los ítems para que se lean como una consola de la nave.
export function panelConsola(titulo, hijos) {
  return el("section", { class: "consola consola-panel", "aria-label": titulo }, [
    el("p", { class: "consola-etq", "aria-hidden": "true", texto: titulo }),
    el("div", { class: "consola-cuerpo" }, hijos)
  ]);
}

// --- Un ítem Likert: fieldset + legend + grupo de radios ---
export function itemLikert(item, escala, raiz, valor, alCambiar, alPulsar = null) {
  const fs = el("fieldset", { class: "item" });
  // La raiz ("Yo soy alguien...") va dentro de la leyenda y antes de la frase,
  // que es como se lee en el cuestionario y como tiene que oirse.
  fs.append(el("legend", {}, [
    raiz ? el("span", { class: "raiz", texto: raiz + " " }) : null,
    el("span", { class: "enunciado", texto: item.enunciado })
  ]));

  const grupo = el("div", { class: "opciones", role: "presentation" });
  // Elegir con el raton o el dedo no es lo mismo que pasar por encima con las
  // flechas: con el teclado, cada flecha ya marca una opcion, y si eso avanzase
  // no se podria llegar a la que se quiere. Solo se avisa del primer caso.
  let puntero = 0;
  grupo.addEventListener("pointerdown", () => { puntero = Date.now(); });
  grupo.addEventListener("click", e => {
    if (e.target.matches("input") && Date.now() - puntero < 1000) { puntero = 0; alPulsar?.(); }
  });
  // El numero de puntos lo fija el instrumento y manda en la rejilla: los
  // puntos de una escala tienen que verse como un continuo, todos del mismo
  // tamano y en la misma fila. Si se parten en dos lineas o uno queda mas
  // ancho que el resto, la escala ya no se presenta igual que en papel.
  grupo.style.setProperty("--puntos", String(escala.puntos.length));
  for (const pt of escala.puntos) {
    const idr = `${item.id}_${pt.valor}`;
    const input = el("input", {
      type: "radio", name: item.id, id: idr, value: String(pt.valor),
      onchange: () => alCambiar(item.id, pt.valor)
    });
    if (valor === pt.valor) input.checked = true;
    const etq = el("span", {}, [
      el("span", { class: "valor", texto: String(pt.valor) }),
      el("span", { texto: pt.etiqueta }),
      pt.aclaracion ? el("span", { class: "aclara", texto: pt.aclaracion }) : null
    ]);
    grupo.append(el("label", { class: "opcion", for: idr }, [input, etq]));
  }
  fs.append(grupo);
  return fs;
}

// --- Ítems de ficha: texto, número, opción, duración ---
export function itemFicha(item, valor, alCambiar) {
  const fs = el("fieldset", { class: "item ficha" + (item.id === "SD5" ? " ancho" : "") });
  // La leyenda nombra al grupo, no al campo. Para los campos sueltos de texto
  // o numero hay que apuntar el nombre accesible a ella: si no, un lector de
  // pantalla anuncia "cuadro de edicion" y nada mas, y eso pasaba justo en el
  // campo del identificador, que rellena todo el mundo.
  const idLeyenda = `${item.id}_leyenda`;
  fs.append(el("legend", { id: idLeyenda, texto: item.enunciado }));

  if (item.tipo === "opcion") {
    const sel = el("select", { id: `${item.id}_v`, "aria-labelledby": idLeyenda,
      onchange: e => alCambiar(item.id, e.target.value) },
      [el("option", { value: "", texto: "Elija una opción" }),
       ...item.opciones.map(op => el("option", { value: op, texto: op }))]);
    sel.value = valor || "";
    fs.append(sel);
  } else if (item.tipo === "duracion") {
    // Campos numéricos: clase propia. La de las opciones Likert oculta el input
    // a propósito, porque allí lo visible es el recuadro de al lado.
    const fila = el("div", { class: "campos" });
    const estado = { ...(valor || {}) };
    for (const c of item.campos) {
      const idc = `${item.id}_${c.clave}`;
      const input = el("input", {
        type: "number", id: idc, min: "0", max: "80", inputmode: "numeric",
                // El estado se lee de un objeto compartido, no del valor capturado al
        // dibujar: si no, escribir el segundo campo borraba el primero.
        oninput: e => { estado[c.clave] = e.target.value; alCambiar(item.id, { ...estado }); }
      });
      if (estado[c.clave] != null) input.value = estado[c.clave];
      fila.append(el("div", { class: "campo" }, [
        el("label", { class: "campo-etq", for: idc, texto: c.etiqueta }), input
      ]));
    }
    fs.append(fila);
  } else {
    const idc = `${item.id}_v`;
    const input = el("input", {
      type: item.tipo === "numero" ? "number" : "text", id: idc,
      "aria-labelledby": idLeyenda,
      ...(item.ayuda ? { "aria-describedby": idc + "_a" } : {}),
      ...(item.min != null ? { min: String(item.min) } : {}),
      ...(item.max != null ? { max: String(item.max) } : {}),
      oninput: e => alCambiar(item.id, e.target.value)
    });
    if (valor != null) input.value = valor;
    // Solo lectura cuando el dato ya vino en el enlace: se enseña lo que se va
    // a guardar, pero no se pide escribirlo otra vez. Sigue siendo enfocable,
    // asi que un lector de pantalla lo lee igual.
    if (item.soloLectura) {
      input.readOnly = true;
      input.classList.add("fijo");
    }
    fs.append(input);
    if (item.ayuda) fs.append(el("p", { class: "nota", id: idc + "_a", texto: item.ayuda }));
  }
  return fs;
}

export function botones(lista) {
  return el("div", { class: "acciones" }, lista.map(b => {
    const boton = el("button", {
      type: "button", class: "btn" + (b.primario ? " btn-primario" : ""),
      onclick: b.accion, ...(b.desactivado ? { disabled: "" } : {})
    }, [el("span", { texto: b.texto })]);
    // La flecha es decoración: el nombre accesible sigue siendo la palabra.
    // Un botón cuyo nombre accesible fuese "→" no dice nada a quien lo oye.
    if (b.flecha) {
      boton.classList.add("btn-flecha");
      boton.append(el("span", { class: "flecha", "aria-hidden": "true", texto: "→" }));
    }
    return boton;
  }));
}

// Nombre accesible de un objeto. Es el mismo se dibuje como lista o sobre el
// plano, y es lo que oye quien no ve la imagen.
// El nombre accesible dice lo mismo que se ve, ni mas ni menos. Sobre la
// imagen el rotulo es solo la etiqueta, asi que eso es lo que se oye: decir
// mas daria a quien usa lector de pantalla una informacion que nadie tiene.
//
// En la lista pasa lo contrario y durante un tiempo paso desapercibido: ahi la
// descripcion SI esta en pantalla, debajo de la etiqueta, pero iba marcada
// aria-hidden y no la sustituia nadie. Resultado: el que veia leia dos lineas
// y el que escuchaba oia una. Por eso "enPantalla".
function nombreDe(o, enPantalla = false) {
  // Dos puertas con el mismo rotulo no se distinguen de oido: "lado" dice cual.
  const partes = [o.lado ? `${o.etiqueta}, ${o.lado}` : o.etiqueta];
  if (enPantalla && o.descripcion) partes.push(o.descripcion);
  if (o.hecho) partes.push("ya visitado");
  if (o.accion === "cerrada" && !enPantalla) partes.push("se abrirá más adelante");
  else if (o.desactivado && o.accion !== "cerrada") partes.push("disponible al completar la verificación de este módulo");
  return partes.join(". ");
}

// Las zonas pulsables de la sala.
//
// Van en porcentajes dentro de una capa que ocupa exactamente lo mismo que la
// imagen (.capa-puntos en estilos.css), asi que caen sobre su objeto con
// cualquier tamano de ventana. Cada una se ve siempre, con su nombre encima,
// y no se solapan: lo comprueba tools/prueba-planos.mjs.
export function zonasDeSala(objetos, plano, alElegir) {
  const capa = el("div", { class: "capa-puntos" });
  for (const o of objetos) {
    const z = plano.objetos[o.id]?.zona;
    if (!z) continue;
    const puerta = o.accion === "avanzar" || o.accion === "cerrada";
    const nombre = puerta && !o.desactivado ? o.etiqueta.replace(/cerrada$/, "abierta") : o.etiqueta;
    const b = el("button", {
      type: "button",
      class: "zona" + (o.hecho ? " hecho" : "") + (o.accion === "items" ? " con-items" : "") + (puerta ? " puerta" : ""),
      "aria-label": nombreDe({ ...o, etiqueta: nombre }),
      onclick: () => alElegir(o)
    }, [
      el("span", { class: "rotulo", "aria-hidden": "true", texto: nombre }),
      el("span", { class: "esquinas", "aria-hidden": "true" })
    ]);
    if (o.desactivado) b.disabled = true;
    const [x0, y0, x1, y1] = z;
    Object.assign(b.style, { left: x0 * 100 + "%", top: y0 * 100 + "%",
                             width: (x1 - x0) * 100 + "%", height: (y1 - y0) * 100 + "%" });
    capa.append(b);
  }
  return capa;
}

// El panel de lectura y de preguntas. Uno solo para todo el juego: mismo sitio,
// mismo tamano y fondo opaco, con el objeto a la vista al lado. Lo de arriba y
// lo de abajo no se mueven; si algo no cabe, se desplaza lo de en medio.
export function panel({ titulo, progreso = "", instruccion = [], cuerpo = [], izquierda = null, medio = null, derecha = null, clase = "" }) {
  const boton = (b, c) => b && el("button", { type: "button", class: "btn " + c, onclick: b.accion,
                                              ...(b.desactivado ? { disabled: "" } : {}), texto: b.texto });
  return el("section", { class: "tablero " + clase, "aria-label": titulo }, [
    el("div", { class: "tablero-cabeza" }, [
      el("h1", { texto: titulo }), progreso ? el("p", { texto: progreso }) : null ]),
    ...[].concat(instruccion).filter(Boolean),
    el("div", { class: "tablero-cuerpo" }, [el("div", { class: "tablero-centro" }, cuerpo)]),
    el("div", { class: "tablero-pie" }, [
      boton(izquierda, "") || el("span"),
      el("div", { class: "tablero-avance" }, [boton(medio, ""), boton(derecha, "btn-primario")]) ])
  ]);
}

// Un puzle: un dibujo y varias opciones. Al elegir una se dibuja su camino. No
// puntua, no se guarda y no se dice si es la buena: se ve.
const SVG = "http://www.w3.org/2000/svg";
export function puzle(p) {
  const dibujo = el("div", { class: "puzle-dibujo", role: "img", "aria-label": p.descripcion });
  dibujo.innerHTML = p.dibujo;               // archivo propio, no entrada de nadie
  const svg = dibujo.querySelector("svg");
  const nodo = (t, a) => { const e = document.createElementNS(SVG, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const opciones = el("div", { class: "puzle-opciones", role: "group", "aria-label": p.pregunta });
  for (const k of Object.keys(p.caminos)) {
    const b = el("button", { type: "button", class: "btn", "aria-pressed": "false", texto: `${p.nombre} ${k}`, onclick: () => {
      svg.querySelector(".marca")?.remove();
      const g = nodo("g", { class: "marca" });
      for (const [color, ancho] of p.trazo)
        g.append(nodo("path", { d: p.caminos[k], class: "traza", stroke: color, "stroke-width": ancho, pathLength: 1 }));
      if (p.llega && k === p.buena) g.append(nodo("circle", { class: "llega", ...p.llega }));
      svg.append(g);
      for (const x of opciones.children) x.setAttribute("aria-pressed", String(x === b));
      anunciar((k === p.buena ? p.si : p.no).replace("@", k));
    } });
    opciones.append(b);
  }
  return el("div", { class: "puzle" }, [dibujo, opciones]);
}

// La banda de dialogo, anclada abajo sobre la escena. Es la de VASSIP: alli era
// un DialoguePanel pegado al borde inferior, a todo lo ancho.
// La regla cruza la pantalla de margen a margen; el texto arranca en el margen
// izquierdo y se queda en 46rem. El porque, en estilos.css.
export function banda(lineas, etiqueta = "IA de a bordo", extra = null) {
  return el("div", { class: "banda" }, [
    el("hr", { class: "banda-regla", "aria-hidden": "true" }),
    el("div", { class: "banda-caja" }, [
      el("p", { class: "banda-etq", "aria-hidden": "true", texto: etiqueta }),
      ...lineas.map(l => el("p", { texto: typeof l === "string" ? l : l.texto })),
      extra
    ])
  ]);
}

// Todo lo que se lee o se responde flota sobre la escena, no debajo de ella.
// Un solo contenedor para que el dialogo y la consola compartan el mismo
// margen superior y no se metan debajo de la barra.
export function flotante(hijos) {
  return el("div", { class: "flotante" }, hijos);
}

export function consolaFlotante(titulo, hijos) {
  return flotante([
    el("section", { class: "consola consola-panel", "aria-label": titulo }, [
      el("p", { class: "consola-etq", "aria-hidden": "true", texto: titulo }),
      el("div", { class: "consola-cuerpo" }, hijos)
    ])
  ]);
}

// Los objetos de una sala, en lista. Es el respaldo cuando una sala todavía no
// tiene plano. Son botones reales: el tabulador los recorre y el nombre
// accesible dice qué son, qué contienen y si ya se han visitado. Eso es lo que
// permite que alguien que no ve recorra la sala igual que quien la ve.
export function objetosDeSala(objetos, alElegir) {
  return el("ul", { class: "objetos" }, objetos.map(o => {
    const b = el("button", {
      type: "button",
      class: (o.hecho ? "hecho " : "") + (o.accion === "items" ? "con-items" : ""),
      "aria-label": nombreDe(o, true),
      onclick: () => alElegir(o)
    }, [
      el("span", { class: "etiqueta", "aria-hidden": "true", texto: o.etiqueta }),
      o.descripcion ? el("span", { class: "sub", "aria-hidden": "true", texto: o.descripcion }) : null
    ]);
    if (o.desactivado) b.disabled = true;
    return el("li", {}, b);
  }));
}
