const INICIO = 'campanada';
const UMBRAL = 'umbral';
const TOTAL_PÁGINAS = 6;
const CLAVE = 'bitacora-historia-ampliada-el-precio-de-la-niebla-v2';
const CLAVE_ANTERIOR = 'bitacora-historia-ampliada-el-precio-de-la-niebla-v1';

const ENCUADRES = {
  londres: [[60, 49], [29, 20], [49, 18], [68, 20], [52, 33], [55, 24], [48, 65], [54, 15], [55, 21]],
  cuentas: [[46, 34], [62, 33], [49, 33], [55, 39]],
  sombra: [[69, 57], [70, 21], [45, 28], [47, 23], [61, 43], [50, 30], [71, 27], [28, 19], [49, 19]],
  amanecer: [[36, 34], [46, 34], [53, 25], [48, 22], [52, 26], [72, 34], [50, 22], [53, 27], [55, 24]],
  eleccion: [[50, 44], [57, 47]],
  vidas: [[53, 44], [57, 21], [41, 28], [37, 39], [56, 23], [58, 31], [61, 58], [69, 23]],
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
  'sombra-3': { frase: 'TOC TOC', x: 0.61, y: 0.42 },
  'amanecer-7': { frase: 'CLAC', x: 0.59, y: 0.78 },
  'vidas-5': { frase: 'TIC… TAC…', x: 0.52, y: 0.61 },
};

const CARTAS = new Set(['vidas-1', 'vidas-2']);

const admiteAvif = typeof ILUSTRACIONES === 'undefined'
  ? cargarImagen('data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAIwAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAQAAAAEAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAK21kYXQSAAoIGAAGiAhoNCAyFRTHh4ZlAgggnlAAAABIWtlc1jAXYA==', 'low').then(() => true, () => false)
  : Promise.resolve(false);

const portada = document.querySelector('#portada');
const barraPortada = document.querySelector('#barra-portada');
const lector = document.querySelector('#lector');
const página = document.querySelector('#pagina');
const pliego = document.querySelector('#pliego');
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
const detalle = document.querySelector('#viñeta-ampliada');
const títuloViñeta = document.querySelector('#titulo-viñeta');
const detalleArte = document.querySelector('#detalle-arte');
const detalleTexto = document.querySelector('#detalle-texto');
const aviso = document.querySelector('#aviso-lectura');
const mensajeLectura = document.querySelector('#mensaje-lectura');
const reintentar = document.querySelector('#reintentar-lectura');

const recursos = new Map();
let navegación;
let acciónPendiente;
let giro;
let reintento;
let observada;
let revisiónDetalle;

function migrarLectura(dato) {
  if (!Array.isArray(dato?.camino)) return null;
  const camino = dato.camino.filter(id => Object.hasOwn(PÁGINAS, id));
  const escena = dato.camino[dato.escena];
  const corregida = escena === 'casa' ? (dato.viñeta === 0 ? INICIO : UMBRAL) : escena;
  if (corregida === UMBRAL && camino.length === 1) camino.push(UMBRAL);
  const índice = camino.indexOf(corregida);
  const anterior = dato.camino.slice(0, dato.escena + 1).filter(id => Object.hasOwn(PÁGINAS, id));
  return { camino, finales: dato.finales, índice: índice < 0 ? anterior.length - 1 : índice };
}

function recuperarLectura() {
  const vacío = { camino: [], finales: [], índice: 0 };
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE))
      ?? migrarLectura(JSON.parse(localStorage.getItem(CLAVE_ANTERIOR)));
    if (!Array.isArray(guardado?.camino)) return vacío;
    const ediciónAnterior = guardado.camino[0] === INICIO && guardado.camino[1] === UMBRAL;
    const caminoGuardado = ediciónAnterior
      ? [INICIO, PÁGINAS[INICIO].siguiente, ...guardado.camino.slice(1)]
      : guardado.camino;
    const camino = [];
    for (const id of caminoGuardado) {
      const anterior = PÁGINAS[camino.at(-1)];
      const destinos = anterior?.opciones?.map(opción => opción.destino)
        ?? (anterior ? [anterior.siguiente] : [INICIO]);
      if (typeof id !== 'string' || !Object.hasOwn(PÁGINAS, id) || !destinos.includes(id)) break;
      camino.push(id);
    }
    const finales = [...new Set((Array.isArray(guardado.finales) ? guardado.finales : [])
      .filter(id => id === 'sombra' || id === 'oficio'))];
    const desplazamiento = ediciónAnterior && guardado.índice >= 1 ? 1 : 0;
    const índice = Number.isInteger(guardado.índice)
      ? Math.min(Math.max(guardado.índice + desplazamiento, 0), Math.max(camino.length - 1, 0))
      : 0;
    return { camino, finales, índice };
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

