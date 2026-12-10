const INICIO = 'campanada';
const UMBRAL = 'umbral';
const TOTAL_PÁGINAS = 20;
const CLAVE = 'bitacora-carga-optimizada-el-precio-de-la-niebla-v1';

const TEXTO_A_LA_IZQUIERDA = {
  londres: [0, 2, 3, 5, 7],
  sombra: [0, 1, 4, 5, 6],
  amanecer: [1, 3, 4, 5, 8],
  vidas: [0, 5, 7],
};

const POSICIÓN_DE_VOCES = {
  'londres-1': { Elías: 'izquierda' },
  'londres-2': { Marr: 'derecha', Elías: 'izquierda' },
  'londres-3': { Nora: 'derecha' },
  'londres-4': { Tom: 'centro' },
  'londres-5': { Nora: 'izquierda', Elías: 'centro' },
  'londres-7': { Nora: 'izquierda', Elías: 'derecha' },
  'londres-8': { Tom: 'izquierda', Nora: 'centro' },
  'sombra-1': { Elías: 'derecha' },
  'sombra-3': { Elías: 'derecha', Nora: 'izquierda' },
  'sombra-4': { Nora: 'derecha', Elías: 'izquierda' },
  'sombra-5': { Elías: 'izquierda', Marr: 'derecha' },
  'sombra-6': { Elías: 'derecha' },
  'sombra-7': { Elías: 'izquierda' },
  'amanecer-0': { Elías: 'centro', Nora: 'derecha' },
  'amanecer-1': { Nora: 'izquierda', Elías: 'derecha', Tom: 'centro' },
  'amanecer-2': { Marr: 'izquierda', Elías: 'derecha' },
  'amanecer-3': { Elías: 'derecha', Nora: 'izquierda' },
  'amanecer-4': { 'Señora Bell': 'derecha', Elías: 'centro' },
  'amanecer-6': { Elías: 'izquierda', 'Señora Bell': 'derecha' },
  'amanecer-7': { 'Señora Bell': 'derecha', Elías: 'izquierda' },
  'amanecer-8': { Tom: 'izquierda' },
  'vidas-4': { Elías: 'centro' },
  'vidas-5': { Nora: 'izquierda', Elías: 'centro' },
  'vidas-7': { Nora: 'centro', Elías: 'derecha' },
};

const EFECTOS = {
  'londres-0': { frase: 'DONG…', x: 0.73, y: 0.24 },
  'sombra-3': { frase: 'TOC TOC', x: 0.47, y: 0.23 },
  'amanecer-7': { frase: 'CLAC', x: 0.59, y: 0.78 },
  'vidas-5': { frase: 'TIC… TAC…', x: 0.52, y: 0.61 },
};

const CARTAS = new Set(['vidas-1', 'vidas-2']);
const CARTELAS_DE_FECHA = new Set(['londres-0', 'londres-6', 'vidas-0', 'vidas-3']);

const portada = document.querySelector('#portada');
const barraPortada = document.querySelector('#barra-portada');
const lector = document.querySelector('#lector');
const página = document.querySelector('#pagina');
let imagen = document.querySelector('#imagen-vineta');
const lienzo = document.querySelector('#lienzo-vineta');
const efectoSonoro = document.querySelector('#efecto-sonoro');
const guion = document.querySelector('#guion');
const textoEnImagen = document.querySelector('#texto-en-imagen');
const másTexto = document.querySelector('#mas-texto');
const título = document.querySelector('#nombre-escena');
const progreso = document.querySelector('#progreso-texto');
const atrás = document.querySelector('#pagina-anterior');
const siguiente = document.querySelector('#pagina-siguiente');
const etiquetaSiguiente = document.querySelector('#etiqueta-siguiente');
const cambiarDecisión = document.querySelector('#cambiar-decision');
const empezar = document.querySelector('#empezar');
const desdeInicio = document.querySelector('#desde-inicio');
const etiquetaEmpezar = document.querySelector('#etiqueta-empezar');
const pantallaCompleta = document.querySelector('#pantalla-completa');
const guía = document.querySelector('#guia');
const selector = document.querySelector('#opciones');
const pregunta = document.querySelector('#pregunta');
const elecciones = document.querySelector('#elecciones');
const resumenFinal = document.querySelector('#resumen-final');
const aviso = document.querySelector('#aviso-lectura');
const mensajeLectura = document.querySelector('#mensaje-lectura');
const reintentar = document.querySelector('#reintentar-lectura');

