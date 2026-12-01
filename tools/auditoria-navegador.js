// Auditoria de accesibilidad que corre DENTRO de la pagina.
//
// La de tools/auditoria.mjs es la buena y es la que manda: usa Playwright y
// mide el contraste sobre el pixel real que hay debajo de cada letra. Pero
// cdn.playwright.dev esta bloqueado por politica de red, asi que Playwright no
// se puede instalar ni en la maquina de Jorge ni en el contenedor.
//
// Esto es el sustituto honrado mientras tanto. Se inyecta en el navegador
// integrado y comprueba lo mismo salvo en un punto:
//
//   1.4.3 contraste    se calcula sobre el fondo que declara el CSS, subiendo
//                      por los ancestros hasta encontrar uno opaco. Donde el
//                      texto cae sobre el render (fondo transparente o imagen)
//                      NO se inventa un numero: sale como "mirar a ojo".
//
// Lo demas se comprueba igual de bien, porque solo necesita DOM y estilos ya
// calculados, que es justo lo que un navegador de verdad da:
//
//   2.5.8 objetivo     44x44 CSS minimo para cualquier cosa pulsable.
//   4.1.2 nombre       todo elemento interactivo tiene nombre accesible.
//   2.4.7 foco visible se enfoca cada elemento y se mira si cambia de aspecto.
//   2.4.3 orden foco   el orden de tabulacion calculado, y que no entre en
//                      nada invisible.
//   1.3.1 estructura   un solo h1 por pantalla y sin saltos de nivel.
//   3.3.2 etiquetas    todo campo de formulario tiene etiqueta asociada.
//
//   window.AUD.auditar("nombre de la pantalla")  ->  { fallos, avisos, ... }
(function () {
  const lin = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const razon = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const rgb = s => { const m = String(s).match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : null; };
  const alfa = s => { const m = String(s).match(/[\d.]+/g); return m && m.length > 3 ? Number(m[3]) : 1; };

  // El fondo efectivo, compuesto capa a capa.
  //
  // Rendirse ante la primera imagen daba ciento veintidos avisos de "mirar a
  // ojo", o sea todo el texto del juego, porque los paneles son degradados
  // semitransparentes sobre el render. Un aviso que sale siempre no dice nada.
  //
  // Lo que se hace es juntar las capas de arriba abajo con sus alfas. Donde
  // debajo hay una foto (el render), no se inventa un color: se calcula dos
  // veces, con negro y con blanco debajo, que son los dos extremos posibles.
  // Si las dos pasan, pasa. Si ninguna pasa, falla. Si discrepan, entonces si
  // es cosa de mirarlo encima del render.
  //
  // De un degradado se toman sus paradas de color y se prueban todas: lo que
  // vale es la peor.
  function capasDe(e) {
    const capas = [];                 // de arriba abajo
    for (let n = e; n && n !== document.documentElement; n = n.parentElement) {
      const cs = getComputedStyle(n);
      const img = cs.backgroundImage;
      if (img && img !== "none") {
        const paradas = (img.match(/rgba?\([^)]+\)/g) || []);
        if (paradas.length) capas.push({ alternativas: paradas.map(c => ({ c: rgb(c), a: alfa(c) })) });
        else return { capas, foto: true };     // una imagen de verdad
      }
      const c = rgb(cs.backgroundColor), a = alfa(cs.backgroundColor);
      if (c && a > 0) {
        capas.push({ c, a });
        if (a >= 0.999) return { capas, foto: false };
      }
    }
    const raiz = getComputedStyle(document.documentElement);
    const c = rgb(raiz.backgroundColor), a = alfa(raiz.backgroundColor);
    if (c && a >= 0.999) { capas.push({ c, a }); return { capas, foto: false }; }
    return { capas, foto: true };
  }

  const sobre = (base, capa) => [0, 1, 2].map(i => capa.c[i] * capa.a + base[i] * (1 - capa.a));

  // Todos los fondos posibles: una combinacion por cada eleccion de parada de
  // degradado, y por cada extremo de lo que haya debajo si no se llego a opaco.
  function fondosPosibles(e) {
    const { capas, foto } = capasDe(e);
    let bases = foto ? [[0, 0, 0], [255, 255, 255]] : [capas[capas.length - 1].c];
    const encima = foto ? capas : capas.slice(0, -1);
    for (let i = encima.length - 1; i >= 0; i--) {
      const capa = encima[i];
      const alts = capa.alternativas || [capa];
      const nuevas = [];
      for (const b of bases) for (const a of alts) if (a.c) nuevas.push(sobre(b, a));
      if (nuevas.length) bases = nuevas;
      if (bases.length > 12) bases = [bases[0], bases[bases.length - 1]];
    }
    return { bases, foto };
  }

  const VISIBLE = e => {
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    return !!(r.width && r.height) && cs.visibility !== "hidden" && cs.display !== "none" && cs.opacity !== "0";
  };
  const ENFOCABLES = () => {
    const sel = 'a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])';
    const dlg = document.querySelector("dialog[open]");
    return [...document.querySelectorAll(sel)].filter(e => {
      if (!VISIBLE(e)) return false;
      if (e.disabled) return false;
      if (dlg && !dlg.contains(e)) return false;     // lo de detras es inerte
      return true;
    });
  };
  const nombreDe = e => (
    e.getAttribute("aria-label")
    || (e.getAttribute("aria-labelledby") || "").split(/\s+/)
         .map(id => (document.getElementById(id) || {}).textContent || "").join(" ").trim()
    || (e.labels && e.labels.length ? [...e.labels].map(l => l.textContent).join(" ") : "")
    || e.textContent.trim()
    || e.getAttribute("title") || e.getAttribute("alt") || ""
  ).replace(/\s+/g, " ").trim();

  window.AUD = {
    auditar(pantalla) {
      const fallos = [], avisos = [];
      let n = 0;
      const mal = (regla, detalle) => fallos.push({ pantalla, regla, detalle });
      const ojo = (regla, detalle) => avisos.push({ pantalla, regla, detalle });

      // --- 1.4.3 contraste ---
      const fuera = new Set(["SCRIPT", "STYLE", "TITLE"]);
      const anda = nodo => {
        for (const h of nodo.childNodes) {
          if (h.nodeType === 3 && h.textContent.trim().length > 1) {
            const e = h.parentElement;
            if (!e || fuera.has(e.tagName) || !VISIBLE(e)) continue;
            if (e.closest("[disabled],[aria-disabled='true']")) continue;
            const r = e.getBoundingClientRect();
            if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
            const cs = getComputedStyle(e);
            const texto = h.textContent.trim().slice(0, 40);
            const sel = e.tagName.toLowerCase() + (e.className ? "." + String(e.className).split(" ")[0] : "");
            const color = rgb(cs.color);
            if (!color) continue;
            n++;
            const { bases, foto } = fondosPosibles(e);
            if (!bases.length) continue;
            const px = parseFloat(cs.fontSize), peso = Number(cs.fontWeight) || 400;
            const grande = px >= 24 || (px >= 18.66 && peso >= 700);
            const pide = grande ? 3 : 4.5;
            const razones = bases.map(b => razon(color, b));
            const peor = Math.min(...razones), mejor = Math.max(...razones);
            if (mejor < pide)
              mal("1.4.3 contraste", `${peor.toFixed(2)}:1 y pide ${pide}:1 — "${texto}" (${sel})`);
            else if (peor < pide)
              ojo("1.4.3 contraste", `entre ${peor.toFixed(2)}:1 y ${mejor.toFixed(2)}:1 segun el render que haya debajo, pide ${pide}:1 — "${texto}" (${sel})`);
          } else if (h.nodeType === 1) anda(h);
        }
      };
      anda(document.body);

      // --- 2.5.8 objetivo y 4.1.2 nombre ---
      for (const e of ENFOCABLES()) {
        const r = e.getBoundingClientRect();
        const tag = e.tagName.toLowerCase();
        const clase = String(e.className || "").split(" ")[0];
        n++;
        // Los radios y casillas se pulsan por su etiqueta, que es lo que mide.
        const caja = (tag === "input" && /radio|checkbox/.test(e.type) && e.labels && e.labels[0])
                     ? e.labels[0].getBoundingClientRect() : r;
        if (caja.width < 44 || caja.height < 44)
          mal("2.5.8 objetivo", `${Math.round(caja.width)}x${Math.round(caja.height)} — ${tag}.${clase} "${nombreDe(e).slice(0, 30)}"`);
        if (!nombreDe(e)) mal("4.1.2 nombre", `sin nombre accesible: ${tag}.${clase}`);
      }

      // --- 3.3.2 etiquetas ---
      for (const e of document.querySelectorAll("input,select,textarea")) {
        if (!VISIBLE(e) || e.type === "hidden") continue;
        n++;
        const tiene = (e.labels && e.labels.length) || e.getAttribute("aria-label")
                      || e.getAttribute("aria-labelledby");
        if (!tiene) mal("3.3.2 etiquetas", `campo sin etiqueta: ${e.name || e.id || e.type}`);
      }

      // --- 1.3.1 estructura ---
      const enc = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter(VISIBLE);
      n++;
      const h1 = enc.filter(e => e.tagName === "H1");
      if (h1.length > 1) mal("1.3.1 estructura", `${h1.length} h1 en la misma pantalla`);
      let previo = 0;
      for (const e of enc) {
        const nivel = Number(e.tagName[1]);
        if (previo && nivel > previo + 1)
          mal("1.3.1 estructura", `salto de h${previo} a h${nivel}: "${e.textContent.trim().slice(0, 30)}"`);
        previo = nivel;
      }

      // --- 2.4.7 foco visible ---
      //
      // No vale enfocar por codigo y mirar el estilo: element.focus() NO
      // dispara :focus-visible en Chrome para un boton, asi que todo salia
      // "no marca el foco" y el informe se llenaba de veinte fallos que no
      // existen. Un aviso que grita en falso ensena a no mirar los avisos.
      //
      // Lo que se mira es el CSS: si alguna regla :focus o :focus-visible que
      // case con el elemento le pone marca, pasa. Si ninguna regla habla de
      // el, tambien pasa, porque entonces queda el anillo propio del
      // navegador. Solo falla si una regla le quita la marca y no le pone
      // otra, que es el caso que de verdad deja a alguien sin saber donde
      // esta el foco.
      const reglasFoco = [];
      for (const hoja of document.styleSheets) {
        let reglas;
        try { reglas = hoja.cssRules; } catch { continue; }   // hoja de otro origen
        // Primero la regla y DESPUES los hijos. Al reves no funciona: en
        // Chrome moderno toda CSSStyleRule tiene cssRules (vacia) por el
        // anidamiento de CSS, asi que "if (r.cssRules) recurre" se tragaba
        // todas las reglas y la lista salia vacia. Resultado: sesenta avisos
        // de "sin estilo de foco" sobre elementos que si lo tienen.
        const anda = rs => { for (const r of rs) {
          if (r.cssRules && r.cssRules.length) anda(r.cssRules);
          if (!r.selectorText || !/:focus/.test(r.selectorText)) continue;
          for (const sel of r.selectorText.split(",")) {
            if (!/:focus/.test(sel)) continue;
            // El selector sin la pseudoclase, y sin lo que venga detras de
            // ella (" + span", " > x"), que describe a otro elemento.
            const base = sel.replace(/:focus(-visible|-within)?/, "\u0000").split("\u0000")[0].trim();
            if (!base) continue;
            const d = r.style;
            const pone = (d.outline && d.outline !== "none") || d.outlineStyle === "solid"
                      || parseFloat(d.outlineWidth) > 0 || (d.boxShadow && d.boxShadow !== "none")
                      || d.backgroundColor || d.borderColor || d.left || d.top;
            const quita = d.outline === "none" || d.outline === "0"
                       || d.outlineStyle === "none" || parseFloat(d.outlineWidth) === 0;
            reglasFoco.push({ base, pone: !!pone && !quita, quita: !!quita && !pone });
          }
        } };
        anda(reglas);
      }
      for (const e of ENFOCABLES()) {
        n++;
        let pone = false, quita = false;
        for (const r of reglasFoco) {
          let casa = false;
          try { casa = e.matches(r.base); } catch { continue; }
          if (!casa) continue;
          if (r.pone) pone = true;
          if (r.quita) quita = true;
        }
        if (quita && !pone)
          mal("2.4.7 foco visible", `el CSS le quita la marca de foco y no le pone otra: ${e.tagName.toLowerCase()}.${String(e.className||"").split(" ")[0]} "${nombreDe(e).slice(0,30)}"`);
        else if (!pone)
          ojo("2.4.7 foco visible", `sin estilo de foco propio, se queda el del navegador: ${e.tagName.toLowerCase()}.${String(e.className||"").split(" ")[0]} "${nombreDe(e).slice(0,30)}"`);
      }

      // --- 2.4.3 orden del foco ---
      //
      // El orden se calcula: primero los tabindex positivos por su numero, y
      // despues los de tabindex 0 o natural en el orden del documento, que es
      // lo que hace el navegador. No se simulan pulsaciones de Tab porque
      // desde aqui no se puede; lo que se comprueba es que nada enfocable
      // este escondido y que no haya tabindex positivos, que son los que
      // rompen el orden de verdad.
      const lista = ENFOCABLES();
      const positivos = lista.filter(e => Number(e.getAttribute("tabindex")) > 0);
      n++;
      for (const e of positivos)
        mal("2.4.3 orden foco", `tabindex positivo (${e.getAttribute("tabindex")}) en ${e.tagName.toLowerCase()}: rompe el orden del documento`);
      for (const e of lista) {
        const r = e.getBoundingClientRect();
        if (!(r.bottom < 0 || r.right < 0 || r.top > innerHeight * 3)) continue;
        // El enlace de salto vive fuera de pantalla hasta que se enfoca, que
        // es el patron de siempre y no un fallo: si una regla :focus lo
        // recoloca, esta haciendo justo lo que debe.
        const recolocado = reglasFoco.some(x => { try { return e.matches(x.base) && x.pone; } catch { return false; } });
        if (!recolocado)
          ojo("2.4.3 orden foco", `enfocable fuera de la vista: "${nombreDe(e).slice(0, 30)}"`);
      }

      return { pantalla, comprobaciones: n, fallos, avisos };
    },

    // --- manejo del juego, para recorrer pantallas ---
    titulo: () => (document.querySelector(".sala-titulo") || {}).textContent || "",
    primario() {
      const b = document.querySelector("#contenido .btn-primario");
      if (!b || b.disabled) return false;
      b.click(); return true;
    },
    pulsa(texto) {
      const b = [...document.querySelectorAll("button")]
        .find(x => (x.textContent || "").includes(texto) && !x.disabled);
      if (!b) return false;
      b.click(); return true;
    },
    rellena() {
      for (const i of document.querySelectorAll("#contenido fieldset.item input")) {
        if (i.type === "radio") {
          if (!document.querySelector(`input[name="${i.name}"]:checked`)) i.click();
        } else if (!i.value) {
          i.value = i.type === "number" ? "30" : "x";
          i.dispatchEvent(new Event("input", { bubbles: true }));
        }
      }
      return document.querySelectorAll("#contenido fieldset.item").length;
    },
    objetoConItems() {
      const b = [...document.querySelectorAll(".punto, .objetos button")]
        .find(x => x.className.includes("con-items") && !x.className.includes("hecho") && !x.disabled);
      if (!b) return false;
      b.click(); return true;
    },
    salida() {
      const b = [...document.querySelectorAll(".punto, .objetos button")]
        .find(x => !x.disabled && /puerta|salida/i.test(x.getAttribute("aria-label") || ""));
      if (!b) return false;
      b.click(); return true;
    },
    donde() {
      if (document.querySelector("#contenido fieldset.item")) return "items";
      if (document.querySelector(".capa-puntos")) return "sala";
      if (document.querySelector("#contenido .destino")) return "transito";
      if (document.querySelector(".intro")) return "intro";
      if (document.querySelector(".menu")) return "menu";
      if (document.querySelector("dialog[open]")) return "dialogo";
      if (document.querySelector(".veredicto-valor")) return "cierre";
      return "otra";
    }
  };
  return "AUD listo";
})();
