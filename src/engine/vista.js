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
export function itemLikert(item, escala, raiz, valor, alCambiar) {
  const fs = el("fieldset", { class: "item" });
  fs.append(el("legend", { texto: item.enunciado }));
  if (raiz) fs.prepend(el("p", { class: "raiz", texto: raiz }));

  const grupo = el("div", { class: "opciones", role: "presentation" });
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
  const fs = el("fieldset", { class: "item" });
  // La leyenda nombra al grupo, no al campo. Para los campos sueltos de texto
  // o numero hay que apuntar el nombre accesible a ella: si no, un lector de
  // pantalla anuncia "cuadro de edicion" y nada mas, y eso pasaba justo en el
  // campo del identificador, que rellena todo el mundo.
  const idLeyenda = `${item.id}_leyenda`;
  fs.append(el("legend", { id: idLeyenda, texto: item.enunciado }));

  if (item.tipo === "opcion") {
    const grupo = el("div", { class: "opciones-lista", role: "presentation" });
    item.opciones.forEach((op, i) => {
      const idr = `${item.id}_${i}`;
      const input = el("input", {
        type: "radio", name: item.id, id: idr, value: op,
        onchange: () => alCambiar(item.id, op)
      });
      if (valor === op) input.checked = true;
      grupo.append(el("label", { class: "opcion", for: idr }, [
        input, el("span", {}, [el("span", { texto: op })])
      ]));
    });
    fs.append(grupo);
  } else if (item.tipo === "duracion") {
    // Campos numéricos: clase propia. La de las opciones Likert oculta el input
    // a propósito, porque allí lo visible es el recuadro de al lado.
    const fila = el("div", { class: "campos" });
    const estado = { ...(valor || {}) };
    for (const c of item.campos) {
      const idc = `${item.id}_${c.clave}`;
      const input = el("input", {
        type: "number", id: idc, min: "0", max: "80", inputmode: "numeric",
        placeholder: "0",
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
  const partes = [o.etiqueta];
  if (enPantalla && o.descripcion) partes.push(o.descripcion);
  if (o.hecho) partes.push("ya visitado");
  if (o.desactivado) partes.push("disponible al completar la verificación de este módulo");
  return partes.join(". ");
}

// La sala no es una imagen dentro de la pagina: es la pantalla. El render de
// Unity ocupa todo y los objetos van encima, cada uno donde esta de verdad.
//
// El render se encuadra con object-fit: cover, asi que recorta, y un porcentaje
// no cae donde cae el objeto. Hay que calcular el rectangulo que la imagen
// ocupa de verdad y colocar los puntos ahi, en pixeles, y rehacerlo cuando
// cambia el tamano de la ventana.
let capaViva = null;

function colocarPuntos(capa) {
  const vw = window.innerWidth, vh = window.innerHeight;
  const escala = Math.max(vw / 16, vh / 9);          // el render es 16:9
  const w = 16 * escala, h = 9 * escala;
  const x0 = (vw - w) / 2, y0 = (vh - h) / 2;
  for (const b of capa.children) {
    b.style.left = (x0 + parseFloat(b.dataset.x) * w) + "px";
    b.style.top = (y0 + parseFloat(b.dataset.y) * h) + "px";
    b.style.width = Math.max(44, parseFloat(b.dataset.ancho) * w) + "px";
    b.style.height = Math.max(44, parseFloat(b.dataset.alto) * h) + "px";
  }
}

export function puntosDelPlano(objetos, puntos, alElegir) {
  const capa = el("div", { class: "capa-puntos" });
  for (const o of objetos) {
    const p = puntos[o.id];
    if (!p) continue;
    const b = el("button", {
      type: "button",
      class: "punto" + (o.hecho ? " hecho" : "") + (o.accion === "items" ? " con-items" : "")
             + (p.y > 0.66 ? " arriba" : "")
             + (p.x < 0.22 ? " izquierda" : p.x > 0.78 ? " derecha" : ""),
      "aria-label": nombreDe(o),
      onclick: () => alElegir(o)
    }, [
      el("span", { class: "diana", "aria-hidden": "true" }),
      el("span", { class: "rotulo", "aria-hidden": "true" }, [
        el("span", { class: "rotulo-txt", texto: o.etiqueta })
      ])
    ]);
    if (o.desactivado) b.disabled = true;
    Object.assign(b.dataset, { x: p.x, y: p.y, ancho: p.ancho, alto: p.alto });
    capa.append(b);
  }
  if (capaViva) window.removeEventListener("resize", capaViva);
  capaViva = () => colocarPuntos(capa);
  window.addEventListener("resize", capaViva);
  setTimeout(capaViva, 0);
  return capa;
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