const recursos = new Map();
const fondo = document.createElement('canvas');
const detalle = document.createElement('canvas');
let navegación;
let acciónPendiente;
let giro;
let reintento;

function recuperarLectura() {
  const vacío = { camino: [], finales: [], escena: 0, viñeta: 0 };
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE));
    if (!guardado || !Array.isArray(guardado.camino) || !Array.isArray(guardado.finales)) {
      return vacío;
    }
    const camino = [];
    for (const id of guardado.camino) {
      const anterior = ESCENAS[camino.at(-1)];
      const destinos = anterior?.opciones?.map(opción => opción.destino)
        ?? (anterior ? [anterior.siguiente] : [INICIO]);
      if (typeof id !== 'string' || !Object.hasOwn(ESCENAS, id) || !destinos.includes(id)) {
        break;
      }
      camino.push(id);
    }
    const finales = [...new Set(guardado.finales.filter(id => id === 'sombra' || id === 'oficio'))];
    const escena = Number.isInteger(guardado.escena) && guardado.escena >= 0 && guardado.escena < camino.length
      ? guardado.escena
      : Math.max(0, camino.length - 1);
    const cantidad = ESCENAS[camino[escena]]?.viñetas.length ?? 1;
    const viñeta = Number.isInteger(guardado.viñeta) && guardado.viñeta >= 0 && guardado.viñeta < cantidad
      ? guardado.viñeta
      : 0;
    return { camino, finales, escena, viñeta };
  } catch {
    return vacío;
  }
}

const lectura = recuperarLectura();

function guardarLectura() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(lectura));
  } catch {
    // La lectura sigue funcionando cuando el navegador restringe el almacenamiento.
  }
}

function escenaActual() {
  return ESCENAS[lectura.camino[lectura.escena]];
}

function crear(etiqueta, clase, texto) {
  const elemento = document.createElement(etiqueta);
  if (clase) elemento.className = clase;
  if (texto) elemento.textContent = texto;
  return elemento;
}

function botón(texto, estilo, activar, símbolo) {
  const elemento = crear('button', 'button ' + estilo);
  elemento.type = 'button';
  const flecha = crear('span', 'arrow', símbolo);
  flecha.setAttribute('aria-hidden', 'true');
  elemento.append(crear('span', '', texto), flecha);
  elemento.addEventListener('click', activar);
  return elemento;
}

function resoluciónDeViñeta() {
  const lado = Math.min(innerWidth, innerHeight);
  return typeof ILUSTRACIONES === 'undefined' && lado <= 710
    && lado * (devicePixelRatio || 1) <= 1440 ? 1440 : 2160;
}

function cargarImagen(url, prioridad) {
  const recurso = new Image();
  recurso.decoding = 'async';
  recurso.fetchPriority = prioridad;
  return new Promise((resolver, fallar) => {
    recurso.addEventListener('load', async () => {
      try {
        await recurso.decode?.();
      } catch {
        // Algunos navegadores pueden dibujar la imagen cargada aunque decode rechace.
        if (!recurso.naturalWidth) {
          fallar(new Error('Ilustración no disponible'));
          return;
        }
      }
      resolver(recurso);
    }, { once: true });
    recurso.addEventListener('error', () => fallar(new Error('Ilustración no disponible')), { once: true });
    recurso.src = url;
  });
}

const admiteAvif = typeof ILUSTRACIONES === 'undefined'
  ? cargarImagen('data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAIwAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAQAAAAEAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAK21kYXQSAAoIGAAGiAhoNCAyFRTHh4ZlAgggnlAAAABIWtlc1jAXYA==', 'low').then(() => true, () => false)
  : Promise.resolve(false);

