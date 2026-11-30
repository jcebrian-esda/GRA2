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
  fs.append(el("legend", { texto: item.enunciado }));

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
      ...(item.min != null ? { min: String(item.min) } : {}),
      ...(item.max != null ? { max: String(item.max) } : {}),
      oninput: e => alCambiar(item.id, e.target.value)
    });
    if (valor != null) input.value = valor;
    fs.append(input);
  }
  return fs;
}

export function botones(lista) {
  return el("div", { class: "acciones" },
    lista.map(b => el("button", {
      type: "button", class: "btn" + (b.primario ? " btn-primario" : ""),
      texto: b.texto, onclick: b.accion, ...(b.desactivado ? { disabled: "" } : {})
    })));
}

// Los objetos de una sala. Son botones reales: el tabulador los recorre y el
// nombre accesible dice qué son, qué contienen y si ya se han visitado. Eso es
// lo que permite que alguien que no ve recorra la sala igual que quien la ve.
export function objetosDeSala(objetos, alElegir) {
  return el("ul", { class: "objetos" }, objetos.map(o => {
    const partes = [o.etiqueta];
    if (o.descripcion) partes.push(o.descripcion);
    if (o.hecho) partes.push("ya visitado");
    if (o.desactivado) partes.push("disponible al completar la verificación de este módulo");

    const b = el("button", {
      type: "button",
      class: (o.hecho ? "hecho " : "") + (o.accion === "items" ? "con-items" : ""),
      "aria-label": partes.join(". "),
      onclick: () => alElegir(o)
    }, [
      el("span", { class: "etiqueta", "aria-hidden": "true", texto: o.etiqueta }),
      o.descripcion ? el("span", { class: "sub", "aria-hidden": "true", texto: o.descripcion }) : null
    ]);
    if (o.desactivado) b.disabled = true;
    return el("li", {}, b);
  }));
}