function actual() {
  return PÁGINAS[lectura.camino[lectura.índice]];
}

function crear(etiqueta, clase, texto) {
  const elemento = document.createElement(etiqueta);
  if (clase) elemento.className = clase;
  if (texto) elemento.textContent = texto;
  return elemento;
}

function botón(texto, estilo, activar) {
  const elemento = crear('button', 'button ' + estilo, texto);
  elemento.type = 'button';
  elemento.addEventListener('click', activar);
  return elemento;
}

function claveDe(datos) {
  return datos.lámina + '-' + datos.casilla;
}

function resoluciónDePágina() {
  const densidad = window.devicePixelRatio || 1;
  return typeof ILUSTRACIONES === 'undefined'
    && Math.max(innerWidth, innerHeight / 2) * densidad <= 1440 ? 1440 : 2160;
}

function cargarImagen(url, prioridad) {
  const imagen = new Image();
  imagen.decoding = 'async';
  imagen.fetchPriority = prioridad;
  return new Promise((resolver, fallar) => {
    imagen.addEventListener('load', async () => {
      try {
        await imagen.decode?.();
      } catch {
        if (!imagen.naturalWidth) {
          fallar(new Error('Ilustración no disponible'));
          return;
        }
      }
      resolver(imagen);
    }, { once: true });
    imagen.addEventListener('error', () => fallar(new Error('Ilustración no disponible')), { once: true });
    imagen.src = url;
  });
}