function cargarIlustración(datos, prioridad = 'high') {
  const clave = datos.lámina + '-' + datos.casilla;
  const resolución = resoluciónDeViñeta();
  const referencia = clave + '-' + resolución;
  const guardada = recursos.get(referencia);
  if (guardada) {
    recursos.delete(referencia);
    recursos.set(referencia, guardada);
    return guardada;
  }

  const original = '../../media/vinetas-pagina-completa-1/' + clave + '.webp';
  let carga;
  if (typeof ILUSTRACIONES !== 'undefined') {
    carga = cargarImagen(ILUSTRACIONES[clave], prioridad);
  } else {
    const carpeta = resolución === 1440 ? '../../media/vinetas-compactas-1/' : '../../media/vinetas-avif-1/';
    const webp = resolución === 1440 ? carpeta + clave + '.webp' : original;
    const cargarWebp = () => cargarImagen(webp, prioridad);
    carga = admiteAvif.then(disponible => disponible
      ? cargarImagen(carpeta + clave + '.avif', prioridad).catch(cargarWebp)
      : cargarWebp());
    if (webp !== original) carga = carga.catch(() => cargarImagen(original, prioridad));
  }

  carga = carga.catch(error => {
    if (recursos.get(referencia) === carga) recursos.delete(referencia);
    throw error;
  });
  recursos.set(referencia, carga);
  if (recursos.size > 4) recursos.delete(recursos.keys().next().value);
  return carga;
}

function pintarViñeta() {
  const { clientWidth: ancho, clientHeight: alto } = lienzo.parentElement;
  const { naturalWidth: anchoFuente, naturalHeight: altoFuente } = imagen;
  if (!ancho || !alto || !anchoFuente) return;

  const densidad = Math.min(
    Math.sqrt(8_500_000 / (ancho * alto)),
    Math.max(devicePixelRatio || 1, 1080 / Math.min(ancho, alto), 1920 / Math.max(ancho, alto)),
  );
  lienzo.width = Math.ceil(ancho * densidad);
  lienzo.height = Math.ceil(alto * densidad);
  const pincel = lienzo.getContext('2d', { alpha: false });
  const pincelFondo = fondo.getContext('2d');
  const pincelEscena = detalle.getContext('2d');
  if (!pincel || !pincelFondo || !pincelEscena) {
    lienzo.hidden = true;
    return;
  }
  pincel.imageSmoothingQuality = 'high';

  const ajuste = Math.min(lienzo.width / anchoFuente, lienzo.height / altoFuente);
  const anchoEscena = Math.round(anchoFuente * ajuste);
  const altoEscena = Math.round(altoFuente * ajuste);
  const margenX = lienzo.width - anchoEscena;
  const margenY = lienzo.height - altoEscena;
  const textoALaIzquierda = página.dataset.lado === 'izquierda';
  const x = textoALaIzquierda ? margenX : 0;

  if (margenX || margenY) {
    // Deja el encuadre a escala sobre un fondo suave obtenido de la propia ilustración.
    fondo.width = Math.max(12, Math.round(ancho / 18));
    fondo.height = Math.max(12, Math.round(alto / 18));
    const ampliar = Math.max(fondo.width / anchoFuente, fondo.height / altoFuente);
    const anchoFondo = anchoFuente * ampliar;
    const altoFondo = altoFuente * ampliar;
    pincelFondo.imageSmoothingQuality = 'high';
    pincelFondo.drawImage(
      imagen, (fondo.width - anchoFondo) / 2, (fondo.height - altoFondo) / 2, anchoFondo, altoFondo,
    );
    pincel.drawImage(fondo, 0, 0, lienzo.width, lienzo.height);
    pincel.fillStyle = '#17112158';
    pincel.fillRect(0, 0, lienzo.width, lienzo.height);

    detalle.width = anchoEscena;
    detalle.height = altoEscena;
    pincelEscena.imageSmoothingQuality = 'high';
    pincelEscena.drawImage(imagen, 0, 0, anchoEscena, altoEscena);
    const franja = Math.min(74 * densidad, Math.max(margenX, margenY) * 0.29);
    const máscara = margenY
      ? pincelEscena.createLinearGradient(0, altoEscena - franja, 0, altoEscena)
      : textoALaIzquierda
        ? pincelEscena.createLinearGradient(franja, 0, 0, 0)
        : pincelEscena.createLinearGradient(anchoEscena - franja, 0, anchoEscena, 0);
    máscara.addColorStop(0, '#fff');
    máscara.addColorStop(1, '#fff0');
    pincelEscena.globalCompositeOperation = 'destination-in';
    pincelEscena.fillStyle = máscara;
    pincelEscena.fillRect(0, 0, anchoEscena, altoEscena);
    pincel.drawImage(detalle, x, 0);
  } else {
    pincel.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  }
  lienzo.hidden = false;
}

