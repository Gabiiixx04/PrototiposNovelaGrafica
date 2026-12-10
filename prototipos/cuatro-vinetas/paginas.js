const PÁGINAS = {
  campanada: {
    título: 'Una hora prestada',
    disposición: 'escalonada',
    siguiente: 'umbral',
    viñetas: [...ESCENAS.campanada.viñetas, ESCENAS.casa.viñetas[0]],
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
        'Casi medianoche. Detrás del cristal, el portero posó la taza sobre el platillo. Elías se sabía de memoria la grieta de la taza. No sabía cómo se llamaba.',
        'Por un instante, Elías creyó ver su apellido impreso en todos los periódicos de Londres. Se guardó el reloj de su padre y empujó la puerta.'),
      ...ESCENAS.peso.viñetas,
    ],
  },
  renuncia: {
    ...ESCENAS.renuncia,
    disposición: 'panorama',
    viñetas: [
      viñeta('eleccion', 1, 'Elías vuelve junto a Nora y Tom bajo el farol. La puerta del banco queda atrás.',
        'Casi medianoche. Detrás del cristal, el portero posó la taza sobre el platillo. Elías se sabía de memoria la grieta de la taza. No sabía cómo se llamaba.',
        'Se guardó el reloj de su padre. En el cristal quedaron reflejados Nora y Tom, que seguían esperándolo bajo el farol. Elías apartó la mano de la puerta.'),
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

// La edición de página lleva el diálogo esencial. La viñeta ampliada conserva el guion completo.
const ROTULACIÓN = {
  'londres-0': ['Londres, febrero de 1875.', ['Elías', 'Dentro de una semana todos sabrán quién soy.']],
  'londres-1': ['El reloj de su padre llevaba años parado.', ['Elías', 'Tú verás lo que pasa esta noche.']],
  'londres-2': [['Marr', 'Si robas, quizá tengas que dejar Londres.'], ['Elías', 'Mi familia tiene que quedarse.']],
  'londres-3': ['Nora le remendó la manga con hilo rojo.', ['Nora', 'Siéntate. Tenemos otras cuentas.']],
  'londres-4': ['Llegó el aviso del alquiler.', ['Tom', 'La imprenta paga por repartir encargos.']],
  'londres-5': ['Nora leyó el aviso. «Harrow, esta noche».', ['Nora', '¿Ibas a despedirte alguna vez?']],
  'londres-7': ['Nora fue a buscarlo a la puerta del banco.', ['Nora', 'El casero nos da hasta el lunes. Ven a casa y buscamos trabajo.']],
  'londres-8': ['Tom le devolvió el reloj de su padre.', ['Nora', 'Si cruzas esa puerta, no traigas el dinero a casa.']],
  'eleccion-0': ['Casi medianoche. Elías se guardó el reloj de su padre y empujó la puerta.'],
  'eleccion-1': ['Elías vio a Nora y a Tom reflejados en el cristal. Apartó la mano de la puerta.'],
  'sombra-0': ['Al amanecer salió del banco con los ahorros de medio Londres en la cartera.'],
  'sombra-1': ['Separó dinero para el alquiler.', ['Elías', 'Ojalá pudiera volver el domingo.']],
  'sombra-2': ['El golpe salió en los periódicos.', ['Director', 'Entregue su llave. Está suspendido.']],
  'sombra-3': [['Elías', 'Son unos meses de alquiler.'], ['Nora', '¿Cómo se lo explico a Tom?']],
  'sombra-4': ['Tom lo vio marcharse.', ['Nora', 'Escríbeme cuando puedas decirme la verdad.']],
  'sombra-5': [['Marr', 'Todavía puedes ir a casa.'], ['Elías', 'No quiero que Tom me vea partir.']],
  'sombra-6': ['Escribió una carta para Tom.', ['Marr', '¿Se la dejo a alguien?']],
  'sombra-7': ['Londres se perdía en la niebla.', ['Elías', 'Entraré cuando deje de verla.']],
  'vidas-6': ['El periódico buscaba a un hombre con bufanda roja. Elías dobló la hoja para esconder el dibujo.'],
  'sombra-8': ['En la pensión dio otro nombre.', ['Dueña', '¿A nombre de quién lo apunto?']],
  'vidas-0': ['Invierno de 1876. Descargaba sacos al alba. Vivía con un nombre falso.'],
  'vidas-1': ['Guardaba cartas que no podía firmar.', ['Elías', 'Tom, hoy vi un reloj igual al nuestro.']],
  'vidas-2': ['En un periódico de Londres reconoció una inicial dibujada por Tom. Volvió a intentar escribirle.', ['Elías', 'Querido Tom. Soy yo.']],
  'amanecer-0': ['Bajo la lluvia, Elías alcanzó a Nora.', ['Elías', 'Todavía puedo volver.']],
  'amanecer-1': ['Tom repartió el último pan.', ['Nora', '¿Qué ponemos en una solicitud?']],
  'amanecer-2': [['Marr', 'Pensarás en mí cuando falte pan.'], ['Elías', 'Ya me falta. Déjame pasar.']],
  'amanecer-3': [['Elías', '¿Me acompañas a la imprenta?'], ['Nora', 'Puedo presentarte. Las preguntas las contestas tú.']],
  'amanecer-4': ['Elías contó lo que había aprendido de su padre.', ['Señora Bell', 'Vuelva a las cinco. Le dejaré probar la prensa.']],
  'amanecer-5': ['En tres puertas le pidieron referencias. Estuvo a punto de rendirse hasta que recordó a Tom hablando de la imprenta.'],
  'amanecer-6': [['Elías', 'Soy Elías Vale. Quiero aprender a imprimir.'], ['Señora Bell', 'Le dejo probar a las cinco.']],
  'amanecer-7': ['De la prensa salió una letra con una esquina blanca.', ['Señora Bell', 'El centro ya está. Empiece desde ahí.']],
  'vidas-7': [['Nora', 'Si falta dinero, coseré más.'], ['Elías', 'Iré contigo al casero.']],
  'amanecer-8': ['Tom le ayudó con la solicitud.', ['Tom', 'Aquí va tu nombre.']],
  'vidas-3': ['Primavera de 1875. Elías repartía impresos algunas tardes. Seguía buscando trabajo fijo.'],
  'vidas-4': ['Quedaban dos candidatos.', ['Elías', 'Soy Elías Vale. Vivo dos calles más allá.']],
  'vidas-5': ['El reloj de su padre volvía a andar.', ['Elías', 'Me esperan el lunes. Esta vez llegaré temprano.']],
};
