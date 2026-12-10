(() => {
  const CLAVE = 'bitacora-historia-ampliada-el-precio-de-la-niebla-musica-v1';
  const VOLUMEN_INICIAL = 35;
  const sonido = document.querySelector('#banda-sonora');
  const panel = document.querySelector('#controles-musica');
  const volumen = document.querySelector('#volumen-musica');
  const nivel = document.querySelector('#nivel-musica');
  const alternar = document.querySelector('#silenciar-musica');
  const aviso = document.querySelector('#aviso-musica');
  const botones = [...document.querySelectorAll('[data-musica]')];

  let ancla;
  let contexto;
  let ganancia;
  let entradaPendiente = false;
  let pistaAlterna;
  let cargaAlterna;

  function recuperarPreferencias() {
    try {
      const dato = JSON.parse(localStorage.getItem(CLAVE));
      return {
        volumen: Number.isFinite(dato?.volumen) ? Math.min(100, Math.max(0, Math.round(dato.volumen))) : VOLUMEN_INICIAL,
        silenciada: dato?.silenciada === true,
      };
    } catch {
      return { volumen: VOLUMEN_INICIAL, silenciada: false };
    }
  }

  const preferencias = recuperarPreferencias();

  function guardarPreferencias() {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(preferencias));
    } catch {
      // Los controles siguen disponibles si el navegador restringe el almacenamiento.
    }
  }

  function audible() {
    return Boolean(pistaAlterna || !sonido.paused) && !preferencias.silenciada && preferencias.volumen > 0;
  }

  function actualizarControles() {
    const valor = preferencias.volumen + ' %';
    nivel.textContent = valor;
    volumen.setAttribute('aria-valuetext', valor);
    const activa = audible();
    alternar.textContent = activa ? 'Silenciar música' : 'Activar música';
    for (const botón of botones) botón.dataset.silencio = String(!activa);
  }

  function aplicarVolumen() {
    const nivelSonoro = preferencias.volumen / 100;
    sonido.muted = preferencias.silenciada;
    if (ganancia) {
      const ahora = contexto.currentTime;
      ganancia.gain.cancelScheduledValues(ahora);
      ganancia.gain.setTargetAtTime(preferencias.silenciada ? 0 : nivelSonoro, ahora, 0.025);
    } else {
      sonido.volume = nivelSonoro;
    }
  }

  function conectarSonido() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (contexto || !Audio) return;
    try {
      const reproductor = new Audio();
      const control = reproductor.createGain();
      const entrada = reproductor.createMediaElementSource(sonido);
      entrada.connect(control);
      control.connect(reproductor.destination);
      contexto = reproductor;
      ganancia = control;
      sonido.volume = 1;
    } catch {
      // El reproductor HTML ajusta el volumen cuando Web Audio no está disponible.
    }
  }

  async function reproducirEnContexto() {
    const fuentes = [...sonido.querySelectorAll('source')];
    const url = sonido.currentSrc || fuentes.find(fuente => sonido.canPlayType(fuente.type))?.src || sonido.src;
    const respuesta = await fetch(url);
    if (!respuesta.ok) throw new Error('Banda sonora no disponible');
    const pista = contexto.createBufferSource();
    pista.buffer = await contexto.decodeAudioData(await respuesta.arrayBuffer());
    pista.loop = true;
    pista.connect(ganancia);
    pista.start();
    pistaAlterna = pista;
    aviso.hidden = true;
    actualizarControles();
  }

  function iniciarMúsica() {
    if (preferencias.silenciada) return;
    conectarSonido();
    aplicarVolumen();
    if (contexto && contexto.state !== 'running') contexto.resume().catch(() => {});
    if (sonido.paused && !pistaAlterna && !cargaAlterna) {
      sonido.play().catch(async error => {
        if (error.name === 'NotAllowedError' && contexto?.state === 'running') {
          try {
            cargaAlterna = reproducirEnContexto();
            await cargaAlterna;
            return;
          } catch {
            // El menú permite reintentar la reproducción.
          } finally {
            cargaAlterna = null;
          }
        }
        aviso.textContent = 'Pulsa Activar música para volver a intentarlo.';
        aviso.hidden = false;
        actualizarControles();
      });
    }
  }

  function colocarPanel() {
    if (!ancla) return;
    const rect = ancla.getBoundingClientRect();
    const derecha = Math.min(innerWidth - panel.offsetWidth - 12, Math.max(12, innerWidth - rect.right));
    panel.style.setProperty('--music-top', Math.round(rect.bottom + 8) + 'px');
    panel.style.setProperty('--music-right', Math.max(12, Math.round(derecha)) + 'px');
  }

  function cerrarPanel(devolverFoco = false) {
    if (!ancla) return;
    ancla.setAttribute('aria-expanded', 'false');
    panel.hidden = true;
    if (devolverFoco) ancla.focus({ preventScroll: true });
    ancla = null;
  }

  for (const botón of botones) {
    botón.addEventListener('click', () => {
      if (ancla === botón) {
        cerrarPanel();
        return;
      }
      cerrarPanel();
      ancla = botón;
      botón.setAttribute('aria-expanded', 'true');
      panel.hidden = false;
      colocarPanel();
      volumen.focus({ preventScroll: true });
    });
  }

  alternar.addEventListener('click', () => {
    preferencias.silenciada = audible();
    if (preferencias.silenciada) aplicarVolumen();
    else {
      if (preferencias.volumen === 0) {
        preferencias.volumen = VOLUMEN_INICIAL;
        volumen.value = preferencias.volumen;
      }
      iniciarMúsica();
    }
    guardarPreferencias();
    actualizarControles();
  });

  volumen.value = preferencias.volumen;
  volumen.addEventListener('input', () => {
    preferencias.volumen = Number(volumen.value);
    aplicarVolumen();
    actualizarControles();
  });
  volumen.addEventListener('change', guardarPreferencias);

  // La captura prepara el audio antes de que el lector muestre una viñeta ya precargada.
  for (const botón of document.querySelectorAll('[data-inicia-musica]')) {
    botón.addEventListener('click', () => {
      cerrarPanel();
      conectarSonido();
      if (!contexto || typeof ILUSTRACIONES !== 'undefined') {
        iniciarMúsica();
        return;
      }
      if (contexto.state !== 'running') contexto.resume().catch(() => {});
      entradaPendiente = true;
    }, { capture: true });
  }

  document.addEventListener('inicio-lectura', () => {
    if (entradaPendiente) iniciarMúsica();
    entradaPendiente = false;
  });

  document.querySelector('#cerrar-musica').addEventListener('click', () => cerrarPanel(true));
  document.addEventListener('pointerdown', evento => {
    if (!panel.contains(evento.target) && !evento.target.closest('[data-musica]')) cerrarPanel();
  });
  document.addEventListener('keydown', evento => {
    if (ancla && evento.key === 'Escape') {
      evento.preventDefault();
      cerrarPanel(true);
    }
  });
  window.addEventListener('resize', colocarPanel);
  sonido.addEventListener('playing', () => {
    aviso.hidden = true;
    actualizarControles();
  });
  sonido.addEventListener('pause', actualizarControles);
  aplicarVolumen();
  actualizarControles();
})();