function colocarImagen(datos, preparada) {
  preparada.id = 'imagen-vineta';
  preparada.alt = datos.descripción;
  if (imagen !== preparada) {
    imagen.replaceWith(preparada);
    imagen = preparada;
  }
}

function dibujarViñeta(datos, preparada) {
  const clave = datos.lámina + '-' + datos.casilla;
  página.dataset.lado = TEXTO_A_LA_IZQUIERDA[datos.lámina].includes(datos.casilla)
    ? 'izquierda'
    : 'derecha';
  colocarImagen(datos, preparada);

  const sonido = EFECTOS[clave];
  efectoSonoro.hidden = !sonido;
  if (sonido) {
    efectoSonoro.textContent = sonido.frase;
    efectoSonoro.style.setProperty('--sfx-x', sonido.x);
    efectoSonoro.style.setProperty('--sfx-y', sonido.y);
  }

  const texto = document.createDocumentFragment();
  textoEnImagen.dataset.narrada = String(!datos.texto.some(Array.isArray));
  for (const [posición, línea] of datos.texto.entries()) {
    if (typeof línea === 'string') {
      let contenido = línea;
      if (posición === 0 && CARTELAS_DE_FECHA.has(clave)) {
        const fin = línea.indexOf('. ') + 1;
        texto.append(crear('p', 'cartela cartela-fecha', línea.slice(0, fin)));
        contenido = línea.slice(fin + 1);
      }
      const cartela = crear('p', 'cartela', contenido);
      if (posición === datos.texto.length - 1) cartela.classList.add('cartela-cierre');
      texto.append(cartela);
    } else {
      const [personaje, frase] = línea;
      const globo = crear('p', CARTAS.has(clave) ? 'cartela carta' : 'speech');
      globo.dataset.voz = POSICIÓN_DE_VOCES[clave]?.[personaje] ?? 'fuera';
      globo.append(crear('b', 'speaker', personaje), document.createTextNode(frase));
      texto.append(globo);
    }
  }
  guion.replaceChildren(texto);
  guion.scrollTop = 0;
}

function capturarHoja(sentido) {
  if (!sentido || lector.hidden || lienzo.hidden || !página.animate
    || matchMedia('(prefers-reduced-motion: reduce)').matches) return null;

  const hoja = crear('div', 'hoja-paso');
  hoja.dataset.lado = página.dataset.lado;
  hoja.dataset.sentido = sentido > 0 ? 'adelante' : 'atrás';
  hoja.setAttribute('aria-hidden', 'true');
  hoja.inert = true;
  const arte = crear('div', 'page-art');
  const copiaImagen = crear('canvas');
  copiaImagen.width = lienzo.width;
  copiaImagen.height = lienzo.height;
  copiaImagen.getContext('2d').drawImage(lienzo, 0, 0);
  arte.append(copiaImagen);
  if (!efectoSonoro.hidden) {
    const copiaEfecto = efectoSonoro.cloneNode(true);
    copiaEfecto.removeAttribute('id');
    arte.append(copiaEfecto);
  }

  const caja = textoEnImagen.getBoundingClientRect();
  const marco = página.getBoundingClientRect();
  const copiaTexto = textoEnImagen.cloneNode(true);
  copiaTexto.removeAttribute('id');
  copiaTexto.querySelectorAll('[id]').forEach(elemento => elemento.removeAttribute('id'));
  copiaTexto.querySelectorAll('button, [tabindex]').forEach(elemento => { elemento.tabIndex = -1; });
  Object.assign(copiaTexto.style, {
    left: caja.left - marco.left + 'px',
    top: caja.top - marco.top + 'px',
    width: caja.width + 'px',
    height: caja.height + 'px',
    maxHeight: 'none',
    margin: '0',
  });
  hoja.append(arte, copiaTexto);
  página.append(hoja);
  copiaTexto.querySelector('.page-script').scrollTop = guion.scrollTop;
  return hoja;
}