function cargarIlustración(datos, resolución, prioridad) {
  const clave = claveDe(datos);
  const referencia = clave + '-' + resolución;
  const guardada = recursos.get(referencia);
  if (guardada) {
    recursos.delete(referencia);
    recursos.set(referencia, guardada);
    return guardada;
  }

  let carga;
  if (typeof ILUSTRACIONES !== 'undefined') {
    carga = cargarImagen(ILUSTRACIONES[clave], prioridad);
  } else {
    const original = '../../media/vinetas-pagina-completa-1/' + clave + '.webp';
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
  if (recursos.size > 10) recursos.delete(recursos.keys().next().value);
  return carga;
}

function prepararPágina(contenido, resolución, prioridad = 'high') {
  return Promise.all(contenido.viñetas.map(datos => cargarIlustración(datos, resolución, prioridad)));
}

function ilustraciónDe(imagen, descripción) {
  const elemento = imagen.isConnected ? imagen.cloneNode() : imagen;
  elemento.className = 'figura-viñeta';
  elemento.alt = descripción;
  return elemento;
}

function rotular(líneas, datos, breve = false) {
  const clave = claveDe(datos);
  const texto = document.createDocumentFragment();
  for (const [posición, línea] of líneas.entries()) {
    if (typeof línea === 'string') {
      const cartela = crear('p', 'cartela', línea);
      if (breve && posición === 0) cartela.classList.add('cartela-apertura');
      texto.append(cartela);
    } else {
      const [personaje, frase] = línea;
      const globo = crear('p', CARTAS.has(clave) ? 'cartela carta' : 'speech');
      const voz = POSICIÓN_DE_VOCES[clave]?.[personaje];
      globo.dataset.voz = voz ?? (posición % 2 ? 'derecha' : 'izquierda');
      globo.append(crear('b', 'speaker', personaje), document.createTextNode(frase));
      texto.append(globo);
    }
  }
  return texto;
}

function ampliar(datos, arte, posición) {
  const revisión = {};
  revisiónDetalle = revisión;
  títuloViñeta.textContent = 'Viñeta ' + (posición + 1) + ' · ' + actual().título;
  detalleArte.replaceChildren(ilustraciónDe(arte, datos.descripción));
  detalleTexto.replaceChildren(rotular(datos.texto, datos));
  detalle.showModal();
  detalleTexto.scrollTop = 0;
  if (arte.naturalWidth < 2160 && arte.naturalHeight < 2160) {
    cargarIlustración(datos, 2160, 'high').then(preparada => {
      if (detalle.open && revisiónDetalle === revisión) {
        detalleArte.replaceChildren(ilustraciónDe(preparada, datos.descripción));
      }
    }).catch(() => {});
  }
}

function dibujarPanel(datos, imagen, posición) {
  const clave = claveDe(datos);
  const panel = crear('li', 'viñeta');
  const [horizontal, vertical] = ENCUADRES[datos.lámina][datos.casilla];
  panel.style.setProperty('--foco-x', horizontal + '%');
  panel.style.setProperty('--foco-y', vertical + '%');
  panel.append(ilustraciónDe(imagen, datos.descripción));

  const sonido = EFECTOS[clave];
  if (sonido) {
    const efecto = crear('span', 'comic-sound', sonido.frase);
    efecto.setAttribute('aria-hidden', 'true');
    efecto.style.setProperty('--efecto-x', sonido.x * 100 + '%');
    efecto.style.setProperty('--efecto-y', sonido.y * 100 + '%');
    panel.append(efecto);
  }

  const líneas = ROTULACIÓN[clave];
  const guion = crear('div', Array.isArray(líneas[0]) ? 'rotulación rotulación-diálogo' : 'rotulación');
  guion.setAttribute('role', 'group');
  guion.setAttribute('aria-label', 'Texto de la viñeta ' + (posición + 1));
  guion.append(rotular(líneas, datos, true));
  panel.append(guion);

  const zoom = crear('button', 'ampliar-viñeta');
  zoom.type = 'button';
  zoom.setAttribute('aria-label', 'Ampliar viñeta ' + (posición + 1));
  zoom.title = 'Ampliar viñeta';
  const lupa = crear('span', 'lupa');
  lupa.setAttribute('aria-hidden', 'true');
  zoom.append(lupa);
  zoom.addEventListener('click', () => ampliar(datos, panel.querySelector('img'), posición));
  panel.append(zoom);
  return panel;
}

function construirHoja(contenido, preparadas, resolución) {
  const hoja = crear('ol', 'hoja');
  hoja.dataset.disposicion = contenido.disposición;
  hoja.dataset.resolucion = resolución;
  hoja.setAttribute('role', 'list');
  hoja.setAttribute('aria-label', 'Viñetas de la página ' + (lectura.índice + 1));
  hoja.append(...contenido.viñetas.map((datos, posición) => dibujarPanel(datos, preparadas[posición], posición)));
  return hoja;
}

function ajustarGuiones(hoja) {
  if (!hoja) return;
  for (const guion of hoja.querySelectorAll('.rotulación')) {
    const desborda = guion.scrollHeight > guion.clientHeight + 1;
    guion.tabIndex = desborda ? 0 : -1;
  }
}

async function pasarHoja(saliente, sentido) {
  saliente.classList.add('hoja-saliente');
  saliente.dataset.sentido = sentido > 0 ? 'adelante' : 'atras';
  saliente.setAttribute('aria-hidden', 'true');
  saliente.inert = true;
  const dirección = sentido > 0 ? -1 : 1;
  const perspectiva = 'perspective(' + Math.max(740, pliego.clientWidth * 1.85) + 'px) ';
  const animación = saliente.animate([
    { transform: perspectiva + 'rotateY(0deg)' },
    { transform: perspectiva + 'rotateY(' + 33 * dirección + 'deg) skewY(' + dirección + 'deg)', offset: 0.48 },
    { transform: perspectiva + 'rotateY(' + 94 * dirección + 'deg) skewY(' + 2 * dirección + 'deg)' },
  ], { duration: 500, easing: 'cubic-bezier(.4,.13,.42,1)', fill: 'both' });
  giro = animación;
  try {
    await animación.finished;
  } catch {
    // Un cambio de tamaño o la vuelta a la portada pueden interrumpir el giro.
  } finally {
    saliente.remove();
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

async function abrirPágina(camino, índice, sentido = 0, enfocar = false) {
  if (navegación) return;
  const contenido = PÁGINAS[camino[índice]];
  const solicitud = {};
  navegación = solicitud;
  página.setAttribute('aria-busy', 'true');
  estadoDeCarga('');
  solicitud.temporizador = setTimeout(() => estadoDeCarga('Cargando las cuatro viñetas…'), 320);

  let terminada = false;
  try {
    const resolución = resoluciónDePágina();
    const preparadas = await prepararPágina(contenido, resolución);
    if (navegación !== solicitud) return;
    clearTimeout(solicitud.temporizador);
    estadoDeCarga('');

    const saliente = pliego.lastElementChild;
    const animar = sentido && !lector.hidden && saliente?.animate
      && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    Object.assign(lectura, { camino, índice });
    const hoja = construirHoja(contenido, preparadas, resolución);
    if (animar) pliego.append(hoja);
    else pliego.replaceChildren(hoja);
    mostrarPágina(contenido, enfocar);
    ajustarGuiones(hoja);
    if (animar) await pasarHoja(saliente, sentido);
    terminada = true;
  } catch {
    if (navegación === solicitud) {
      estadoDeCarga('No se pudo cargar la página.', () => abrirPágina(camino, índice, sentido, enfocar));
    }
  } finally {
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
  const destino = lectura.camino[lectura.índice + 1] ?? actual().siguiente;
  if (destino) prepararPágina(PÁGINAS[destino], resoluciónDePágina(), 'low').catch(() => {});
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
  const índice = lectura.camino.indexOf(UMBRAL);
  abrirPágina(lectura.camino.slice(0, índice + 1), índice, -1, true);
}

function avanzarPágina(destino, enfocar = false) {
  const índice = lectura.índice + 1;
  const camino = lectura.camino[índice] === destino
    ? lectura.camino
    : [...lectura.camino.slice(0, índice), destino];
  abrirPágina(camino, índice, 1, enfocar);
}

function empezarDeNuevo() {
  selector.close();
  cancelarNavegación();
  abrirPágina([INICIO], 0, 0, true);
}

function mostrarOpciones() {
  const contenido = actual();
  resumenFinal.hidden = !contenido.final;
  if (contenido.final) {
    pregunta.textContent = 'Fin';
    resumenFinal.textContent = lectura.finales.length === 1
      ? 'Has leído 1 de 2 finales.'
      : 'Has leído los dos finales.';
    elecciones.replaceChildren(
      botón('Explorar el otro camino', 'button-primary', regresarAlUmbral),
      botón('Reiniciar lectura', 'button-secondary', empezarDeNuevo),
    );
  } else {
    pregunta.textContent = contenido.pregunta;
    elecciones.replaceChildren(...contenido.opciones.map(opción => botón(
      opción.texto,
      'button-secondary',
      opción.volver ? regresarAlUmbral : () => {
        selector.close();
        avanzarPágina(opción.destino, true);
      },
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
  if (lector.hidden || selector.open || detalle.open) return;
  const { camino, índice } = lectura;
  if (sentido < 0) {
    if (índice > 0) abrirPágina(camino, índice - 1, -1);
    return;
  }

  const destino = camino[índice + 1] ?? actual().siguiente;
  if (destino) avanzarPágina(destino);
  else mostrarOpciones();
}

function mostrarPágina(contenido, enfocar) {
  const primeraVisible = lector.hidden;
  const id = lectura.camino[lectura.índice];
  if (contenido.final && !lectura.finales.includes(id)) lectura.finales.push(id);
  guardarLectura();

  progreso.textContent = 'Página ' + (lectura.índice + 1) + ' de ' + TOTAL_PÁGINAS;
  título.textContent = contenido.título;
  const focoEnAtrás = document.activeElement === atrás;
  atrás.disabled = lectura.índice === 0;

  const hayDestino = Boolean(lectura.camino[lectura.índice + 1]);
  cambiarDecisión.hidden = !(contenido.opciones && hayDestino);
  let etiqueta = 'Siguiente';
  if (contenido.final) etiqueta = 'Final';
  else if (contenido.opciones && !hayDestino) etiqueta = 'Decidir';
  etiquetaSiguiente.textContent = etiqueta;

  barraPortada.hidden = true;
  portada.hidden = true;
  lector.hidden = false;
  if (primeraVisible) document.dispatchEvent(new Event('inicio-lectura'));
  window.scrollTo(0, 0);
  if (enfocar || (focoEnAtrás && atrás.disabled)) título.focus({ preventScroll: true });
}

document.querySelector('#ir-portada').addEventListener('click', mostrarPortada);
document.querySelector('#volver-portada').addEventListener('click', mostrarPortada);
document.querySelector('[data-guia]').addEventListener('click', () => guía.showModal());
document.querySelector('#reiniciar').addEventListener('click', empezarDeNuevo);
empezar.addEventListener('click', () => {
  if (lectura.camino.length) abrirPágina(lectura.camino, lectura.índice, 0, true);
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

new ResizeObserver(() => {
  const hoja = pliego.lastElementChild;
  if (lector.hidden || !hoja) return;
  giro?.cancel();
  ajustarGuiones(hoja);
  const resolución = resoluciónDePágina();
  if (Number(hoja.dataset.resolucion) >= resolución || observada === hoja) return;

  const contenido = actual();
  observada = hoja;
  prepararPágina(contenido, resolución, 'low').then(preparadas => {
    if (!lector.hidden && pliego.lastElementChild === hoja) {
      for (const [posición, imagen] of preparadas.entries()) {
        const panel = hoja.children[posición];
        panel.querySelector('img').replaceWith(ilustraciónDe(imagen, contenido.viñetas[posición].descripción));
      }
      hoja.dataset.resolucion = resolución;
    }
  }).catch(() => {}).finally(() => {
    if (observada === hoja) observada = null;
  });
}).observe(pliego);

document.addEventListener('keydown', evento => {
  if (lector.hidden || selector.open || guía.open || detalle.open || evento.altKey || evento.ctrlKey || evento.metaKey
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
  prepararPágina(actual() ?? PÁGINAS[INICIO], resoluciónDePágina(), 'low').catch(() => {});
}
