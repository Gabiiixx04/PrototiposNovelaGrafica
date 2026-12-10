const INICIO = 'campanada';
const UMBRAL = 'umbral';
const TOTAL_PÁGINAS = 20;
const CLAVE = 'bitacora-alta-resolucion-el-precio-de-la-niebla-v1';

const TEXTO_A_LA_IZQUIERDA = {
  londres: [0, 2, 3, 5, 7],
  sombra: [0, 1, 4, 5, 6],
  amanecer: [1, 3, 4, 5, 8],
  vidas: [0, 5, 7],
};

const portada = document.querySelector('#portada');
const barraPortada = document.querySelector('#barra-portada');
const lector = document.querySelector('#lector');
const página = document.querySelector('#pagina');
const imagen = document.querySelector('#imagen-vineta');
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

function dibujarViñeta(datos) {
  const clave = datos.lámina + '-' + datos.casilla;
  página.dataset.lado = TEXTO_A_LA_IZQUIERDA[datos.lámina].includes(datos.casilla)
    ? 'izquierda'
    : 'derecha';
  imagen.src = typeof ILUSTRACIONES === 'undefined'
    ? '../../media/vinetas-1/' + clave + '.webp'
    : ILUSTRACIONES[clave];
  imagen.alt = datos.descripción;

  const texto = document.createDocumentFragment();
  for (const línea of datos.texto) {
    if (typeof línea === 'string') {
      texto.append(crear('p', 'cartela', línea));
    } else {
      const [personaje, frase] = línea;
      const globo = crear('p', 'speech');
      globo.append(crear('b', 'speaker', personaje), document.createTextNode(frase));
      texto.append(globo);
    }
  }
  guion.replaceChildren(texto);
  guion.scrollTop = 0;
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
  lectura.escena = lectura.camino.indexOf(UMBRAL);
  lectura.camino.length = lectura.escena + 1;
  lectura.viñeta = ESCENAS[UMBRAL].viñetas.length - 1;
  mostrarViñeta(true);
}

function avanzarEscena(destino, enfocar = false) {
  lectura.escena += 1;
  lectura.viñeta = 0;
  if (lectura.camino[lectura.escena] !== destino) {
    lectura.camino.splice(lectura.escena, lectura.camino.length, destino);
  }
  mostrarViñeta(enfocar);
}

function empezarDeNuevo() {
  selector.close();
  lectura.camino = [INICIO];
  lectura.escena = 0;
  lectura.viñeta = 0;
  mostrarViñeta(true);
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

function páginaSiguiente() {
  const escena = escenaActual();
  if (lectura.viñeta < escena.viñetas.length - 1) {
    lectura.viñeta += 1;
    mostrarViñeta();
  } else {
    const destino = lectura.camino[lectura.escena + 1] ?? escena.siguiente;
    if (destino) avanzarEscena(destino);
    else mostrarOpciones();
  }
}

function páginaAnterior() {
  if (lectura.viñeta > 0) {
    lectura.viñeta -= 1;
  } else if (lectura.escena > 0) {
    lectura.escena -= 1;
    lectura.viñeta = escenaActual().viñetas.length - 1;
  } else {
    return;
  }
  mostrarViñeta();
}

function mostrarViñeta(enfocar = false) {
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
  dibujarViñeta(escena.viñetas[lectura.viñeta]);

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
  actualizarDesplazamiento();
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
  if (lectura.camino.length) mostrarViñeta(true);
  else empezarDeNuevo();
});
desdeInicio.addEventListener('click', empezarDeNuevo);
atrás.addEventListener('click', páginaAnterior);
siguiente.addEventListener('click', páginaSiguiente);
cambiarDecisión.addEventListener('click', mostrarOpciones);

másTexto.addEventListener('click', () => {
  if (alFinalDelTexto()) guion.scrollTop = 0;
  else guion.scrollTop += guion.clientHeight * 0.75;
});
guion.addEventListener('scroll', actualizarDesplazamiento);
const observarTexto = new ResizeObserver(actualizarDesplazamiento);
observarTexto.observe(textoEnImagen);

document.addEventListener('keydown', evento => {
  if (lector.hidden || selector.open || guía.open || evento.altKey || evento.ctrlKey || evento.metaKey) return;
  if (evento.key === 'ArrowLeft') {
    evento.preventDefault();
    páginaAnterior();
  } else if (evento.key === 'ArrowRight') {
    evento.preventDefault();
    páginaSiguiente();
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

if (location.protocol === 'file:') {
  document.querySelector('#descargar').hidden = true;
}
actualizarControlesPortada();