async function pasarHoja(hoja, sentido) {
  const dirección = sentido > 0 ? -1 : 1;
  const distancia = Math.max(740, página.clientWidth * 1.85);
  const perspectiva = 'perspective(' + distancia + 'px) ';
  const animación = hoja.animate([
    { transform: perspectiva + 'rotateY(0deg)', offset: 0 },
    { transform: perspectiva + 'rotateY(' + 31 * dirección + 'deg) skewY(' + dirección + 'deg)', offset: 0.49 },
    { transform: perspectiva + 'rotateY(' + 96 * dirección + 'deg) skewY(' + 2 * dirección + 'deg)', offset: 1 },
  ], { duration: 440, easing: 'cubic-bezier(.36,.14,.53,1)', fill: 'both' });
  giro = animación;
  try {
    await animación.finished;
  } catch {
    // Un giro de pantalla o la vuelta a la portada pueden interrumpir el movimiento.
  } finally {
    hoja.remove();
    if (giro === animación) giro = null;
  }
}

function estadoDeCarga(texto, acción = null) {
  reintento = acción;
  mensajeLectura.textContent = texto;
  reintentar.hidden = !acción;
  aviso.hidden = !texto;
}

function cancelarNavegación() {
  if (navegación) clearTimeout(navegación.temporizador);
  navegación = null;
  acciónPendiente = null;
  giro?.cancel();
  página.removeAttribute('aria-busy');
  estadoDeCarga('');
}

async function abrirViñeta(destino, sentido = 0, enfocar = false) {
  if (navegación) return;
  const datos = ESCENAS[destino.camino[destino.escena]].viñetas[destino.viñeta];
  const solicitud = {};
  navegación = solicitud;
  página.setAttribute('aria-busy', 'true');
  estadoDeCarga('');
  solicitud.temporizador = setTimeout(() => estadoDeCarga('Cargando viñeta…'), 320);

  let hoja;
  let terminada = false;
  try {
    const preparada = await cargarIlustración(datos);
    if (navegación !== solicitud) return;
    clearTimeout(solicitud.temporizador);
    estadoDeCarga('');

    hoja = capturarHoja(sentido);
    Object.assign(lectura, destino);
    mostrarViñeta(preparada, enfocar);
    if (hoja) await pasarHoja(hoja, sentido);
    terminada = true;
  } catch {
    if (navegación === solicitud) {
      estadoDeCarga('La viñeta no se pudo cargar.', () => abrirViñeta(destino, sentido, enfocar));
    }
  } finally {
    hoja?.remove();
    clearTimeout(solicitud.temporizador);
    if (navegación === solicitud) {
      navegación = null;
      página.removeAttribute('aria-busy');
      const pendiente = acciónPendiente;
      acciónPendiente = null;
      if (terminada && pendiente) pendiente();
      else if (terminada) precargarSiguiente();
    }
  }
}

function precargarSiguiente() {
  const escena = escenaActual();
  const siguienteEscena = lectura.camino[lectura.escena + 1] ?? escena.siguiente;
  const siguienteViñeta = escena.viñetas[lectura.viñeta + 1]
    ?? ESCENAS[siguienteEscena]?.viñetas[0];
  if (siguienteViñeta) cargarIlustración(siguienteViñeta, 'low').catch(() => {});
}

function alFinalDelTexto() {
  return guion.scrollHeight - guion.clientHeight - guion.scrollTop <= 2;
}

function actualizarDesplazamiento() {
  if (lector.hidden) return;
  const desborda = guion.scrollHeight > textoEnImagen.clientHeight + 1;
  másTexto.hidden = !desborda;
  guion.tabIndex = desborda ? 0 : -1;
  if (desborda) {
    másTexto.textContent = alFinalDelTexto() ? 'Inicio del texto ↑' : 'Más texto ↓';
  }
}

