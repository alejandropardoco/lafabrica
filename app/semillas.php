<?php
// Marcas y pilares con los que arranca la fábrica. Todo se puede editar después desde el panel.
declare(strict_types=1);

function pilar(string $id, string $nombre, string $emoji, string $desc, array $palabras, array $estructura, array $ganchos, string $visual): array {
  return ['id' => $id, 'nombre' => $nombre, 'emoji' => $emoji, 'descripcion' => $desc, 'palabras' => $palabras,
          'estructura' => $estructura, 'ganchos' => $ganchos, 'visual' => $visual];
}

function marcas_iniciales(): array {
  $cultura = [
    'marca_video' => 'CULTURA OCTANO', 'acento' => '#FFB000', 'fondo' => '#0b0b0d',
    'voz' => 'es-CO-GonzaloNeural', 'voz2' => 'es-CO-SalomeNeural', 'velocidad' => '+8%', 'carpeta_drive' => 'CULTURA OCTANO',
    'tono' => 'Narrador cercano y con energía, como un amigo que sabe mucho de motor y te cuenta una historia. Tutea. Español de Colombia. Explica todo como para un niño: comparaciones concretas, cero tecnicismos sin explicar.',
    'reglas' => [
      'Cultura motor en general: motos, carros, cine y música relacionada.',
      'Nunca mencionar ni promocionar otras marcas o proyectos de Alejandro (Cascos de Remate, clientes, etc.).',
      'Cada dato duro (fecha, cifra, nombre) debe estar confirmado en al menos dos fuentes.',
    ],
    'cta' => 'Pregunta para que comenten + "sígueme para más historias de Cultura Octano".',
    'hashtags' => ['culturaoctano', 'motos', 'carros', 'culturamotor'],
    'pilares' => [
      pilar('contradiccion', 'Contradicción', '⚡', 'Un dato que no cuadra y que obliga a quedarse para entenderlo.', [100, 150], [
        ['parte' => 'HOOK', 'instruccion' => 'La contradicción en una frase: algo que parece imposible o al revés.'],
        ['parte' => 'CONTEXTO', 'instruccion' => 'Quién, cuándo, dónde. Cuéntalo como historia, con un personaje.'],
        ['parte' => 'GIRO', 'instruccion' => 'El momento en que alguien descubre lo raro. Puede haber una línea de diálogo (voz 2).'],
        ['parte' => 'EXPLICACIÓN', 'instruccion' => 'Por qué pasa, con UNA comparación de la vida diaria que entienda un niño.'],
        ['parte' => 'CONSECUENCIA', 'instruccion' => 'Cómo terminó o qué cambió para siempre. Cierre fuerte, sin moraleja.'],
        ['parte' => 'CTA', 'instruccion' => 'Pregunta corta para comentar.'],
      ], ['El carro más seguro del mundo… mataba a sus pilotos.', 'La moto más vendida de la historia no es una deportiva.'], 'animación + fotos'),
      pilar('sabias', '¿Sabías que…?', '💡', 'Un dato curioso rápido que da ganas de compartir.', [75, 105], [
        ['parte' => 'HOOK', 'instruccion' => '"¿Sabías que…" + el dato más sorprendente, directo.'],
        ['parte' => 'POR QUÉ', 'instruccion' => 'La explicación en 2 o 3 frases simples.'],
        ['parte' => 'DATO EXTRA', 'instruccion' => 'Un segundo dato relacionado que remate.'],
        ['parte' => 'CTA', 'instruccion' => 'Pregunta: ¿lo sabías?'],
      ], ['¿Sabías que el logo de BMW no es una hélice?'], 'fotos + contador'),
      pilar('noticia', 'Noticia', '📰', 'Algo que pasó esta semana en el mundo motor, explicado rápido.', [85, 130], [
        ['parte' => 'HOOK', 'instruccion' => 'Qué pasó, en una frase con el dato más fuerte.'],
        ['parte' => 'POR QUÉ TE IMPORTA', 'instruccion' => 'Cómo le afecta a quien ve el video.'],
        ['parte' => 'DETALLES', 'instruccion' => 'Los 2 o 3 datos clave (fechas, cifras), confirmados en la referencia y otra fuente.'],
        ['parte' => 'QUÉ VIENE', 'instruccion' => 'Qué sigue ahora.'],
        ['parte' => 'CTA', 'instruccion' => 'Pregunta de opinión.'],
      ], ['Se acabó: esta moto deja de venderse en Colombia.'], 'fotos reales'),
      pilar('origen', 'Origen', '🏁', 'Cómo nació algo famoso del mundo motor.', [100, 145], [
        ['parte' => 'HOOK', 'instruccion' => 'Lo que es hoy, contrastado con cómo empezó.'],
        ['parte' => 'INICIO', 'instruccion' => 'El fundador o el momento inicial, con año.'],
        ['parte' => 'MOMENTO CLAVE', 'instruccion' => 'La decisión o el golpe de suerte que lo cambió todo.'],
        ['parte' => 'HASTA HOY', 'instruccion' => 'Qué es ahora, con una cifra.'],
        ['parte' => 'CTA', 'instruccion' => 'Pregunta.'],
      ], ['Ferrari empezó haciendo carros… para otra marca.'], 'línea de tiempo + fotos de época'),
      pilar('mito', 'Mito o realidad', '🔍', 'Una creencia popular puesta a prueba con datos.', [85, 130], [
        ['parte' => 'HOOK', 'instruccion' => 'La creencia, dicha como pregunta.'],
        ['parte' => 'LO QUE DICE LA GENTE', 'instruccion' => 'Por qué tanta gente lo cree.'],
        ['parte' => 'LA VERDAD', 'instruccion' => 'Qué dicen los datos o los fabricantes, con una comparación simple.'],
        ['parte' => 'VEREDICTO', 'instruccion' => 'MITO, REALIDAD o A MEDIAS, en una frase (escena de sello).'],
        ['parte' => 'CTA', 'instruccion' => '¿Tú lo hacías?'],
      ], ['¿Calentar la moto 10 minutos sirve de algo?'], 'animación + sello'),
      pilar('duelo', 'Duelo', '🥊', 'Dos rivales frente a frente en 3 rounds.', [100, 145], [
        ['parte' => 'HOOK', 'instruccion' => 'Presenta el duelo como una pelea.'],
        ['parte' => 'ROUND 1', 'instruccion' => 'Primera comparación con dato.'],
        ['parte' => 'ROUND 2', 'instruccion' => 'Segunda comparación.'],
        ['parte' => 'ROUND 3', 'instruccion' => 'Tercera comparación.'],
        ['parte' => 'GANADOR', 'instruccion' => 'Quién gana y por qué (o empate honesto).'],
        ['parte' => 'CTA', 'instruccion' => '¿Tú cuál?'],
      ], ['RX 115 contra AK 125: solo una es la reina.'], 'versus + marcador'),
      pilar('top3', 'Top 3', '🏆', 'Un ranking corto que se ve hasta el final.', [95, 140], [
        ['parte' => 'HOOK', 'instruccion' => 'El ranking prometido; insinúa que el #1 sorprende.'],
        ['parte' => 'PUESTO 3', 'instruccion' => 'Nombre + dato.'],
        ['parte' => 'PUESTO 2', 'instruccion' => 'Nombre + dato.'],
        ['parte' => 'PUESTO 1', 'instruccion' => 'El que sorprende + dato fuerte.'],
        ['parte' => 'CTA', 'instruccion' => '¿Cuál falta?'],
      ], ['Las 3 motos más robadas en Colombia (la #1 no te la esperas).'], 'ranking + fotos'),
      pilar('pantalla', 'Pantalla y motor', '🎬', 'Cine, series y música del mundo motor.', [95, 140], [
        ['parte' => 'HOOK', 'instruccion' => 'La escena o canción famosa.'],
        ['parte' => 'EL VEHÍCULO REAL', 'instruccion' => 'Qué vehículo era de verdad.'],
        ['parte' => 'EL DETALLE', 'instruccion' => 'Lo que casi nadie sabe del rodaje o la historia.'],
        ['parte' => 'CTA', 'instruccion' => '¿Qué otra película quieres?'],
      ], ['La moto de Terminator 2 no era la que crees.'], 'fotos + texto'),
    ],
  ];

  $soymotero = [
    'marca_video' => 'SOYMOTERO COLOMBIA', 'acento' => '#FFD400', 'fondo' => '#111111',
    'voz' => 'es-CO-GonzaloNeural', 'voz2' => 'es-CO-SalomeNeural', 'velocidad' => '+8%', 'carpeta_drive' => 'SOYMOTERO',
    'tono' => 'Medio de noticias de motos: amigable pero corporativo, más noticia y más "wow", frases cortas. Vocabulario colombiano (llantas, cilindraje, licencia).',
    'reglas' => [
      'Potencia siempre en hp (si la fuente da CV, convertir).',
      'No decir dónde se fabrica una moto salvo que aporte algo.',
      'No escribir "precios en COP".',
      'Nunca hablar mal de otros medios.',
      'En lanzamientos y contenido emocional no mencionar España.',
      'Debates sobre medidas públicas: equilibrados, pros y contras con el mismo peso y pregunta neutral; la marca no toma partido.',
    ],
    'cta' => 'Pregunta neutral para comentar + seguir a SoyMotero Colombia.',
    'hashtags' => ['soymoterocolombia', 'motos', 'motoscolombia'],
    'pilares' => [
      pilar('noticia', 'Noticia', '📰', 'La noticia de motos del día.', [85, 130], [
        ['parte' => 'HOOK', 'instruccion' => 'El dato más fuerte de la noticia.'],
        ['parte' => 'QUÉ PASÓ', 'instruccion' => 'Los hechos en 2–3 frases.'],
        ['parte' => 'POR QUÉ IMPORTA', 'instruccion' => 'Qué cambia para el motero en Colombia.'],
        ['parte' => 'CTA', 'instruccion' => 'Pregunta neutral.'],
      ], [], 'fotos reales'),
      pilar('lanzamiento', 'Lanzamiento', '🚀', 'Moto nueva: lo que hay que saber en 40 segundos.', [90, 135], [
        ['parte' => 'HOOK', 'instruccion' => 'Lo más llamativo de la moto.'],
        ['parte' => 'FICHA', 'instruccion' => 'Motor, potencia en hp, peso, lo clave.'],
        ['parte' => 'PARA QUIÉN', 'instruccion' => 'A qué motero le sirve.'],
        ['parte' => 'CTA', 'instruccion' => '¿Se la compraría?'],
      ], [], 'fotos + contador'),
      pilar('debate', 'Debate', '⚖️', 'Una medida o tema polémico con los dos lados.', [95, 140], [
        ['parte' => 'HOOK', 'instruccion' => 'La medida o el tema en una pregunta.'],
        ['parte' => 'A FAVOR', 'instruccion' => 'Los argumentos de un lado.'],
        ['parte' => 'EN CONTRA', 'instruccion' => 'Los del otro, con el mismo peso.'],
        ['parte' => 'CTA', 'instruccion' => 'Pregunta neutral: ¿usted qué opina?'],
      ], [], 'versus'),
      pilar('sabias', '¿Sabías que…?', '💡', 'Dato curioso de motos.', [75, 105], [
        ['parte' => 'HOOK', 'instruccion' => '¿Sabías que… + el dato.'],
        ['parte' => 'POR QUÉ', 'instruccion' => 'Explicación simple.'],
        ['parte' => 'CTA', 'instruccion' => 'Pregunta.'],
      ], [], 'fotos'),
      pilar('top3', 'Top 3', '🏆', 'Ranking corto.', [95, 140], [
        ['parte' => 'HOOK', 'instruccion' => 'El ranking prometido.'],
        ['parte' => 'PUESTO 3', 'instruccion' => 'Nombre + dato.'], ['parte' => 'PUESTO 2', 'instruccion' => 'Nombre + dato.'],
        ['parte' => 'PUESTO 1', 'instruccion' => 'Nombre + dato fuerte.'], ['parte' => 'CTA', 'instruccion' => '¿Cuál falta?'],
      ], [], 'ranking'),
    ],
  ];

  $mya = [
    'marca_video' => 'MOTOS Y ACCESORIOS', 'acento' => '#E30613', 'fondo' => '#0d0d0d',
    'voz' => 'es-CO-GonzaloNeural', 'voz2' => 'es-CO-SalomeNeural', 'velocidad' => '+8%', 'carpeta_drive' => 'MOTOS Y ACCESORIOS',
    'tono' => 'Cercano, con emojis en la descripción, de tienda que asesora. Tutea.',
    'reglas' => [
      'Solo venden accesorios para la moto y el motociclista; nunca motos ni repuestos.',
      'Nunca vender una promo como "2x1" literal: "lleva uno al 50% o dos por el precio de uno". Precios exactos, sin redondear.',
      'La descripción siempre cierra con: "Si rodar es tu pasión Motos y Accesorios es tu mejor opción. 🏍"',
      'Si el CTA lleva a tiendas o web, la descripción incluye el bloque de sedes: Bogotá Cl. 134 No. 45B-51 (318 3352001), Medellín Cra. 43A No. 17-90 local 3 (317 6608387), Chía KM 2 vía Cajicá Ed. Quantum (316 5239981), www.motosyaccesorios.com. Direcciones con "No.", nunca con #.',
    ],
    'cta' => 'Visítanos en nuestras sedes o en www.motosyaccesorios.com.',
    'hashtags' => ['motosyaccesorios', 'accesoriosmoto', 'motociclismo'],
    'pilares' => [
      pilar('producto', 'Producto en 30 s', '🛍', 'Un accesorio explicado rápido: qué es, para quién, por qué.', [70, 100], [
        ['parte' => 'HOOK', 'instruccion' => 'El problema que resuelve el accesorio.'],
        ['parte' => 'EL PRODUCTO', 'instruccion' => 'Qué es y sus 2 ventajas clave.'],
        ['parte' => 'PARA QUIÉN', 'instruccion' => 'Qué motero lo necesita.'],
        ['parte' => 'CTA', 'instruccion' => 'Sedes / web.'],
      ], [], 'fotos propias'),
      pilar('tip', 'Tip de seguridad', '🛡', 'Un consejo que protege al motero.', [75, 110], [
        ['parte' => 'HOOK', 'instruccion' => 'Pregunta disruptiva ("¿Qué haces si…?").'],
        ['parte' => 'EL ERROR', 'instruccion' => 'Lo que casi todos hacen mal.'],
        ['parte' => 'EL TIP', 'instruccion' => 'Qué hacer, paso a paso.'],
        ['parte' => 'CTA', 'instruccion' => 'Guardar el video + sedes.'],
      ], ['¿Qué haces si te roban la moto?'], 'animación + fotos'),
      pilar('elegir', 'Cómo elegir', '🧭', 'Guía corta para escoger bien un accesorio.', [85, 125], [
        ['parte' => 'HOOK', 'instruccion' => 'El error al comprar.'],
        ['parte' => 'CLAVE 1', 'instruccion' => 'Primer criterio.'], ['parte' => 'CLAVE 2', 'instruccion' => 'Segundo criterio.'],
        ['parte' => 'CLAVE 3', 'instruccion' => 'Tercer criterio.'], ['parte' => 'CTA', 'instruccion' => 'Asesoría en sedes.'],
      ], [], 'ranking + fotos'),
      pilar('mito', 'Mito de rodada', '🔍', 'Una creencia de moteros, aclarada.', [85, 125], [
        ['parte' => 'HOOK', 'instruccion' => 'La creencia como pregunta.'],
        ['parte' => 'LA VERDAD', 'instruccion' => 'Qué es cierto, con comparación simple.'],
        ['parte' => 'VEREDICTO', 'instruccion' => 'MITO o REALIDAD.'], ['parte' => 'CTA', 'instruccion' => 'Sedes / web.'],
      ], [], 'animación + sello'),
    ],
  ];

  return [
    ['id' => 'cultura-octano', 'nombre' => 'Cultura Octano', 'color' => '#FFB000', 'kit' => $cultura],
    ['id' => 'soymotero', 'nombre' => 'SoyMotero Colombia', 'color' => '#FFD400', 'kit' => $soymotero],
    ['id' => 'motos-y-accesorios', 'nombre' => 'Motos y Accesorios', 'color' => '#E30613', 'kit' => $mya],
  ];
}
