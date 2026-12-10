const PÁGINAS = {
  campanada: {
    ...ESCENAS.campanada,
    disposición: 'escalonada',
    siguiente: 'cuentas',
    viñetas: [...ESCENAS.campanada.viñetas, ESCENAS.casa.viñetas[0]],
  },
  cuentas: {
    ...ESCENAS.cuentas,
    disposición: 'lateral',
    siguiente: 'umbral',
  },
  umbral: {
    ...ESCENAS.umbral,
    disposición: 'umbral',
    viñetas: [...ESCENAS.casa.viñetas.slice(1), ...ESCENAS.umbral.viñetas],
  },
  peso: {
    ...ESCENAS.peso,
    disposición: 'panorama',
    viñetas: [
      viñeta('eleccion', 0, 'Elías cruza la puerta verde del banco bajo la lluvia.',
        'Casi medianoche. Detrás del cristal, Samuel posó la taza sobre el platillo. Elías se sabía de memoria la grieta de la taza. Vio las manos que habían cargado con el saco de carbón hasta su puerta.',
        'Pensó que Harrow podría devolver el dinero tarde o temprano. En casa, el plazo vencía el lunes. Se guardó el reloj de su padre y empujó la puerta.'),
      ...ESCENAS.peso.viñetas,
    ],
  },
  renuncia: {
    ...ESCENAS.renuncia,
    disposición: 'panorama',
    viñetas: [
      viñeta('eleccion', 1, 'Elías se aleja del banco. Nora y Tom lo esperan bajo un farol.',
        'Casi medianoche. Detrás del cristal, Samuel posó la taza sobre el platillo. Elías se sabía de memoria la grieta de la taza. Ahora también recordaba el ruido que hizo el saco de carbón al caer en el umbral de su casa.',
        'Apartó la mano de la puerta y miró a Nora y a Tom. Seguían en la calle, bajo el farol. Se guardó el reloj y cruzó hacia ellos.'),
      ...ESCENAS.renuncia.viñetas,
    ],
  },
  sobre: páginaDeElección(ESCENAS.sobre, ESCENAS.nombre),
  partida: páginaDeElección(ESCENAS.partida, ESCENAS.nombre),
  nora: páginaDeElección(ESCENAS.nora, ESCENAS.prueba),
  solo: páginaDeElección(ESCENAS.solo, ESCENAS.prueba),
  sombra: páginaFinal(ESCENAS.sombra, ESCENAS.nombre),
  oficio: páginaFinal(ESCENAS.oficio, ESCENAS.prueba),
};

function páginaDeElección(escena, confirmación) {
  return {
    título: escena.título,
    disposición: 'lateral',
    pregunta: confirmación.pregunta,
    opciones: confirmación.opciones,
    viñetas: [...escena.viñetas, ...confirmación.viñetas.slice(0, 2)],
  };
}

function páginaFinal(escena, confirmación) {
  return {
    ...escena,
    disposición: 'cierre',
    viñetas: [confirmación.viñetas.at(-1), ...escena.viñetas],
  };
}