function actualizarControlesPortada() {
  const hayLectura = lectura.camino.length > 0;
  etiquetaEmpezar.textContent = hayLectura ? 'Continuar lectura' : 'Empezar a leer';
  desdeInicio.hidden = !hayLectura;
}

function mostrarPortada() {
  cancelarNavegación();
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  lector.hidden = true;
  barraPortada.hidden = false;
  portada.hidden = false;
  actualizarControlesPortada();
  window.scrollTo(0, 0);
  document.querySelector('#titulo').focus({ preventScroll: true });
}

function regresarAlUmbral() {
  selector.close();
  const escena = lectura.camino.indexOf(UMBRAL);
  abrirViñeta({
    camino: lectura.camino.slice(0, escena + 1),
    escena,
    viñeta: ESCENAS[UMBRAL].viñetas.length - 1,
  }, -1, true);
}

function avanzarEscena(destino, enfocar = false) {
  const escena = lectura.escena + 1;
  const camino = lectura.camino[escena] === destino
    ? lectura.camino
    : [...lectura.camino.slice(0, escena), destino];
  abrirViñeta({ camino, escena, viñeta: 0 }, 1, enfocar);
}

function empezarDeNuevo() {
  selector.close();
  cancelarNavegación();
  abrirViñeta({ camino: [INICIO], escena: 0, viñeta: 0 }, 0, true);
}

function mostrarOpciones() {
  const escena = escenaActual();
  resumenFinal.hidden = !escena.final;
  if (escena.final) {
    pregunta.textContent = 'Fin';
    resumenFinal.textContent = lectura.finales.length === 1
      ? 'Has leído 1 de 2 finales.'
      : 'Has leído los dos finales.';
    elecciones.replaceChildren(
      botón('Explorar el otro camino', 'button-primary', regresarAlUmbral, '↶'),
      botón('Reiniciar lectura', 'button-secondary', empezarDeNuevo, '↺'),
    );
  } else {
    pregunta.textContent = escena.pregunta;
    elecciones.replaceChildren(...escena.opciones.map(opción => botón(
      opción.texto,
      'button-secondary',
      opción.volver ? regresarAlUmbral : () => {
        selector.close();
        avanzarEscena(opción.destino, true);
      },
      opción.volver ? '↶' : '→',
    )));
  }
  selector.showModal();
  pregunta.focus({ preventScroll: true });
}

function moverPágina(sentido) {
  if (navegación) {
    acciónPendiente = () => moverPágina(sentido);
    return;
  }
  if (lector.hidden || selector.open) return;

  const { camino, escena, viñeta } = lectura;
  if (sentido < 0) {
    if (viñeta > 0) abrirViñeta({ camino, escena, viñeta: viñeta - 1 }, sentido);
    else if (escena > 0) {
      const anterior = escena - 1;
      abrirViñeta({ camino, escena: anterior, viñeta: ESCENAS[camino[anterior]].viñetas.length - 1 }, sentido);
    }
    return;
  }

  if (viñeta < escenaActual().viñetas.length - 1) {
    abrirViñeta({ camino, escena, viñeta: viñeta + 1 }, sentido);
  } else {
    const destino = camino[escena + 1] ?? escenaActual().siguiente;
    if (destino) avanzarEscena(destino);
    else mostrarOpciones();
  }
}

function mostrarViñeta(preparada, enfocar) {
  const primeraVisible = lector.hidden;
  const id = lectura.camino[lectura.escena];
  const escena = ESCENAS[id];
  const finDeEscena = lectura.viñeta === escena.viñetas.length - 1;
  const hayDestino = Boolean(lectura.camino[lectura.escena + 1]);
  if (finDeEscena && escena.final && !lectura.finales.includes(id)) {
    lectura.finales.push(id);
  }
  guardarLectura();

  const número = lectura.camino.slice(0, lectura.escena)
    .reduce((total, anterior) => total + ESCENAS[anterior].viñetas.length, lectura.viñeta + 1);
  progreso.textContent = 'Página ' + número + ' de ' + TOTAL_PÁGINAS;
  título.textContent = escena.título;
  dibujarViñeta(escena.viñetas[lectura.viñeta], preparada);

  const focoEnAtrás = document.activeElement === atrás;
  atrás.disabled = número === 1;
  cambiarDecisión.hidden = !(finDeEscena && escena.opciones && hayDestino);
  let etiqueta = 'Siguiente';
  if (finDeEscena && escena.final) etiqueta = 'Final';
  else if (finDeEscena && escena.opciones && !hayDestino) etiqueta = 'Decidir';
  etiquetaSiguiente.textContent = etiqueta;

  barraPortada.hidden = true;
  portada.hidden = true;
  lector.hidden = false;
  pintarViñeta();
  actualizarDesplazamiento();
  if (primeraVisible) document.dispatchEvent(new Event('inicio-lectura'));
  window.scrollTo(0, 0);
  if (enfocar || (focoEnAtrás && atrás.disabled)) {
    título.focus({ preventScroll: true });
  }
}

