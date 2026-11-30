/**
 * VASSIP · recogida de respuestas
 *
 * Script ligado a una hoja de cálculo. Recibe el envío del juego y escribe una
 * fila por participante.
 *
 * Instalación paso a paso en docs/07-endpoint.md.
 *
 * Tres cosas que este script hace a propósito:
 *
 * 1. NO pierde campos. Las columnas se crean solas a partir de lo que llega.
 *    Si mañana el juego manda un dato nuevo, aparece una columna nueva al final
 *    en vez de perderse en silencio.
 * 2. NO pisa filas. Usa LockService, porque dos participantes pueden terminar
 *    en el mismo segundo y appendRow sin candado se come una de las dos.
 * 3. NO interpreta el identificador. Llega como llegó, sea de Prolific, un
 *    correo o cualquier otra cosa, y se guarda tal cual junto a lo que el juego
 *    cree que es. Limpiar se puede hacer después; recuperar lo perdido, no.
 */

var HOJA = 'respuestas';
var HOJA_CRUDO = 'crudo';

function doPost(e) {
  var candado = LockService.getScriptLock();
  try {
    candado.waitLock(30000);
  } catch (err) {
    return respuesta({ ok: false, motivo: 'ocupado' });
  }
  try {
    var texto = (e && e.postData && e.postData.contents) || '';
    var datos = JSON.parse(texto);

    // El crudo primero y siempre. Si lo de abajo falla por lo que sea, el
    // envio no se ha perdido.
    guardarCrudo(texto);

    escribirFila(aplanar(datos));
    return respuesta({ ok: true });
  } catch (err) {
    return respuesta({ ok: false, motivo: String(err) });
  } finally {
    candado.releaseLock();
  }
}

function doGet() {
  return respuesta({ ok: true, nota: 'Endpoint de VASSIP. Las respuestas se envian por POST.' });
}

function respuesta(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Una fila con el JSON entero, por si hubiera que reconstruir algo. */
function guardarCrudo(texto) {
  var libro = SpreadsheetApp.getActive();
  var hoja = libro.getSheetByName(HOJA_CRUDO) || libro.insertSheet(HOJA_CRUDO);
  if (hoja.getLastRow() === 0) hoja.appendRow(['recibido', 'json']);
  hoja.appendRow([new Date(), texto]);
}

/**
 * De objeto anidado a pares columna/valor.
 * Las respuestas y los tiempos salen como una columna por item, que es como se
 * analizan. El resto de objetos y listas van como JSON en una sola columna.
 */
function aplanar(d) {
  var fila = {};
  fila['recibido'] = new Date();

  var sueltos = ['sesion_id', 'participante', 'participante_tipo', 'participante_fuente',
                 'participante_url', 'despliegue', 'inicio', 'fin', 'duracion_min',
                 'veredicto', 'n_contenidos_abiertos', 'tiempo_en_opcionales_ms',
                 'dispositivo', 'ventana'];
  for (var i = 0; i < sueltos.length; i++) {
    var k = sueltos[i];
    if (d[k] !== undefined && d[k] !== null) fila[k] = d[k];
  }

  var ajustes = d.ajustes || {};
  for (var a in ajustes) if (ajustes.hasOwnProperty(a)) fila['ajuste_' + a] = ajustes[a];

  var resp = d.respuestas || {};
  for (var r in resp) {
    if (!resp.hasOwnProperty(r)) continue;
    var v = resp[r];
    // Los campos de duracion llegan como objeto: {anios, meses}
    if (v && typeof v === 'object') {
      for (var c in v) if (v.hasOwnProperty(c)) fila[r + '_' + c] = v[c];
    } else {
      fila[r] = v;
    }
  }

  var t = d.tiempos || {};
  for (var q in t) if (t.hasOwnProperty(q)) fila['ms_' + q] = t[q];

  // Lo que es secuencia se guarda como JSON: analizarlo es otra tarea.
  if (d.orden_objetos) fila['orden_objetos'] = JSON.stringify(d.orden_objetos);
  if (d.objetos_hechos) fila['objetos_hechos'] = JSON.stringify(d.objetos_hechos);
  if (d.contenidos_abiertos) fila['contenidos_abiertos'] = JSON.stringify(d.contenidos_abiertos);
  if (d.salas_vistas) fila['salas_vistas'] = JSON.stringify(d.salas_vistas);
  return fila;
}

/** Escribe respetando las cabeceras y creando las que falten. */
function escribirFila(fila) {
  var libro = SpreadsheetApp.getActive();
  var hoja = libro.getSheetByName(HOJA) || libro.insertSheet(HOJA);

  var ultimaCol = hoja.getLastColumn();
  var cabeceras = ultimaCol > 0
    ? hoja.getRange(1, 1, 1, ultimaCol).getValues()[0].filter(String)
    : [];

  var nuevas = [];
  for (var k in fila) {
    if (!fila.hasOwnProperty(k)) continue;
    if (cabeceras.indexOf(k) === -1) nuevas.push(k);
  }
  if (nuevas.length) {
    hoja.getRange(1, cabeceras.length + 1, 1, nuevas.length).setValues([nuevas]);
    cabeceras = cabeceras.concat(nuevas);
    hoja.setFrozenRows(1);
    hoja.getRange(1, 1, 1, cabeceras.length).setFontWeight('bold');
  }

  var valores = [];
  for (var i = 0; i < cabeceras.length; i++) {
    var v = fila[cabeceras[i]];
    valores.push(v === undefined ? '' : v);
  }
  hoja.appendRow(valores);
}