// Los giros de la historia se leen en la página. La lupa abre la escena completa.
const ROTULACIÓN = {
  'londres-0': ['Londres, febrero de 1875. Elías Vale ya ha robado dos bancos.', ['Elías', 'El de Harrow saldrá en portada.']],
  'londres-1': ['Harrow guarda un depósito capaz de salvar el taller de los Vale.', ['Elías', 'Volveré a poner el nombre de papá.']],
  'londres-2': [['Marr', 'Si das el golpe, quizá tengas que huir.'], ['Elías', 'Con mi parte pagaré el alquiler.']],
  'londres-3': ['Desde que murió su padre, su hermana Nora pagaba el pan cosiendo.', ['Nora', 'Tenemos que hablar del alquiler.']],
  'cuentas-0': ['Antes de los robos, Elías aprendía a reparar relojes con su padre.', ['Padre', 'Si te atascas, para y mira bien.']],
  'cuentas-1': ['Vendieron las herramientas del taller para pagar deudas.', ['Nora', 'Pediré al casero que nos deje pagar por partes.']],
  'cuentas-2': [['Samuel', 'Traigo carbón. Tu padre me ayudó una vez.'], 'Samuel Reed, portero de Harrow.'],
  'cuentas-3': ['Tom copiaba la V de Vale.', ['Tom', 'Quiero aprender a imprimir.']],
  'londres-4': ['El casero reclama seis semanas de alquiler.', ['Tom', 'Bell me deja repartir encargos después de clase.']],
  'londres-5': ['Nora abrió el recado de Marr. «Harrow, esta noche».', ['Nora', '¿Tú robaste los otros bancos?']],
  'londres-7': ['Nora alcanzó a Elías frente al banco.', ['Nora', 'El casero acepta un pago a cuenta. Preguntemos en la imprenta.']],
  'londres-8': ['Tom le devolvió el reloj. Quería arreglarlo juntos el domingo.', ['Nora', 'Si cruzas esa puerta, no traigas el dinero a casa.']],
  'eleccion-0': ['Casi medianoche. Elías vio a Samuel por el cristal. Se dijo que el banco podía reponer el dinero. Empujó la puerta.'],
  'eleccion-1': ['Casi medianoche. Elías reconoció las manos de Samuel junto a la taza. Apartó la suya de la puerta y volvió con Nora y Tom.'],
  'sombra-0': ['El mayor robo de la City. Elías salió al alba con su parte del botín. Samuel lo reconoció.'],
  'sombra-1': ['Apartó lo del alquiler y lo del taller.', ['Elías', 'Ojalá pudiera volver el domingo.']],
  'sombra-2': ['Robaron los ahorros de varias cajas de socorro. Con ellos subsistía quien perdía su empleo.', ['Director', 'Samuel, queda suspendido de sueldo.']],
  'sombra-3': [['Elías', 'Con esto pagas al casero.'], ['Nora', 'Samuel declara mañana. Lo dejaste sin sueldo. Llévate el dinero.']],
  'sombra-4': ['Tom lo vio marcharse hacia el muelle.', ['Nora', 'Escríbele cuando puedas contarle la verdad del robo.']],
  'sombra-5': [['Marr', 'Todavía puedes despedirte.'], ['Elías', 'No quiero que Tom me vea partir.']],
  'sombra-6': ['Guardó la carta sin enviar. Nora y Tom verían su plato vacío sin saber dónde buscarlo.'],
  'sombra-7': ['El barco se alejó de Londres.', ['Elías', 'Samuel conoce mi nombre. Ya no puedo volver.']],
  'vidas-6': ['La policía buscaba a un hombre con bufanda roja. Samuel podía darles su nombre.'],
  'sombra-8': ['Una pensión lejos de Londres.', ['Elías', 'Apúnteme como Daniel Miller.']],
  'vidas-0': ['Invierno de 1876. Cargaba sacos con un nombre falso.', 'Hasta una invitación a comer le daba miedo.'],
  'vidas-1': ['El dinero del alquiler seguía en el sobre.', ['Elías', 'Tom, hoy vi un reloj igual al nuestro.']],
  'vidas-2': ['Reconoció la V de Tom en un periódico de Londres. Volvió a guardar su carta sin firmar.', ['Elías', 'Querido Tom. Soy yo.']],
  'amanecer-0': ['Elías confesó que había robado otros dos bancos.', ['Nora', 'Mañana hablamos de trabajo.']],
  'amanecer-1': ['Tom repartió el último pan.', ['Elías', 'Sé arreglar piezas pequeñas.']],
  'amanecer-2': [['Marr', 'Cuando te falte para comer, pensarás en mí.'], ['Elías', 'Hoy ya me falta. Voy a la imprenta.']],
  'amanecer-3': [['Elías', '¿Me acompañas a la imprenta? A ti te conoce.'], ['Nora', 'Te presento. Cuéntale tú por qué cerró el taller.']],
  'amanecer-4': ['Contó a Bell cómo había aprendido relojería en el taller de su padre.', ['Señora Bell', 'A las cinco le dejaré probar la prensa.']],
  'amanecer-5': ['Tres talleres le cerraron la puerta por falta de referencias. Recordó a Tom y probó una cuarta vez en la imprenta.'],
  'amanecer-6': [['Elías', 'Soy Elías Vale. Sé arreglar relojes. Quiero aprender a imprimir.'], ['Señora Bell', 'Puede hacer una prueba hoy.']],
  'amanecer-7': ['Miró la letra incompleta como le enseñó su padre.', ['Señora Bell', 'Ya tiene el centro. Empiece desde ahí.']],
  'vidas-7': [['Nora', 'El casero viene el lunes.'], ['Elías', 'Iré contigo a verlo.']],
  'amanecer-8': ['Elías escribió la solicitud con Tom.', ['Tom', 'Aquí va tu nombre.']],
  'vidas-3': ['Primavera de 1875. Nora y Elías pagaban el alquiler por partes. Él seguía buscando trabajo fijo.'],
  'vidas-4': ['Bell abrió una vacante fija. Elías llevó sus pruebas.', ['Elías', 'Soy Elías Vale. Vivo dos calles más allá.']],
  'vidas-5': ['Los tres habían pagado el arreglo del reloj de su padre.', ['Elías', 'El lunes empiezo a prueba. Llegaré temprano.']],
};