document.querySelector('#ir-portada').addEventListener('click', mostrarPortada);
document.querySelector('#volver-portada').addEventListener('click', mostrarPortada);
document.querySelector('[data-guia]').addEventListener('click', () => guía.showModal());
document.querySelector('#reiniciar').addEventListener('click', empezarDeNuevo);
empezar.addEventListener('click', () => {
  if (lectura.camino.length) abrirViñeta(lectura, 0, true);
  else empezarDeNuevo();
});
desdeInicio.addEventListener('click', empezarDeNuevo);
atrás.addEventListener('click', () => moverPágina(-1));
siguiente.addEventListener('click', () => moverPágina(1));
cambiarDecisión.addEventListener('click', function reconsiderar() {
  if (navegación) acciónPendiente = reconsiderar;
  else if (!cambiarDecisión.hidden && !selector.open) mostrarOpciones();
});
reintentar.addEventListener('click', () => reintento?.());

másTexto.addEventListener('click', () => {
  if (alFinalDelTexto()) guion.scrollTop = 0;
  else guion.scrollTop += guion.clientHeight * 0.75;
});
guion.addEventListener('scroll', actualizarDesplazamiento);
const observarTexto = new ResizeObserver(actualizarDesplazamiento);
observarTexto.observe(textoEnImagen);

new ResizeObserver(() => {
  giro?.cancel();
  pintarViñeta();
  if (lector.hidden || !imagen.naturalWidth || imagen.naturalWidth >= resoluciónDeViñeta()) return;
  const actual = imagen;
  const datos = escenaActual().viñetas[lectura.viñeta];
  cargarIlustración(datos, 'low').then(preparada => {
    if (!lector.hidden && imagen === actual) {
      colocarImagen(datos, preparada);
      pintarViñeta();
    }
  }).catch(() => {});
}).observe(lienzo.parentElement);

document.addEventListener('keydown', evento => {
  if (lector.hidden || selector.open || guía.open || evento.altKey || evento.ctrlKey || evento.metaKey
    || evento.target instanceof Element && evento.target.closest('#controles-musica, input, select, textarea')) return;
  if (evento.key === 'ArrowLeft') {
    evento.preventDefault();
    moverPágina(-1);
  } else if (evento.key === 'ArrowRight') {
    evento.preventDefault();
    moverPágina(1);
  }
});

pantallaCompleta.hidden = !document.fullscreenEnabled;
pantallaCompleta.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    pantallaCompleta.hidden = true;
  }
});
document.addEventListener('fullscreenchange', () => {
  const activa = Boolean(document.fullscreenElement);
  const nombre = activa ? 'Salir de pantalla completa' : 'Pantalla completa';
  pantallaCompleta.setAttribute('aria-pressed', String(activa));
  pantallaCompleta.setAttribute('aria-label', nombre);
  pantallaCompleta.title = nombre;
});

if (location.protocol === 'file:' || typeof ILUSTRACIONES !== 'undefined') {
  document.querySelector('#descargar').hidden = true;
}
actualizarControlesPortada();

if (typeof ILUSTRACIONES === 'undefined') {
  const primera = lectura.camino.length
    ? escenaActual().viñetas[lectura.viñeta]
    : ESCENAS[INICIO].viñetas[0];
  cargarIlustración(primera).catch(() => {});
}
