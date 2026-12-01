// Prueba de la pantalla de inicio, sin navegador.
//
//   npm install jsdom && node tools/prueba-inicio.mjs
//
// Comprueba lo que esa pantalla tiene que garantizar: que esta fuera de la
// ficcion, que el video de fondo no interfiere con los lectores de pantalla,
// que los creditos cumplen las obligaciones de atribucion de los instrumentos y
// de los assets, y que no se entra al juego sin consentimiento informado.

import { JSDOM } from "jsdom";
import fs from "fs"; import path from "path";
const RAIZ = process.env.RAIZ || new URL("..", import.meta.url).pathname;
const dom = new JSDOM(fs.readFileSync(path.join(RAIZ,"index.html"),"utf8"),
  { url:"http://local/?PROLIFIC_PID=abcdefghij0123456789ABCD", runScripts:"outside-only", pretendToBeVisual:true });
const { window } = dom;
global.window = window; global.document = window.document;
Object.defineProperty(global,"navigator",{value:window.navigator,configurable:true});
Object.defineProperty(global,"location",{value:window.location,configurable:true});
Object.defineProperty(global,"crypto",{value:{randomUUID:()=>"t"},configurable:true});
global.matchMedia = () => ({ matches:false, addEventListener(){} });
const store={}; global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]};
window.HTMLDialogElement.prototype.showModal=function(){this.open=true};
window.HTMLDialogElement.prototype.close=function(){this.open=false};
window.HTMLMediaElement.prototype.play=function(){return Promise.resolve()};
window.HTMLMediaElement.prototype.load=function(){};
global.fetch = async r => { const f=path.join(RAIZ,r.replace(/^\//,"")); return fs.existsSync(f)
  ? {ok:true,status:200,json:async()=>JSON.parse(fs.readFileSync(f,"utf8"))} : {ok:false,status:404}; };
const fallos=[]; const ok=(c,m)=>c?console.log("  ✓ "+m):(fallos.push(m),console.log("  ✗ "+m));
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const btn = t => $$(".menu .btn").find(b=>b.textContent===t);

await import(path.join(RAIZ,"src/engine/motor.js"));
await new Promise(r=>setTimeout(r,150));
console.log("0. Aviso de sonido antes de todo");
ok(document.body.dataset.fase === "aviso", "el aviso va antes del menu");
ok(document.body.textContent.includes("Este juego tiene sonido"), "dice que el juego suena");
// atravesar el aviso de sonido
const entrar = [...document.querySelectorAll("#contenido .acciones .btn")].find(b=>b.textContent.startsWith("Entrar"));
if (entrar) entrar.click();
await new Promise(r=>setTimeout(r,80));

console.log("1. Pantalla de inicio");
ok($(".inicio"), "arranca en el menu, no en la ficcion");
ok($$(".menu .btn").length === 4, `cuatro botones (hay ${$$(".menu .btn").length})`);
ok($$(".menu .btn").map(b=>b.textContent).join(" | ") === "Jugar | Cómo jugar | Accesibilidad | Créditos",
   "los acordados: " + $$(".menu .btn").map(b=>b.textContent).join(", "));
ok($("nav.menu")?.getAttribute("aria-label") === "Menú principal", "el menu tiene etiqueta accesible");
ok(document.body.dataset.fase === "inicio", "el cuerpo marca la fase de inicio");
ok($(".inicio .marca h1")?.textContent === "VASSIP", "el juego se llama VASSIP: " + $(".inicio .marca h1")?.textContent);
// La portada es solo el nombre, decidido el 1 de diciembre: con el distintivo
// encima y el subtitulo debajo se leia como una ficha tecnica. Se comprueba
// que no han vuelto, y que tampoco se han escondido para lectores de pantalla,
// que seria darle a quien escucha algo que nadie mas tiene.
ok(!$(".inicio .subtitulo") && !$(".inicio .distintivo"),
   "y no lleva nada mas alrededor");
ok($(".inicio .marca").children.length === 1, "la marca es una sola linea");
ok($(".btn-sonido"), "hay un control de sonido visible");
ok($(".btn-sonido")?.hasAttribute("aria-pressed"), "el control de sonido dice si esta activado");
ok($(".barra"), "la barra de progreso existe aunque el menu la oculte");

console.log("\n2. Video de fondo");
const vid = $("#video-fondo");
ok(vid, "hay elemento de video");
ok(vid.getAttribute("src") === "assets/video/inicio.mp4", "carga el video de VASSIP: " + vid.getAttribute("src"));
ok(vid.hasAttribute("muted"), "el atributo muted esta puesto: el autoplay nunca falla");
ok(vid.hasAttribute("loop"), "el video va en bucle, como en VASSIP");
ok(vid.getAttribute("poster")?.includes("poster"), "tiene poster para movimiento reducido");
ok($("#escena").getAttribute("aria-hidden") === "true", "el fondo esta oculto a lectores de pantalla");
ok($(".velo"), "el velo sigue entre el video y la interfaz");

console.log("\n3. Como se juega");
btn("Cómo jugar").click();
ok(document.body.textContent.includes("El juego te lleva solo"), "explica que no hay que moverse");
ok(document.body.textContent.includes("tabulador"), "menciona la navegacion por teclado");
ok(document.body.textContent.includes("No hay respuestas correctas"), "dice que no hay respuesta correcta");
$(".btn-primario").click(); ok($(".inicio"), "vuelve al menu");

console.log("\n4. Creditos");
btn("Créditos").click();
const txt = document.body.textContent;
ok(txt.includes("Soto") && txt.includes("Schaufeli") && txt.includes("Carmeli"), "cita los tres instrumentos");
ok(txt.includes("Quaternius") && txt.includes("CC0"), "atribuye los assets con su licencia");
ok(txt.includes("JetBrains Mono") && txt.includes("Open Font License"), "y la tipografia con la suya");
ok(txt.includes("PI23/559"), "incluye la referencia del CEICA");
// La nota de uso no comercial salio de los creditos: la obligacion es no
// usarlos comercialmente, no anunciarselo al participante. La declaracion vive
// en docs/03-licencias-assets.md. Lo que si tiene que estar es la referencia
// de la adaptacion española de la escala de autoeficacia creativa.
ok(!txt.includes("no comercial"), "no le cuenta al participante una condicion que no es suya");
ok(txt.includes("Cebrián") && txt.includes("Acta Psychologica"),
   "cita la adaptacion española de la escala de autoeficacia creativa");
ok(txt.includes("Gallardo-Pujol"), "y la version española del BFI-2-S");
$(".btn-primario").click(); ok($(".inicio"), "vuelve al menu");

console.log("\n5. Consentimiento antes de jugar");
btn("Jugar").click();
ok($("#consentimiento").open, "pide consentimiento y no entra directo");
const ct = $("#cons-texto").textContent;
ok(ct.includes("quince y veinte minutos"), "dice cuanto dura");
// El consentimiento ya no dice "seudonimizada" a secas: dice los dos momentos.
// Al recoger, el identificador esta junto a las respuestas; antes de analizar
// se separa. Decir "anonimo" del primer momento seria falso.
ok(ct.includes("identificador que escribas"), "dice que el identificador se guarda con las respuestas");
ok(/se separa de las respuestas/.test(ct), "y que se separa antes de analizar");
ok(/No se publicará ningún dato que permita identificarte/.test(ct), "y que no se publica nada identificable");
ok(ct.includes("PI23/559"), "cita la aprobacion etica");
ok(!/\bnull\b|\bundefined\b/.test(ct), "no imprime null ni undefined en el consentimiento");
$("#cons-no").click();
ok(document.body.textContent.includes("No se ha guardado"), "rechazar no guarda nada");
console.log(fallos.length?`\nFALLOS: ${fallos.length}`:"\nTodo correcto.");
process.exit(fallos.length?1:0);
