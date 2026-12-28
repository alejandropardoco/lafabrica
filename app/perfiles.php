<?php
// la fábrica. — perfiles por marca: pilar → formato (carrusel, reel, historia). Lo vacío se hereda de arriba.
declare(strict_types=1);

const PERFIL_V = 4;
const FICHA = ['que_es' => 'Qué es la marca', 'lema' => 'Lema', 'publico' => 'A quién le habla', 'promesa' => 'Qué promete'];
const FORMATOS_PILAR = ['carrusel', 'reel', 'historia'];
const MONTAJES = ['narrado', 'frase', 'suma', 'titular', 'versus', 'explicado', 'grabado', 'sm_frase', 'sm_partida', 'sm_marco', 'sm_entrevista', 'sm_persona', 'sm_destacadas']; // los nombres están en crear.js y el armado en obrero/motor (montajes.py, grabado.py y, los sm_ de SoyMotero, reels_sm.py)
const CON_CLIPS = ['grabado', 'sm_entrevista', 'sm_persona', 'sm_destacadas']; // los arma con clips del dueño: arrancan en "subiendo" y nunca salen por defecto

/** "PARTE: instrucción | PARTE: instrucción" → estructura. */
function partes_txt(string $t): array {
  $out = [];
  foreach (array_filter(array_map('trim', explode('|', $t))) as $x) { [$p, $i] = array_map('trim', explode(':', $x, 2) + [1 => '']); $out[] = ['parte' => $p, 'instruccion' => $i]; }
  return $out;
}
/** $reel = [palabras, visual, estructura, modo]; modo 'grabar' = lo graba una persona. */
function perfil(string $id, string $emoji, string $nombre, string $desc, string $para, string $regla, array $ganchos, array $reel, string $carrusel, string $cta = ''): array {
  return ['id' => $id, 'nombre' => $nombre, 'emoji' => $emoji, 'descripcion' => $desc, 'para_que' => $para, 'regla' => $regla, 'cta' => $cta, 'ganchos' => $ganchos, 'formatos' => [
    'reel' => ['palabras' => $reel[0], 'visual' => $reel[1], 'estructura' => partes_txt($reel[2]), 'modo' => $reel[3] ?? 'fabrica'],
    'carrusel' => ['estructura' => partes_txt($carrusel)], 'historia' => ['estructura' => []]]];
}

function perfiles_2026(): array {
  $g = 'grabar';
  return [
  'cultura-octano' => [
    'alias' => ['contradiccion' => 'no-te-la-creo', 'sabias' => 'no-te-la-creo', 'noticia' => 'hoy-en-el-motor', 'origen' => 'no-te-la-creo', 'mito' => 'no-te-la-creo', 'duelo' => 'cual-te-llevas', 'top3' => 'no-te-la-creo', 'pantalla' => 'no-te-la-creo', 'carro-de-pelicula' => 'no-te-la-creo', 'suena-a-motor' => 'no-te-la-creo'],
    'tipos' => ['Duelo' => 'cual-te-llevas', 'Mito o verdad' => 'no-te-la-creo', 'Historia' => 'yo-tuve-uno', 'Lanzamiento' => 'recien-salido', 'Pantalla y música' => 'no-te-la-creo'],
    'pilares' => [
      perfil('recien-salido', '🚀', 'Recién salido', 'Lanzamientos y filtraciones de carros, motos, tecnología y accesorios.', 'Que lleguen los que buscan lo nuevo.', 'Una filtración se presenta como filtración, nunca como hecho. Precio solo si está confirmado para Colombia; si no lo hay, se dice. Opinión honesta, sin tono publicitario.', ['Llegó a Colombia: ¿vale lo que piden?', 'Se filtró antes de tiempo: así sería la nueva.', 'Este accesorio promete algo que tu moto no trae.'],
        [[85, 130], 'fotos + contador', 'HOOK: Qué llegó y el dato más fuerte. | LO QUE TRAE: Dos o tres claves, sin recitar la ficha. | PRECIO Y RIVAL: Cuánto vale y contra quién compite. | ¿VALE LA PENA?: Opinión corta: a quién le sirve y a quién no. | CTA: ¿La comprarías?'],
        'PORTADA: Modelo y lo más fuerte que trae. | PRECIO: Confirmado en Colombia, o decir que aún no hay. | CLAVES: Motor, equipamiento y rival. | ¿VALE LA PENA?: Para quién sí y para quién no. | CIERRE: ¿La comprarías?'),
      perfil('hoy-en-el-motor', '📰', 'Hoy en el motor', 'Noticias locales con opinión: normas, prohibiciones, alzas de la gasolina y todo lo que afecte a quien conduce.', 'Aprovechar el tema del día.', 'Se hace el mismo día. Los hechos van confirmados y aparte de la opinión.', ['Cambiaron la norma: ¿esto está bien o mal?', 'Subió la gasolina: esto te cuesta de más llenar el tanque.', 'Desde ahora esto te puede costar una multa.'],
        [[85, 130], 'fotos + animación', 'HOOK: Qué pasó, en una frase. | A QUIÉN AFECTA: Qué cambia para quien maneja. | DETALLES: Dos o tres datos confirmados. | OPINIÓN: Una postura con su razón. | CTA: ¿Bien o mal?'],
        'PORTADA: La noticia en una frase. | QUÉ PASÓ: Los hechos. | A QUIÉN AFECTA: Qué cambia en la vida diaria. | OPINIÓN: Una postura con su razón. | CIERRE: Pregunta que divida.'),
      perfil('bandera-a-cuadros', '🏁', 'Bandera a cuadros', 'Deportes de autos y motos en general: F1, MotoGP, rally, motocross y más. Pilotos, rivalidades, fichajes e historia.', 'Que la hinchada tome partido.', 'Nunca se usan videos de carreras: solo fotos con licencia, animación y datos.', ['Márquez o Rossi: uno de los dos era mejor.'],
        [[95, 140], 'versus + animación', 'HOOK: La rivalidad o el dato que enciende la discusión. | CONTEXTO: Quién, cuándo y qué había en juego. | EL DATO: La cifra que inclina la balanza. | TOMA DE PARTIDO: De qué lado se pone la cuenta y por qué. | CTA: ¿Tú con quién?'],
        'PORTADA: La rivalidad o la pregunta. | LADO A: Su mejor argumento, con dato. | LADO B: Su mejor argumento, con dato. | EL DATO QUE DECIDE: La cifra clave. | CIERRE: ¿Tú con quién?'),
      perfil('cual-te-llevas', '🥊', '¿Cuál te llevas?', 'Duelos: moto contra moto o carro contra carro, y hay que elegir uno.', 'Comentarios: cada quien defiende el suyo.', 'Rivales que la gente de verdad compara. Cada round lleva un dato.', ['RX 115 o AX 100: solo una es la reina.'],
        [[100, 145], 'versus + marcador', 'HOOK: Presenta el duelo como una pelea. | ROUND 1: Primera comparación, con dato. | ROUND 2: Segunda comparación. | ROUND 3: Tercera comparación. | GANADOR: Quién gana y por qué, o empate honesto. | CTA: ¿Tú cuál?'],
        'PORTADA: Los dos rivales. | ROUND 1: Una comparación con dato. | ROUND 2: Otra comparación. | ROUND 3: La que más duele. | CIERRE: ¿Con cuál te quedas?'),
      perfil('yo-tuve-uno', '📼', 'Yo tuve uno', 'Nostalgia de los carros y motos que rodaron en Colombia.', 'Que etiqueten a quien tuvo uno y lo compartan.', 'En segunda persona y con recuerdos concretos. Nada de tono de enciclopedia.', ['Si tu papá tuvo un Renault 4, esto te va a doler.'],
        [[95, 140], 'línea de tiempo + fotos de época', 'HOOK: El recuerdo que todos tienen. | CÓMO LLEGÓ: Cuándo y por qué se volvió común en Colombia. | EL DETALLE: Eso que solo sabe quien lo tuvo. | QUÉ PASÓ: Por qué desapareció o cuánto vale hoy. | CTA: ¿Cuál fue el tuyo?'],
        'PORTADA: El vehículo y el recuerdo. | CÓMO LLEGÓ: Año y contexto. | LA ÉPOCA: Cuando estaba en todas partes. | HOY: Dónde quedó y cómo se consigue. | CIERRE: ¿Cuál fue el tuyo?'),
      perfil('no-te-la-creo', '🤯', 'No te la creo', 'Historias increíbles, mitos y efemérides: qué pasó un día como hoy en el mundo motor.', 'Que lo vean hasta el final.', 'Lo increíble va primero y la prueba después. Dos fuentes para cada dato duro; en las efemérides se confirman el día, el mes y el año.', ['El carro más seguro del mundo… mataba a sus pilotos.', '¿Calentar la moto 10 minutos sirve de algo?', 'Un día como hoy cambió la historia de las motos.'],
        [[95, 145], 'animación + sello', 'HOOK: Lo increíble en una frase. | CONTEXTO: Quién, cuándo y dónde, contado como historia. | LA PRUEBA: El dato que lo confirma o lo tumba, con una comparación de la vida diaria. | VEREDICTO: Verdad, mito o a medias. | CTA: ¿Te la creías?'],
        'PORTADA: La afirmación como la dice la gente. | LO QUE SE DICE: Por qué tantos lo creen. | LA PRUEBA: El dato, con fuente. | VEREDICTO: Mito, verdad o a medias. | CIERRE: ¿Tú la creías?'),
      perfil('frases-y-memes', '😂', 'Frases y memes', 'Frases, memes y situaciones de la cultura del automóvil y la moto, con ganas de volverse virales.', 'Que lo compartan y llegue gente que aún no nos sigue.', 'Se valen clips y memes virales de otros, siempre con un texto, una opinión o un remate nuestro encima. Nada de burlarse de quien tiene un carro o una moto barata.', ['«Voy a lavar el carro»: cinco horas después…', 'Nadie: … Tú, mirando tu moto una última vez antes de entrar.', 'Los carros no se venden: se despiden.'],
        [[10, 60], 'situación + texto grande', 'HOOK: La frase o la situación que todos han vivido. | EJEMPLOS: Dos o tres casos, cada uno más exagerado. | REMATE: Corto y sin explicar el chiste. | CTA: Etiqueta al que es así.'],
        'PORTADA: La frase o la situación. | EJEMPLOS: Uno por lámina. | REMATE: El más exagerado. | CIERRE: Etiqueta al que es así.'),
    ]],
  'soymotero' => [
    'alias' => ['noticia' => 'lo-nuevo', 'lanzamiento' => 'lo-nuevo', 'debate' => 'la-comunidad-opina', 'sabias' => 'esto-no-lo-sabias', 'top3' => 'esto-no-lo-sabias'],
    'base' => ['Lanzamiento' => 'lo-nuevo', 'Duelo' => 'vs', 'Mito o verdad' => 'esto-no-lo-sabias', 'Top 3' => ''],
    'pilares' => [
      perfil('lo-nuevo', '🚀', 'Lo nuevo', 'Lanzamientos, precios, motos que llegan a Colombia y eventos de marca.', 'Que nos sigan para enterarse primero.', 'Más noticia, más wow. El dato fuerte va en la portada.', ['Llegó a Colombia la SRT 450 RX: 44 hp y este es su precio.'],
        [[85, 130], 'fotos reales + contador', 'HOOK: El dato más fuerte. | QUÉ LLEGA: Modelo y lo que la hace distinta. | FICHA: Potencia en hp, cilindraje y precio. | PARA QUIÉN: A qué motero le sirve. | CTA: ¿Te la comprarías?'],
        'PORTADA: Modelo y dato fuerte. | FICHA: Potencia en hp, cilindraje y precio. | LO DISTINTO: Qué trae que otras no. | PARA QUIÉN: Qué motero la necesita. | CIERRE: ¿Te la comprarías?'),
      perfil('la-prueba', '🧪', 'La prueba', 'Reseñas de motos y equipo, y el detrás de cámara de cada prueba.', 'Credibilidad: aquí se demuestra que sabemos.', 'Lo bueno y lo que se puede mejorar, siempre con respeto por la marca. Solo impresiones reales de una prueba hecha.', ['3 cosas que nadie te dice de la ATR 200 híbrida.'],
        [[90, 135], 'tomas propias, moto detenida', 'HOOK: Lo que nadie dice de esta moto. | LO BUENO: Dos aciertos, mostrados. | LO QUE MEJORARÍA: Un punto, con respeto. | VEREDICTO: Para quién sí. | CTA: ¿Qué moto probamos?', $g],
        'PORTADA: La moto y la conclusión que intriga. | LO BUENO: Los aciertos. | LO QUE MEJORARÍA: Con respeto. | VEREDICTO: Para quién sí. | CIERRE: ¿Qué moto probamos?'),
      perfil('cual-me-compro', '🧭', '¿Cuál me compro?', 'Recomendamos UNA sola moto o producto para un perfil concreto.', 'Que lo guarden y se lo manden a quien está por comprar.', 'Primero el perfil y después la moto. Una sola recomendación: no es una comparación.', ['¿Haces domicilios y tienes 8 millones? Esta es tu moto.'],
        [[80, 125], 'fotos + texto', 'HOOK: El perfil y el presupuesto. | LA RECOMENDADA: Una sola. | POR QUÉ: Dos razones con dato. | PRECIO: El vigente, confirmado. | CTA: Mándaselo a quien está buscando moto.'],
        'PORTADA: El perfil y el presupuesto. | LA RECOMENDADA: Una sola moto. | POR QUÉ: Dos o tres razones. | PRECIO: Confirmado. | CIERRE: Guárdalo o mándaselo a alguien.'),
      perfil('vs', '🥊', 'Vs.', 'Comparación cara a cara: motos, cascos, llantas, eléctrica contra gasolina.', 'Comentarios: cada quien defiende su bando.', 'Nunca humillar a una marca. El ganador depende del perfil.', ['NS 200 vs. Gixxer 250: ¿cuál te rinde más?'],
        [[95, 140], 'versus + marcador', 'HOOK: Los dos rivales. | DATO 1: Primera comparación. | DATO 2: Segunda comparación. | DATO 3: Tercera comparación. | SEGÚN TU PERFIL: Cuál le conviene a cada quien. | CTA: ¿Tú cuál escoges?'],
        'PORTADA: Los dos rivales. | DATO 1: Una comparación. | DATO 2: Otra comparación. | DATO 3: La decisiva. | CIERRE: ¿Tú cuál escoges?'),
      perfil('el-experto', '🔧', 'El experto', 'Tips de mantenimiento, taller y manejo explicados por un mecánico o instructor.', 'Que lo guarden: contenido útil que no se vence.', 'Un solo tip por pieza, explicado como para un niño.', ['¿Cada cuánto se cambia la cadena?'],
        [[80, 120], 'vocero en taller, moto detenida', 'HOOK: La duda como la pregunta la gente. | EL ERROR: Lo que casi todos hacen mal. | EL TIP: Qué hacer, paso a paso. | CTA: Guárdalo para cuando te toque.', $g],
        'PORTADA: La duda. | EL ERROR: Lo que se hace mal. | PASO A PASO: Una acción por lámina. | CADA CUÁNTO: El dato para recordar. | CIERRE: Guárdalo.'),
      perfil('mundo-electrico', '⚡', 'Mundo Eléctrico', 'Motos eléctricas e híbridas: autonomía, carga, costos, incentivos y normas.', 'Ser EL medio de las eléctricas mientras nadie más lo cubre.', 'Sin pelear con la gasolina: se explica, no se evangeliza. Las cuentas muestran de dónde salen.', ['¿Una eléctrica sí te sale más barata? Hicimos las cuentas.'],
        [[90, 135], 'contador + fotos', 'HOOK: La duda de quien no se decide. | LAS CUENTAS: Costo, autonomía o carga, con cifras. | LA LETRA PEQUEÑA: Lo que hay que tener en cuenta. | PARA QUIÉN: A quién le conviene hoy. | CTA: ¿Te pasarías a eléctrica?'],
        'PORTADA: La pregunta. | LAS CUENTAS: Cifras claras, con su base. | LO BUENO: Dónde gana. | LA LETRA PEQUEÑA: Dónde todavía no. | CIERRE: ¿Te pasarías?'),
      perfil('soymotera', '💜', '#SoyMotera', 'Mujeres moteras hablándoles a mujeres moteras: experiencias, dudas, equipo y motos según la estatura.', 'Abrir una audiencia que casi nadie atiende.', 'La voz siempre es de una motera real, nunca la de la marca ni una voz generada. No inventar testimonios.', ['Mido 1,55: estas motos me quedan.'],
        [[80, 125], 'vocera motera, moto detenida', 'HOOK: La situación en primera persona. | LA EXPERIENCIA: Qué le pasó de verdad. | LO QUE LE SIRVIÓ: El consejo concreto. | CTA: Etiqueta a tu amiga motera.', $g],
        'PORTADA: La duda o experiencia. | SU HISTORIA: Con nombre y palabras reales. | EL CONSEJO: Lo que le funcionó. | CIERRE: Etiqueta a tu amiga motera.'),
      perfil('esto-no-lo-sabias', '💡', 'Esto no lo sabías', 'Datos curiosos, historia de las motos, un día como hoy y récords.', 'Que lo compartan para quedar como el que sabe.', 'El dato tiene que sorprender en la primera línea.', ['¿Por qué las motos japonesas dominaron Colombia?'],
        [[75, 110], 'fotos + contador', 'HOOK: El dato más sorprendente. | POR QUÉ: La explicación simple. | DATO EXTRA: Uno más que remate. | CTA: ¿Lo sabías?'],
        'PORTADA: El dato, sin dar la respuesta. | LA HISTORIA: Qué pasó. | EL PORQUÉ: La explicación simple. | DATO EXTRA: El remate. | CIERRE: ¿Lo sabías?'),
      perfil('rutas-y-destinos', '🗺️', 'Rutas y Destinos', 'Rutas en Colombia para rodar, paradas, rodadas y encuentros.', 'Que lo guarden para el puente y etiqueten a su parche.', 'Siempre con datos útiles: distancia, estado de la vía y dónde parar.', ['5 rutas a menos de 3 horas de Medellín.'],
        [[85, 130], 'fotos de paisaje', 'HOOK: El destino y el tiempo que toma. | LA RUTA: Distancia y cómo es la vía. | LAS PARADAS: Dos imperdibles. | OJO CON: Clima, peajes o tramos difíciles. | CTA: Etiqueta a tu parche.'],
        'PORTADA: Destino y tiempo. | LA RUTA: Distancia y estado de la vía. | PARADAS: Dónde comer y qué ver. | OJO CON: Lo que hay que prever. | CIERRE: Etiqueta a tu parche.'),
      perfil('la-comunidad-opina', '⚖️', 'La comunidad opina', 'Debates sobre medidas públicas y temas del mundo motero.', 'Comentarios.', 'Pros y contras con el mismo peso y pregunta neutral. SoyMotero nunca toma partido.', ['¿Reversibles para motos: sí o no?'],
        [[95, 140], 'versus', 'HOOK: El tema en una pregunta. | A FAVOR: Los argumentos de un lado. | EN CONTRA: Los del otro, con el mismo peso. | CTA: Pregunta neutral.'],
        'PORTADA: La pregunta. | EL CONTEXTO: Qué se propone. | A FAVOR: Los argumentos. | EN CONTRA: Con el mismo peso. | CIERRE: Pregunta neutral.'),
      perfil('virales', '😂', 'Virales', 'Memes moteros, situaciones con las que todos se identifican y motivacionales.', 'Que lo comparta gente que aún no nos sigue.', 'Humor amable: nada de burlarse de otros moteros, marcas ni medios.', ['Cuando el semáforo cambia y el carro de adelante no arranca.'],
        [[30, 70], 'situación actuada, moto detenida', 'HOOK: La situación que todos han vivido. | EXAGERACIÓN: Llévala un paso más. | REMATE: Corto y sin explicar el chiste. | CTA: Etiqueta al que es así.', $g],
        'PORTADA: La situación. | DESARROLLO: Un ejemplo por lámina. | REMATE: El más exagerado. | CIERRE: Etiqueta al que es así.'),
    ]],
  'motos-y-accesorios' => [
    'alias' => ['tip' => 'tips', 'mito' => 'tips'],
    'base' => ['Lanzamiento' => 'producto', 'Mito o verdad' => 'tips', 'Top 3' => 'elegir'],
    'pilares' => [
      perfil('producto', '🛍️', 'Producto', 'Un accesorio explicado: qué es, para quién y por qué.', 'Que pregunten por él y lo compren.', 'Solo accesorios para la moto y el motociclista. Datos del producto confirmados; precio solo si la tienda lo dio.', ['¿Tu maleta se moja cada vez que llueve?'],
        [[70, 105], 'fotos o tomas propias', 'HOOK: El problema que resuelve. | EL PRODUCTO: Qué es y sus dos ventajas clave. | LA PRUEBA: Un detalle que se vea. | PARA QUIÉN: Qué motero lo necesita. | CTA: Sedes o web.'],
        'PORTADA: El problema o el resultado. | EL PRODUCTO: Qué es. | VENTAJAS: Una por lámina. | PARA QUIÉN: Qué motero lo necesita. | CIERRE: Sedes o web.'),
      perfil('tips', '🛡️', 'Tips de seguridad', 'Consejos que protegen al motero y mitos aclarados.', 'Que lo guarden y confíen en la asesoría.', 'Un solo consejo por pieza. Lo técnico, confirmado con el fabricante o la norma.', ['¿Qué haces si te roban la moto?', '¿Un casco golpeado todavía sirve?'],
        [[75, 115], 'animación + fotos', 'HOOK: Pregunta disruptiva. | EL ERROR: Lo que casi todos hacen o creen mal. | LA VERDAD: Qué hacer, paso a paso. | CTA: Guárdalo y consúltanos.'],
        'PORTADA: La pregunta o el mito. | EL ERROR: Lo que casi todos hacen. | LO CORRECTO: Paso a paso. | PARA RECORDAR: El resumen. | CIERRE: Guárdalo.'),
      perfil('elegir', '🧭', 'Cómo elegir', 'Guía corta para escoger bien un accesorio.', 'Ayudar a decidir a quien está por comprar.', 'Criterios claros antes que marcas. Sin hablar mal de otras tiendas.', ['El error que cometes al comprar casco.'],
        [[85, 125], 'ranking + fotos', 'HOOK: El error al comprar. | CLAVE 1: Primer criterio. | CLAVE 2: Segundo criterio. | CLAVE 3: Tercer criterio. | CTA: Asesoría en sedes.'],
        'PORTADA: El error al comprar. | CLAVE 1: Primer criterio. | CLAVE 2: Segundo criterio. | CLAVE 3: Tercer criterio. | CIERRE: Ven y te asesoramos.'),
      perfil('virales', '😂', 'Virales moteros', 'Situaciones con las que todo motero se identifica.', 'Llegar a gente que aún no conoce la tienda.', 'Humor amable. El producto aparece apenas o nada.', ['El amigo que siempre sale sin impermeable.'],
        [[30, 70], 'situación actuada, moto detenida', 'HOOK: La situación que todos han vivido. | EXAGERACIÓN: Llévala un paso más. | REMATE: Corto. | CTA: Etiqueta a ese amigo.', 'grabar'],
        'PORTADA: La situación. | DESARROLLO: Un ejemplo por lámina. | REMATE: El más exagerado. | CIERRE: Etiqueta a ese amigo.', 'Etiqueta a ese amigo motero.'),
      perfil('promos', '🏷️', 'Promos y campañas', 'Ofertas, combos, temporadas y fechas especiales.', 'Vender durante la campaña.', 'Solo condiciones, precios y fechas que dé el dueño: nunca inventarlos ni redondearlos. No decir «2x1»: «lleva uno al 50 % o dos por el precio de uno».', ['Este regalo sí lo va a usar.'],
        [[50, 90], 'fotos propias + texto', 'HOOK: El beneficio o la fecha. | LA OFERTA: Qué incluye, exacto. | CONDICIONES: Vigencia y sedes. | CTA: Sedes o web.'],
        'PORTADA: El beneficio. | QUÉ INCLUYE: Exacto. | CONDICIONES: Vigencia, cantidades y sedes. | CIERRE: Sedes o web.'),
    ]],
  ];
}

// ---------------------------------------------------------------- migración v3.9
function perfil_columna(string $tabla, string $col, int $largo = 60): void {
  try { db()->query("SELECT $col FROM $tabla LIMIT 1"); }
  catch (Throwable $e) { try { db()->exec("ALTER TABLE $tabla ADD COLUMN $col VARCHAR($largo)"); } catch (Throwable $e2) { db()->query("SELECT $col FROM $tabla LIMIT 1"); } }
}
/** Deja un pilar viejo (todo junto) con sus formatos. */
function pilar_norm(array $p): array {
  if (isset($p['formatos']) && is_array($p['formatos'])) { foreach (FORMATOS_PILAR as $f) if (!isset($p['formatos'][$f]) || !is_array($p['formatos'][$f])) $p['formatos'][$f] = []; return $p; }
  $p['formatos'] = ['reel' => ['palabras' => $p['palabras'] ?? [80, 130], 'visual' => $p['visual'] ?? '', 'estructura' => $p['estructura'] ?? []], 'carrusel' => [], 'historia' => []];
  unset($p['palabras'], $p['visual'], $p['estructura']);
  return $p;
}
/** Se corre una vez. Guarda el kit anterior completo; videos, carruseles y tipos no se tocan: los pilares viejos quedan como alias. */
function perfiles_migrar(): void {
  if (ajuste('perfiles_v') === PERFIL_V) return;
  car_tablas(); perfil_columna('plantillas', 'pilar'); perfil_columna('piezas', 'pilar');
  $filas = array_map(fn($m) => filas_json($m, ['kit']), db()->query("SELECT * FROM marcas")->fetchAll());
  if (!ajuste('respaldo_kits_v38')) ajuste_set('respaldo_kits_v38', array_map(fn($m) => ['id' => $m['id'], 'kit' => $m['kit']], $filas));
  $P = perfiles_2026();
  foreach ($filas as $m) {
    $k = $m['kit'] ?: []; if (($k['v'] ?? 0) >= PERFIL_V) continue;
    $n = $P[$m['id']] ?? null; $viejos = $k['pilares'] ?? [];
    if ($n) {
      $k['formas'] = $viejos; // las estructuras anteriores siguen disponibles para reutilizarlas
      $ids = array_merge(array_keys($n['alias']), array_column($n['pilares'], 'id'));
      $propios = array_values(array_filter($viejos, fn($p) => !in_array($p['id'], $ids, true))); // los que creó el usuario se quedan
      $k['alias'] = $n['alias']; $k['pilares'] = [...$n['pilares'], ...array_map('pilar_norm', $propios)];
      foreach ($n['tipos'] ?? [] as $nombre => $pil) db()->prepare("UPDATE plantillas SET pilar = ? WHERE marca_id = ? AND nombre = ? AND (pilar IS NULL OR pilar = '')")->execute([$pil, $m['id'], $nombre]);
      perfiles_tipos_base($m['id'], $k, $n['base'] ?? []);
    } else $k['pilares'] = array_map('pilar_norm', $viejos);
    if ($m['id'] === 'cultura-octano' && strtoupper($k['acento'] ?? '') === '#FFB000') $k['acento'] = '#FF4A1C'; // seguía con el color provisional
    $k['v'] = PERFIL_V;
    db()->prepare("UPDATE marcas SET kit = ? WHERE id = ?")->execute([je($k), $m['id']]);
  }
  ajuste_set('perfiles_v', PERFIL_V);
}
/** Los 7 pilares de Cultura Octano que definió Alejandro el 2026-12-25. Se corre una vez; lo de cada formato y los pilares propios se conservan. */
function perfiles_co_7(): void {
  if (ajuste('pilares_co') === 7) return;
  $st = db()->prepare("SELECT kit FROM marcas WHERE id = 'cultura-octano'"); $st->execute();
  if ($f = $st->fetch()) {
    $k = json_decode($f['kit'], true) ?: []; $n = perfiles_2026()['cultura-octano'];
    if (!ajuste('respaldo_kit_co_v392')) ajuste_set('respaldo_kit_co_v392', $k);
    $hay = array_column($k['pilares'] ?? [], null, 'id'); $ids = array_column($n['pilares'], 'id');
    $k['pilares'] = array_map(fn($p) => isset($hay[$p['id']]) ? array_merge($hay[$p['id']], array_intersect_key($p, array_flip(['descripcion', 'para_que', 'regla'])), ['ganchos' => array_values(array_unique([...($hay[$p['id']]['ganchos'] ?? []), ...$p['ganchos']]))]) : $p, $n['pilares']);
    foreach ($hay as $id => $p) if (!in_array($id, [...$ids, 'carro-de-pelicula', 'suena-a-motor'], true)) $k['pilares'][] = $p;
    $k['alias'] = array_merge($k['alias'] ?? [], $n['alias']);
    db()->prepare("UPDATE marcas SET kit = ? WHERE id = 'cultura-octano'")->execute([je($k)]);
  }
  ajuste_set('pilares_co', 7);
}
/** Ficha de Cultura Octano que definió Alejandro el 2026-12-25. Se corre una vez y guarda el kit anterior. */
function perfiles_co_ficha(): void {
  if (ajuste('ficha_co') === 1) return;
  $st = db()->prepare("SELECT kit FROM marcas WHERE id = 'cultura-octano'"); $st->execute();
  if ($f = $st->fetch()) {
    $k = json_decode($f['kit'], true) ?: [];
    if (!ajuste('respaldo_kit_co_v393')) ajuste_set('respaldo_kit_co_v393', $k);
    foreach ([
      'que_es' => 'Medio de cultura motor en Colombia: carros, motos y todo lo que lleva motor.',
      'lema' => 'Cultura Octano, donde vive todo lo que lleva motor.',
      'publico' => 'Hombres y mujeres desde los 18 años en Colombia, Bogotá primero.',
      'promesa' => 'La historia, el dato y la discusión detrás de los motores. No son fichas técnicas ni noticias copiadas.',
    ] as $c => $v) if (empty($k[$c])) $k[$c] = $v;
    $k['tono'] = 'Picante y polémico: el amigo que sabe mucho de motor, dice lo que otros no dicen, toma partido y aguanta la discusión. Provoca con argumentos y critica ideas, marcas y decisiones, no a las personas. Tutea. Español de Colombia. Explica todo como para un niño: comparaciones concretas, cero tecnicismos sin explicar.';
    $k['cta'] = 'Un debate concreto entre dos opciones reales (ej.: «¿carro nuevo con garantía o usado con más motor?») + "sígueme para más historias de Cultura Octano".';
    foreach ([
      'Cada pieza lleva una opinión con su razón, no solo datos.',
      'Se pueden reusar clips y memes virales de otros, siempre con algo nuestro encima (texto, opinión o remate) y con el crédito al autor.',
      'La música en tendencia se agrega desde la aplicación al publicar, no dentro del video.',
      'La duración depende de la pieza: un clip viral puede durar desde 5 segundos; un reel contado con voz dura 60 segundos o más.',
    ] as $r) if (!in_array($r, $k['reglas'] ?? [], true)) $k['reglas'][] = $r;
    $n = array_column(perfiles_2026()['cultura-octano']['pilares'], null, 'id')['frases-y-memes'];
    foreach ($k['pilares'] ?? [] as $i => $p) {
      if ($p['id'] === 'frases-y-memes') { $k['pilares'][$i]['regla'] = $n['regla']; $k['pilares'][$i]['formatos']['reel']['palabras'] = $n['formatos']['reel']['palabras']; }
      elseif ((int)($p['formatos']['reel']['palabras'][1] ?? 0) < 195) $k['pilares'][$i]['formatos']['reel']['palabras'] = [195, 225];
    }
    db()->prepare("UPDATE marcas SET kit = ? WHERE id = 'cultura-octano'")->execute([je($k)]);
  }
  ajuste_set('ficha_co', 1);
}
/** Logos de Cultura Octano (completo y símbolo, para fondo oscuro y claro) y clips de otros sin crédito, por decisión de Alejandro el 2026-12-25. */
function perfiles_co_logos(): void {
  if (ajuste('logos_co') === 1) return;
  $st = db()->prepare("SELECT kit FROM marcas WHERE id = 'cultura-octano'"); $st->execute();
  if ($f = $st->fetch()) {
    $k = json_decode($f['kit'], true) ?: []; $hay = array_column($k['logos'] ?? [], 'nombre');
    foreach ([['completo-oscuro', 'Completo claro', 'oscuro'], ['completo-claro', 'Completo oscuro', 'claro'], ['simbolo-oscuro', 'Símbolo claro', 'oscuro'], ['simbolo-claro', 'Símbolo oscuro', 'claro']] as [$a, $n, $fondo]) {
      $o = RAIZ . "/semillas/cultura-octano/$a.png"; if (in_array($n, $hay, true) || !is_file($o)) continue;
      $id = uid('e'); if (!copy($o, dir_marca('cultura-octano') . "/$id.png")) continue;
      [$w, $h] = getimagesize($o); $k['logos'][] = ['id' => $id, 'archivo' => "$id.png", 'nombre' => $n, 'fondo' => $fondo, 'w' => $w, 'h' => $h, 'alfa' => true];
    }
    $k['clips_sin_credito'] = true;
    foreach ($k['reglas'] ?? [] as $i => $r) $k['reglas'][$i] = str_replace('siempre con algo nuestro encima (texto, opinión o remate) y con el crédito al autor.', 'siempre con algo nuestro encima (texto, opinión o remate). No se menciona al autor.', $r);
    foreach ($k['pilares'] ?? [] as $i => $p) if ($p['id'] === 'frases-y-memes') $k['pilares'][$i]['regla'] = str_replace(' encima y el crédito a la vista.', ' encima.', $p['regla']);
    db()->prepare("UPDATE marcas SET kit = ? WHERE id = 'cultura-octano'")->execute([je($k)]);
  }
  ajuste_set('logos_co', 1);
}
/** Formatos de Cultura Octano: fondos propios, 10 diseños de carrusel y 15 referentes de reel ya estudiados. Se corre una vez.
 *  Los tipos básicos que nadie tocó se retiran, con copia completa en ajustes.respaldo_tipos_co_v395. */
function perfiles_co_formatos(): void {
  if (ajuste('formatos_co') === 1) return;
  $m = 'cultura-octano'; $D = RAIZ . "/semillas/$m"; $S = json_decode((string)@file_get_contents("$D/formatos.json"), true);
  $st = db()->prepare("SELECT kit FROM marcas WHERE id = ?"); $st->execute([$m]); $f = $st->fetch();
  if (!$f || !$S) { if (!$f) ajuste_set('formatos_co', 1); return; }
  ajuste_set('formatos_co', 1); // primero la marca: dos visitas a la vez no pueden cargarlo dos veces
  $k = json_decode($f['kit'], true) ?: []; if (!ajuste('respaldo_kit_co_v395')) ajuste_set('respaldo_kit_co_v395', $k);
  $hay = array_column(array_filter($k['graficos'] ?? [], fn($e) => empty($e['quitado'])), 'id', 'nombre'); $ids = [];
  foreach ($S['fondos'] as [$a, $n]) {
    if (isset($hay[$n])) { $ids["@$a"] = $hay[$n]; continue; }
    $o = "$D/fondos/$a.webp"; $id = uid('e'); if (!is_file($o) || !copy($o, dir_marca($m) . "/$id.webp")) continue;
    [$w, $h] = getimagesize($o); $k['graficos'][] = ['id' => $id, 'archivo' => "$id.webp", 'nombre' => $n, 'uso' => 'fondo', 'w' => $w, 'h' => $h]; $ids["@$a"] = $id;
  }
  db()->prepare("UPDATE marcas SET kit = ? WHERE id = ?")->execute([je($k), $m]);
  $st = db()->prepare("SELECT * FROM plantillas WHERE marca_id = ? AND nota IN ('Plantilla base de Cultura Octano', 'Tipo básico para arrancar') AND nombre <> 'Una idea por lámina' AND version = 1 AND creado = actualizado AND id NOT IN (SELECT plantilla_id FROM piezas WHERE plantilla_id IS NOT NULL)");
  $st->execute([$m]); $viejos = $st->fetchAll();
  if ($viejos) { ajuste_set('respaldo_tipos_co_v395', $viejos); foreach ($viejos as $v) db()->prepare("DELETE FROM plantillas WHERE id = ?")->execute([$v['id']]); }
  $pone = function (string $o, string $dir, string $p) { $n = uid($p) . '.webp'; return is_file($o) && copy($o, "$dir/$n") ? $n : null; };
  foreach ($S['tipos'] as $i => $t) {
    $id = uid('t'); $dir = dir_car($id); $sp = $t['spec']; $fotos = [];
    foreach ($sp['laminas'] as &$l) {
      foreach (['foto', 'foto2'] as $c) if (!empty($l[$c])) { $b = $l[$c]; $fotos[$b] = $fotos[$b] ?? $pone("$D/fotos/$b.webp", $dir, 'f'); if ($fotos[$b]) $l[$c] = $fotos[$b]; else unset($l[$c]); }
      if (!empty($l['elementos'])) $l['elementos'] = array_values(array_filter(array_map(fn($e) => isset($ids[$e['id']]) ? ['id' => $ids[$e['id']]] + $e : null, $l['elementos'])));
    } unset($l);
    $refs = []; foreach ($t['refs'] as $r) if ($n = $pone("$D/referentes/{$r['archivo']}.webp", $dir, 'f')) $refs[] = ['archivo' => $n] + $r;
    $cuando = date('Y-m-d H:i:s', strtotime(ahora()) - $i); // el primero queda de primero
    db()->prepare("INSERT INTO plantillas (id, marca_id, pilar, nombre, nota, estado, spec, refs, creado, actualizado) VALUES (?,?,?,?,?, 'aprobada', ?, ?, ?, ?)")
      ->execute([$id, $m, $t['pilar'], $t['nombre'], $t['nota'], je(spec_limpia($sp)), je($refs), $cuando, $cuando]);
  }
  foreach ($S['reels'] as $i => $r) {
    $id = uid('r'); @copy("$D/referentes/{$r['id']}.jpg", dir_ref($id) . '/cuadros.jpg'); $cuando = date('Y-m-d H:i:s', strtotime(ahora()) - $i);
    db()->prepare("INSERT INTO referencias (id, marca_id, pilar, tipo, url, nota, estado, analisis, creado, actualizado) VALUES (?,?,?, 'link', ?, ?, 'lista', ?, ?, ?)")
      ->execute([$id, $m, $r['pilar'], $r['url'], $r['nota'], je($r['analisis']), $cuando, $cuando]);
  }
}
/** Montajes de reel: la columna de cada video y los que le tocan a cada pilar de Cultura Octano según sus referentes. Se corre una vez. */
function perfiles_montajes(): void {
  if (ajuste('montajes_v') === 1) return;
  perfil_columna('videos', 'montaje');
  $st = db()->prepare("SELECT kit FROM marcas WHERE id = 'cultura-octano'"); $st->execute();
  if ($f = $st->fetch()) {
    $k = json_decode($f['kit'], true) ?: [];
    $M = ['recien-salido' => ['narrado', 'titular'], 'hoy-en-el-motor' => ['narrado', 'explicado', 'titular'], 'bandera-a-cuadros' => ['narrado', 'titular'], 'cual-te-llevas' => ['versus', 'narrado'],
      'yo-tuve-uno' => ['narrado'], 'no-te-la-creo' => ['explicado', 'narrado'], 'frases-y-memes' => ['frase', 'suma', 'titular']];
    foreach ($k['pilares'] ?? [] as $i => $p) if (isset($M[$p['id']]) && empty($p['formatos']['reel']['montajes'])) { $p = pilar_norm($p); $p['formatos']['reel']['montajes'] = $M[$p['id']]; $k['pilares'][$i] = $p; }
    db()->prepare("UPDATE marcas SET kit = ? WHERE id = 'cultura-octano'")->execute([je($k)]);
  }
  ajuste_set('montajes_v', 1);
}
/** "Lo grabé yo": los pilares de Cultura Octano que hablan de vehículos ofrecen el recorrido grabado por el dueño. Se corre una vez. */
function perfiles_co_grabado(): void {
  if (ajuste('grabado_co') === 1) return;
  $st = db()->prepare("SELECT kit FROM marcas WHERE id = 'cultura-octano'"); $st->execute(); $f = $st->fetch();
  ajuste_set('grabado_co', 1); if (!$f) return;
  $k = json_decode($f['kit'], true) ?: [];
  foreach ($k['pilares'] ?? [] as $i => $p) if (in_array($p['id'], ['recien-salido', 'cual-te-llevas', 'yo-tuve-uno'], true)) {
    $p = pilar_norm($p); $l = $p['formatos']['reel']['montajes'] ?? []; if (!$l) $l = ['narrado'];
    if (!in_array('grabado', $l, true)) $l[] = 'grabado';
    $p['formatos']['reel']['montajes'] = $l; $k['pilares'][$i] = $p;
  }
  db()->prepare("UPDATE marcas SET kit = ? WHERE id = 'cultura-octano'")->execute([je($k)]);
  db()->exec("UPDATE referencias SET analisis = REPLACE(analisis, 'Se graba, no lo arma la fábrica.', 'Lo grabas tú y la fábrica lo arma con «Lo grabé yo».') WHERE marca_id = 'cultura-octano' AND nota = 'Recorrido a cámara'");
}
/** Una sola carta de colección (la de la muestra que aprobó Alejandro el 2026-12-26): cabecera roja, franja azul y papel envejecido.
 *  Pone al día los diseños que ya estaban guardados. Se corre una vez; copia en ajustes.respaldo_cartas_co_v311. */
function perfiles_co_cartas(): void {
  if (ajuste('cartas_co') === 1) return;
  $S = json_decode((string)@file_get_contents(RAIZ . '/semillas/cultura-octano/formatos.json'), true); if (!$S) return;
  ajuste_set('cartas_co', 1);
  $nuevas = []; $guia = [];
  foreach ($S['tipos'] as $t) foreach ($t['spec']['laminas'] as $l) if ($l['tipo'] === 'tarjeta') { $nuevas[$l['titulo']] = $l; $guia[$t['nombre'] === 'Versus' ? 'v' : 'c'] = $l['guia']; }
  $st = db()->prepare("SELECT id, nombre, spec FROM plantillas WHERE marca_id = 'cultura-octano'"); $st->execute(); $antes = [];
  foreach ($st->fetchAll() as $p) {
    $sp = json_decode((string)$p['spec'], true); $toca = false;
    foreach ($sp['laminas'] ?? [] as $i => $l) {
      if (($l['tipo'] ?? '') !== 'tarjeta') continue;
      $toca = true; $l['estilo'] = ['acento' => '#E4452E'] + (array)($l['estilo'] ?? []);
      if (isset($nuevas[$l['titulo'] ?? ''])) $l['ante'] = $nuevas[$l['titulo']]['ante'];
      if (!empty($l['guia'])) $l['guia'] = $guia[$p['nombre'] === 'Versus' ? 'v' : 'c'];
      $sp['laminas'][$i] = $l;
    }
    if (!$toca) continue;
    $antes[$p['id']] = $p['spec'];
    db()->prepare("UPDATE plantillas SET spec = ? WHERE id = ?")->execute([je($sp), $p['id']]);
  }
  if ($antes) ajuste_set('respaldo_cartas_co_v311', $antes);
}
/** El Póster de Cultura Octano no le gustó a Alejandro (2026-12-26): sale de los diseños. Se corre una vez; copia en ajustes.respaldo_poster_co. */
function perfiles_co_sin_poster(): void {
  if (ajuste('poster_co') === 1) return;
  ajuste_set('poster_co', 1);
  $st = db()->prepare("SELECT * FROM plantillas WHERE marca_id = 'cultura-octano' AND nombre = 'Póster' AND pilar = 'bandera-a-cuadros'"); $st->execute();
  if (!$v = $st->fetchAll()) return;
  ajuste_set('respaldo_poster_co', $v);
  foreach ($v as $p) db()->prepare("DELETE FROM plantillas WHERE id = ?")->execute([$p['id']]);
}
/** SoyMotero como lo aprobó Alejandro el 2026-12-26: su ficha, la regla de los cc, los 11 pilares con el texto de SMNCO, qué reel lleva cada uno y los logos.
 *  Se corre una vez; el kit anterior queda completo en ajustes.respaldo_kit_sm_v312. Los diseños de carrusel no se tocan. */
function perfiles_sm(): void {
  if (ajuste('perfil_sm') === 1) return;
  $m = 'soymotero'; $D = RAIZ . "/semillas/$m"; $S = json_decode((string)@file_get_contents("$D/pilares.json"), true); if (!$S) return;
  $st = db()->prepare("SELECT kit FROM marcas WHERE id = ?"); $st->execute([$m]); $f = $st->fetch();
  ajuste_set('perfil_sm', 1); if (!$f) return; // primero la marca: dos visitas a la vez no pueden cargarlo dos veces
  $k = json_decode($f['kit'], true) ?: []; if (!ajuste('respaldo_kit_sm_v312')) ajuste_set('respaldo_kit_sm_v312', $k);
  $k = array_merge($k, [
    'que_es' => 'Somos un medio especializado en el mundo de la moto, con más de 18 años de experiencia en España. Ahora abrimos una edición para Colombia y les hablamos a los moteros colombianos con léxico, términos y contexto colombianos sobre el motociclismo.',
    'lema' => 'Yo solo sé que soy Motero, ¿y tú?',
    'publico' => 'Al motero colombiano que usa la moto a diario, viaja, es aficionado o busca la primera. En redes son sobre todo hombres de 18 a 54 años, con Bogotá, Medellín y Cali adelante. También a las moteras, que son 4 de cada 10 lectores en la web y menos de 1 de cada 10 seguidores en redes.',
    'promesa' => 'Enterarse primero y entender qué significa para su moto, su bolsillo y su ruta. Más que titulares: información útil, explicada por gente que sabe de motos.',
    'tono' => 'Cercano y corporativo: el motero que sabe y explica fácil. Más noticia y más "wow", con frases cortas. En redes tutea; en artículos trata de usted. Usa palabras colombianas: llantas, cilindraje, licencia. No toma partido ni habla mal de marcas, medios u otros moteros.',
    'cta' => 'Una sola acción según el pilar: comentar, guardar, compartir o etiquetar. Si es debate, la pregunta es neutral.',
  ]);
  $r = 'Los centímetros cúbicos se escriben siempre «cc» (ejemplo: 399 cc), nunca «cm3» ni «cm³».';
  if (!in_array($r, $k['reglas'] ?? [], true)) $k['reglas'] = [$r, ...($k['reglas'] ?? [])];
  $hay = array_column($k['pilares'] ?? [], null, 'id'); $base = array_column(perfiles_2026()[$m]['pilares'], null, 'id'); $nuevos = [];
  foreach ($S as $n) {
    $p = pilar_norm($hay[$n['id']] ?? $base[$n['id']]);
    foreach (['nombre', 'descripcion', 'para_que', 'regla'] as $c) $p[$c] = $n[$c];
    $sin = fn($g) => mb_strtolower(rtrim(trim($g), '.')); $ya = array_map($sin, $p['ganchos'] ?? []);
    foreach ($n['ganchos'] as $g) if (!in_array($sin($g), $ya, true)) $p['ganchos'][] = $g;
    foreach ($n['notas'] as $fmt => $t) if ($t !== '') $p['formatos'][$fmt]['notas'] = $t;
    $p['formatos']['reel']['modo'] = $n['modo']; $p['formatos']['reel']['montajes'] = $n['montajes'];
    if ($n['id'] === 'virales') { $p['formatos']['reel']['palabras'] = [10, 60]; $p['formatos']['reel']['visual'] = 'situación + frase corta en pantalla'; }
    $nuevos[] = $p; unset($hay[$n['id']]);
  }
  $k['pilares'] = [...$nuevos, ...array_values($hay)]; // los que haya creado el usuario se quedan
  $lg = array_column($k['logos'] ?? [], 'nombre');
  foreach ([['completo-oscuro', 'Completo claro', 'oscuro'], ['completo-claro', 'Completo oscuro', 'claro'], ['simbolo-oscuro', 'Símbolo amarillo', 'oscuro'], ['simbolo-claro', 'Símbolo en círculo gris', 'claro']] as [$a, $n, $fondo]) {
    $o = "$D/$a.png"; if (in_array($n, $lg, true) || !is_file($o)) continue;
    $id = uid('e'); if (!copy($o, dir_marca($m) . "/$id.png")) continue;
    [$w, $h] = getimagesize($o); $k['logos'][] = ['id' => $id, 'archivo' => "$id.png", 'nombre' => $n, 'fondo' => $fondo, 'w' => $w, 'h' => $h, 'alfa' => true];
  }
  db()->prepare("UPDATE marcas SET kit = ? WHERE id = ?")->execute([je($k), $m]);
}
/** SoyMotero: los seis reels aprobados el 2026-12-27, repartidos por pilar; el primero queda escogido. Se corre una vez. */
function perfiles_sm_reels(): void {
  if (ajuste('sm_reels') === 1) return;
  $st = db()->prepare("SELECT kit FROM marcas WHERE id = 'soymotero'"); $st->execute(); $f = $st->fetch();
  ajuste_set('sm_reels', 1); if (!$f) return;
  $k = json_decode($f['kit'], true) ?: []; if (!ajuste('respaldo_kit_sm_v3140')) ajuste_set('respaldo_kit_sm_v3140', $k);
  $M = ['lo-nuevo' => ['sm_frase', 'narrado'], 'la-prueba' => ['sm_persona', 'sm_destacadas'], 'cual-me-compro' => ['sm_destacadas', 'sm_persona'], 'vs' => ['sm_persona', 'sm_destacadas'], 'el-experto' => ['sm_persona', 'sm_destacadas'], 'mundo-electrico' => ['sm_frase', 'sm_persona'],
    'soymotera' => ['sm_entrevista', 'sm_persona'], 'esto-no-lo-sabias' => ['sm_frase', 'sm_destacadas'], 'rutas-y-destinos' => ['sm_destacadas', 'sm_persona'], 'la-comunidad-opina' => ['sm_entrevista', 'sm_frase'], 'virales' => ['sm_partida', 'sm_marco'], 'competicion' => ['sm_frase', 'narrado']];
  foreach ($k['pilares'] ?? [] as $i => $p) if (isset($M[$p['id']])) { $p = pilar_norm($p); $p['formatos']['reel']['montajes'] = $M[$p['id']]; $k['pilares'][$i] = $p; }
  db()->prepare("UPDATE marcas SET kit = ? WHERE id = 'soymotero'")->execute([je($k)]);
}
/** Pilar 12 de SoyMotero (pedido de Alejandro, 2026-12-26), el mismo de SMNCO. Solo agrega. Se corre una vez. */
function perfiles_sm_competicion(): void {
  if (ajuste('sm_competicion') === 1) return;
  $st = db()->prepare("SELECT kit FROM marcas WHERE id = 'soymotero'"); $st->execute(); $f = $st->fetch();
  ajuste_set('sm_competicion', 1); if (!$f) return;
  $k = json_decode($f['kit'], true) ?: []; if (in_array('competicion', array_column($k['pilares'] ?? [], 'id'), true)) return;
  if (!ajuste('respaldo_kit_sm_v3121')) ajuste_set('respaldo_kit_sm_v3121', $k);
  $p = perfil('competicion', '🏁', 'Competición', 'MotoGP y competición, con David Alonso como protagonista: horarios, resultados, tabla y noticias.', 'Que la afición colombiana nos siga para saber cómo va David carrera a carrera.',
    'Horarios siempre en hora de Colombia y resultados confirmados con la fuente oficial. Un rumor se dice como rumor.', ['¿A qué hora corre David Alonso este domingo?'],
    [[85, 130], 'fotos + texto grande', 'HOOK: El resultado o el dato más fuerte de David. | QUÉ PASÓ: Los hechos confirmados. | EL DATO: Puesto, tiempo o puntos. | LO QUE SIGUE: La próxima carrera, en hora de Colombia. | CTA: ¿En qué puesto termina la próxima?'],
    'PORTADA: La pregunta o el resultado que importa. | EL DATO: Horario, puesto o tiempo confirmado. | CONTEXTO: Qué significa para David. | TABLA: Cómo va el campeonato. | CIERRE: ¿En qué puesto termina?');
  $p['formatos']['reel']['notas'] = 'Reel corto de noticia. No usar videos de la transmisión de las carreras.';
  $p['formatos']['reel']['montajes'] = ['titular'];
  $p['formatos']['carrusel']['notas'] = 'Antes de la carrera, horarios. Al terminar, podio y «Así le fue a David».';
  $k['pilares'][] = $p; db()->prepare("UPDATE marcas SET kit = ? WHERE id = 'soymotero'")->execute([je($k)]);
}
/** Los diseños de carrusel de SoyMotero que aprobó Alejandro el 2026-12-26 y los logos de 2027. Se corre una vez.
 *  Los tipos básicos que nadie usó ni tocó se retiran, con copia en ajustes.respaldo_tipos_sm_v3122; los logos anteriores quedan como quitados. */
function perfiles_sm_formatos(): void {
  if (ajuste('formatos_sm') === 1) return;
  $m = 'soymotero'; $D = RAIZ . "/semillas/$m"; $S = json_decode((string)@file_get_contents("$D/formatos.json"), true); if (!$S) return;
  $st = db()->prepare("SELECT kit FROM marcas WHERE id = ?"); $st->execute([$m]); $f = $st->fetch();
  ajuste_set('formatos_sm', 1); if (!$f) return; // primero la marca: dos visitas a la vez no pueden cargarlo dos veces
  $k = json_decode($f['kit'], true) ?: []; if (!ajuste('respaldo_kit_sm_v3122')) ajuste_set('respaldo_kit_sm_v3122', $k);
  $nuevos = [];
  foreach ([['completo-oscuro', 'Completo 2027 para fondo oscuro', 'oscuro'], ['completo-claro', 'Completo 2027 para fondo claro', 'claro'], ['completo-amarillo', 'Completo 2027 para fondo amarillo', 'claro'], ['simbolo-oscuro', 'Símbolo 2027 amarillo', 'oscuro'],
    ['circulo-gris', 'Símbolo 2027 en círculo gris', 'claro'], ['circulo-amarillo', 'Símbolo 2027 en círculo amarillo', 'oscuro'], ['circulo-blanco', 'Símbolo 2027 en círculo blanco', 'oscuro']] as [$a, $n, $fondo]) {
    $o = "$D/logos27/$a.png"; $id = uid('e'); if (!is_file($o) || !copy($o, dir_marca($m) . "/$id.png")) continue;
    [$w, $h] = getimagesize($o); $nuevos[] = ['id' => $id, 'archivo' => "$id.png", 'nombre' => $n, 'fondo' => $fondo, 'w' => $w, 'h' => $h, 'alfa' => true];
  }
  if (count($nuevos) === 7) {
    foreach ($k['logos'] ?? [] as $i => $l) if (in_array($l['nombre'] ?? '', ['Completo claro', 'Completo oscuro', 'Símbolo amarillo', 'Símbolo en círculo gris'], true)) $k['logos'][$i]['quitado'] = true;
    $k['logos'] = [...$nuevos, ...($k['logos'] ?? [])];
    db()->prepare("UPDATE marcas SET kit = ? WHERE id = ?")->execute([je($k), $m]);
  }
  $st = db()->prepare("SELECT * FROM plantillas WHERE marca_id = ? AND nota = 'Tipo básico para arrancar' AND version = 1 AND creado = actualizado AND id NOT IN (SELECT plantilla_id FROM piezas WHERE plantilla_id IS NOT NULL)");
  $st->execute([$m]); $viejos = $st->fetchAll();
  if ($viejos) { ajuste_set('respaldo_tipos_sm_v3122', $viejos); foreach ($viejos as $v) db()->prepare("DELETE FROM plantillas WHERE id = ?")->execute([$v['id']]); }
  foreach ($S['tipos'] as $i => $t) {
    $id = uid('t'); $dir = dir_car($id); $sp = $t['spec']; $fotos = [];
    foreach ($sp['laminas'] as &$l) foreach (['foto', 'foto2', 'foto3'] as $c) if (!empty($l[$c])) {
      $b = $l[$c]; if (!isset($fotos[$b])) { $n = uid('f') . '.webp'; $fotos[$b] = @copy("$D/fotos/$b.webp", "$dir/$n") ? $n : ''; }
      if ($fotos[$b]) $l[$c] = $fotos[$b]; else unset($l[$c]);
    } unset($l);
    $cuando = date('Y-m-d H:i:s', strtotime(ahora()) - $i); // el primero queda de primero
    db()->prepare("INSERT INTO plantillas (id, marca_id, pilar, nombre, nota, estado, spec, refs, creado, actualizado) VALUES (?,?,?,?,?, 'aprobada', ?, '[]', ?, ?)")
      ->execute([$id, $m, $t['pilar'], $t['nombre'], $t['nota'], je(spec_limpia($sp)), $cuando, $cuando]);
  }
}
/** SoyMotero: la imagen para Facebook y WhatsApp, las nueve historias con stickers y los horarios, aprobados por Alejandro el 2026-12-27. Solo agrega. Se corre una vez. */
function perfiles_sm_sueltos(): void {
  if (ajuste('sm_sueltos') === 1) return;
  $m = 'soymotero'; $D = RAIZ . "/semillas/$m"; $S = json_decode((string)@file_get_contents("$D/sueltos.json"), true); if (!$S) return;
  $st = db()->prepare("SELECT id FROM marcas WHERE id = ?"); $st->execute([$m]); $f = $st->fetch();
  ajuste_set('sm_sueltos', 1); if (!$f) return; // primero la marca: dos visitas a la vez no pueden cargarlos dos veces
  car_tablas();
  foreach ($S['tipos'] as $i => $t) {
    $id = uid('t'); $dir = dir_car($id); $sp = $t['spec'];
    foreach ($sp['laminas'] as &$l) foreach (['foto', 'foto2'] as $c) if (!empty($l[$c])) { $n = uid('f') . '.webp'; if (@copy("$D/fotos/{$l[$c]}.webp", "$dir/$n")) $l[$c] = $n; else unset($l[$c]); }
    unset($l); $cuando = date('Y-m-d H:i:s', strtotime(ahora()) - $i); // el primero queda de primero
    db()->prepare("INSERT INTO plantillas (id, marca_id, pieza, pilar, nombre, nota, estado, spec, refs, creado, actualizado) VALUES (?,?,?,?,?,?, 'aprobada', ?, '[]', ?, ?)")
      ->execute([$id, $m, $t['pieza'], $t['pilar'], $t['nombre'], $t['nota'], je(spec_limpia($sp)), $cuando, $cuando]);
  }
}
/** SoyMotero: imagen propia para Vs. y El experto, y carrusel propio para Virales (pedido de Alejandro, 2026-12-28). Solo agrega. Se corre una vez. */
function perfiles_sm_v320(): void {
  if (ajuste('sm_v320') === 1) return;
  $m = 'soymotero'; $D = RAIZ . "/semillas/$m"; $S = json_decode((string)@file_get_contents("$D/v320.json"), true); if (!$S) return;
  $st = db()->prepare("SELECT id FROM marcas WHERE id = ?"); $st->execute([$m]); $f = $st->fetch();
  ajuste_set('sm_v320', 1); if (!$f) return;
  foreach ($S['tipos'] as $i => $t) {
    $id = uid('t'); $dir = dir_car($id); $sp = $t['spec'];
    foreach ($sp['laminas'] as &$l) foreach (['foto', 'foto2'] as $c) if (!empty($l[$c])) { $n = uid('f') . '.webp'; if (@copy("$D/fotos/{$l[$c]}.webp", "$dir/$n")) $l[$c] = $n; else unset($l[$c]); }
    unset($l); $cuando = date('Y-m-d H:i:s', strtotime(ahora()) - $i);
    db()->prepare("INSERT INTO plantillas (id, marca_id, pieza, pilar, pilares, nombre, nota, estado, spec, refs, creado, actualizado) VALUES (?,?,?,?,?,?,?, 'aprobada', ?, '[]', ?, ?)")
      ->execute([$id, $m, $t['pieza'], $t['pilar'], $t['pilares'], $t['nombre'], $t['nota'], je(spec_limpia($sp)), $cuando, $cuando]);
  }
}
/** Correcciones de Alejandro (2026-12-28): Virales es solo reel, El experto es solo historias y la imagen de Vs. se vota con reacciones. Se corre una vez. */
function perfiles_sm_v321(): void {
  if (ajuste('sm_v321') === 1) return;
  $t = (json_decode((string)@file_get_contents(RAIZ . '/semillas/soymotero/v320.json'), true)['tipos'] ?? [])[0] ?? null; if (!$t) return;
  $st = db()->prepare("SELECT kit FROM marcas WHERE id = 'soymotero'"); $st->execute(); $f = $st->fetch();
  ajuste_set('sm_v321', 1); if (!$f) return;
  $k = json_decode($f['kit'], true) ?: []; ajuste_set('respaldo_kit_sm_v3200', $k);
  foreach ($k['pilares'] ?? [] as $i => $p) if ($u = ['virales' => ['reel'], 'el-experto' => ['historia']][$p['id']] ?? null) $k['pilares'][$i]['usa'] = $u;
  db()->prepare("UPDATE marcas SET kit = ? WHERE id = 'soymotero'")->execute([je($k)]);
  $st = db()->prepare("SELECT id, pieza, nombre, pilares, spec FROM plantillas WHERE marca_id = 'soymotero'"); $st->execute(); $usada = db()->prepare("SELECT COUNT(*) c FROM piezas WHERE plantilla_id = ?");
  foreach ($st->fetchAll() as $p) {
    if (in_array([$p['pieza'], $p['nombre']], [['carrusel', 'Marco amarillo'], ['post', 'Consejo con tres claves']], true)) { // los cargó la v3.20 y no van
      $usada->execute([$p['id']]); if (!(int)$usada->fetch()['c']) { db()->prepare("DELETE FROM plantillas WHERE id = ?")->execute([$p['id']]); borrar_dir(dir_car($p['id'])); }
    } elseif ($p['pieza'] === 'post' && $p['nombre'] === 'Dos motos y una pregunta') {
      $s = json_decode($p['spec'], true); $s['enfoque'] = $t['spec']['enfoque']; foreach (['guia', 'titulo', 'cuerpo'] as $c) $s['laminas'][0][$c] = $t['spec']['laminas'][0][$c];
      db()->prepare("UPDATE plantillas SET nombre = ?, nota = ?, spec = ? WHERE id = ?")->execute([$t['nombre'], $t['nota'], je($s), $p['id']]);
    } elseif ($p['pieza'] === 'historia' && count($l = array_filter(explode(',', (string)$p['pilares']))) > 1 && in_array('virales', $l, true))
      db()->prepare("UPDATE plantillas SET pilares = ? WHERE id = ?")->execute([implode(',', array_diff($l, ['virales'])), $p['id']]);
  }
}
/** Un pilar puede servir solo para algunos formatos («usa»); vacío es todos. */
const FORMATO_T = ['carrusel' => 'carrusel', 'reel' => 'reel', 'historia' => 'historias', 'post' => 'imagen para Facebook y WhatsApp'];
function pilar_hace(array $marca, string $pilar, string $formato): void {
  $p = $pilar !== '' ? pilar_kit($marca['kit'], $pilar) : null; $u = $p['usa'] ?? [];
  if ($u && !in_array($formato, $u, true)) falla("El pilar {$p['nombre']} es solo para " . implode(' y ', array_map(fn($x) => FORMATO_T[$x] ?? $x, $u)));
}
/** SoyMotero, ordenado por pilar (pedido de Alejandro, 2026-12-27): cada historia, la imagen y cada reel salen solo donde sirven. Se corre una vez y respeta lo que ya se haya cambiado a mano. */
function perfiles_sm_orden(): void {
  car_tablas(); perfil_columna('plantillas', 'pilares', 600);
  if (ajuste('sm_orden') === 1) return;
  $st = db()->prepare("SELECT kit FROM marcas WHERE id = 'soymotero'"); $st->execute(); $f = $st->fetch();
  ajuste_set('sm_orden', 1); if (!$f) return;
  $D = [ // el primer pilar de cada lista es su casa: ahí sale de primero
    'Imagen con frase' => 'lo-nuevo,la-prueba,mundo-electrico,esto-no-lo-sabias,rutas-y-destinos,la-comunidad-opina,competicion',
    'La nota' => 'lo-nuevo,la-prueba,cual-me-compro,mundo-electrico,rutas-y-destinos,vs,el-experto,esto-no-lo-sabias,la-comunidad-opina,competicion,soymotera',
    '¿Cuál te llevas?' => 'vs', 'El experto responde' => 'el-experto', 'Adivina la moto' => 'esto-no-lo-sabias,virales',
    'Mito o verdad' => 'esto-no-lo-sabias,el-experto,mundo-electrico', 'Termómetro' => 'mundo-electrico,la-comunidad-opina,la-prueba,lo-nuevo',
    'Cuenta regresiva' => 'competicion,lo-nuevo', 'Muestra tu moto' => 'rutas-y-destinos,soymotera,virales', 'Completa la frase' => 'virales,soymotera',
  ];
  $u = db()->prepare("UPDATE plantillas SET pilares = ? WHERE marca_id = 'soymotero' AND pieza IN ('post', 'historia') AND nombre = ? AND COALESCE(pilar, '') = '' AND COALESCE(pilares, '') = ''");
  foreach ($D as $n => $p) $u->execute([$p, $n]);
  // montajes: lo que cargó la v3.15 => lo nuevo. Las entrevistas y las pruebas no se inventan: van con clips propios.
  $M = ['lo-nuevo' => [['sm_frase', 'narrado'], ['sm_frase', 'sm_persona']], 'cual-me-compro' => [['sm_destacadas', 'sm_persona'], ['sm_destacadas', 'sm_persona', 'sm_frase']],
    'rutas-y-destinos' => [['sm_destacadas', 'sm_persona'], ['sm_destacadas', 'sm_persona', 'sm_frase']], 'virales' => [['sm_partida', 'sm_marco'], ['sm_partida', 'sm_marco', 'sm_frase']], 'competicion' => [['sm_frase', 'narrado'], ['sm_frase']]];
  $k = json_decode($f['kit'], true) ?: []; ajuste_set('respaldo_kit_sm_v3191', $k);
  foreach ($k['pilares'] ?? [] as $i => $p) if (isset($M[$p['id']]) && ($p['formatos']['reel']['montajes'] ?? null) === $M[$p['id']][0]) $k['pilares'][$i]['formatos']['reel']['montajes'] = $M[$p['id']][1];
  db()->prepare("UPDATE marcas SET kit = ? WHERE id = 'soymotero'")->execute([je($k)]);
}
/** Lo que se guarda en videos.montaje: vacío es el narrado de siempre. Sin elección, el primero del pilar. */
function montaje_de(array $marca, string $pilar, $pedido = null): string {
  $sm = ($marca['id'] ?? '') === 'soymotero'; // SoyMotero solo usa los suyos: los demás tienen la estética de Cultura Octano
  $va = fn($x) => in_array($x, MONTAJES, true) && (!$sm || str_starts_with($x, 'sm_'));
  $m = is_string($pedido) && $va($pedido) ? $pedido : (string)(array_values(array_filter(array_diff(pilar_kit($marca['kit'], $pilar)['formatos']['reel']['montajes'] ?? [], CON_CLIPS), $va))[0] ?? ($sm ? 'sm_frase' : ''));
  return $m === 'narrado' || !in_array($m, MONTAJES, true) ? '' : $m;
}
/** Todo pilar debe poder hacer un carrusel: un tipo general por marca y, si la marca no tenía ninguno, unos básicos en sus colores. */
function perfiles_tipos_base(string $marca, array $kit, array $base): void {
  $st = db()->prepare("SELECT nombre, pilar FROM plantillas WHERE marca_id = ?"); $st->execute([$marca]); $hay = $st->fetchAll();
  if (in_array('Una idea por lámina', array_column($hay, 'nombre'), true)) return;
  $pil = array_column(perfiles_2026()[$marca]['pilares'], null, 'id');
  $est = $marca === 'cultura-octano' ? (object)[] : ['fondo' => $kit['fondo'] ?? '#111111', 'acento' => $kit['acento'] ?? '#CD2A18', 'foto' => ['tono' => 'color']];
  $meter = fn($pilar, $nombre, $sp) => db()->prepare("INSERT INTO plantillas (id, marca_id, pilar, nombre, nota, estado, spec, refs, creado, actualizado) VALUES (?,?,?,?, 'Tipo básico para arrancar', 'aprobada', ?, '[]', ?, ?)")
    ->execute([uid('t'), $marca, $pilar, $nombre, je(['estilo' => $est] + $sp), ahora(), ahora()]);
  $txt = fn($n, $g) => ['tipo' => 'texto', 'nombre' => $n, 'guia' => $g, 'titulo' => 'Una idea en pocas palabras', 'cuerpo' => 'Aquí va la explicación, en dos líneas.'];
  $meter('', 'Una idea por lámina', ['formato' => '4:5', 'serie' => '', 'enfoque' => 'Sigue el orden del pilar: cada lámina desarrolla una sola parte y deja ganas de pasar a la siguiente.', 'laminas' => [
    ['tipo' => 'portada', 'nombre' => 'Portada', 'guia' => 'El gancho del pilar.', 'titulo' => 'El gancho va aquí', 'cuerpo' => 'Texto de ejemplo'],
    $txt('Idea 1', 'La segunda parte del orden del pilar.'), $txt('Idea 2', 'La tercera parte.'), $txt('Idea 3', 'La cuarta parte, o el dato que remata.'),
    ['tipo' => 'pregunta', 'nombre' => 'Cierre', 'guia' => 'El cierre del pilar con su llamado a la acción.', 'titulo' => '¿Tú qué opinas?', 'cuerpo' => 'Cuéntalo en los comentarios.']]]);
  if ($hay) return;
  foreach (car_semillas() as $s) if (array_key_exists($s['nombre'], $base)) {
    $p = $pil[$base[$s['nombre']]] ?? null; $sp = $s['spec'];
    $sp['serie'] = $p['nombre'] ?? $s['nombre']; $sp['estilo'] = $est;
    $sp['enfoque'] = $p ? $p['descripcion'] . ' ' . $p['regla'] : 'Ranking del 3 al 1, con una razón concreta en cada puesto.';
    if (($p['id'] ?? '') === 'vs') $sp['laminas'][0]['titulo'] = $sp['laminas'][4]['titulo'] = '¿Tú cuál escoges?';
    if (($p['id'] ?? '') === 'producto') { $sp['laminas'][0]['guia'] = 'El problema que resuelve el accesorio.'; $sp['laminas'][0]['titulo'] = 'El problema que resuelve'; $sp['laminas'][1] = $txt('El producto', 'Qué es y qué lo hace útil. Sin precio, salvo que lo dé el dueño.');
      $sp['laminas'][2]['guia'] = 'Tres ventajas confirmadas del producto.'; $sp['laminas'][2]['filas'] = [['Material', 'De qué está hecho'], ['Uso', 'Para qué sirve'], ['Detalle', 'Lo que lo distingue']];
      $sp['laminas'][3] = $txt('Para quién', 'Qué motero lo necesita.'); $sp['laminas'][4] = ['tipo' => 'pregunta', 'nombre' => 'Cierre', 'guia' => 'Invita a las sedes o a la web.', 'titulo' => 'Ven y pruébalo', 'cuerpo' => 'Te asesoramos en nuestras sedes.']; }
    $meter($base[$s['nombre']], ($p['nombre'] ?? $s['nombre']) . ' (básico)', $sp);
  }
}

// ---------------------------------------------------------------- herencia
/** Id vigente de un pilar: el mismo si existe, o el que lo reemplazó. */
function pilar_id(array $kit, ?string $id): string {
  $id = (string)$id; if ($id === '' || in_array($id, array_column($kit['pilares'] ?? [], 'id'), true)) return $id;
  return (string)($kit['alias'][$id] ?? $id);
}
function pilar_kit(array $kit, ?string $id): ?array {
  $id = pilar_id($kit, $id); foreach ($kit['pilares'] ?? [] as $p) if ($p['id'] === $id) return $p; return null;
}
/** Pilar válido de una marca, o '' si no llegó ninguno. */
function pilar_valido(array $marca, $id): string {
  $id = (string)$id; if ($id === '') return ''; $p = pilar_kit($marca['kit'], $id); if (!$p) falla('Ese pilar ya no existe en la marca. Recarga la página.'); return $p['id'];
}
/** Lo que se le dice a quien escribe sobre el pilar en un formato. */
function pilar_texto(array $p, string $formato, bool $estructura = true): string {
  $f = $p['formatos'][$formato] ?? []; $t = ["PILAR: {$p['nombre']}. " . ($p['descripcion'] ?? '')];
  if (!empty($p['para_que'])) $t[] = 'Para qué: ' . $p['para_que'];
  if (!empty($p['regla'])) $t[] = 'Regla del pilar (se cumple siempre): ' . $p['regla'];
  if (!empty($f['notas'])) $t[] = "Indicaciones para $formato: " . $f['notas'];
  if ($estructura && !empty($f['estructura'])) $t[] = 'Orden en que se cuenta (si el tipo tiene láminas fijas, mandan sus láminas): ' . implode(' → ', array_map(fn($e) => $e['parte'] . ($e['instruccion'] ? " ({$e['instruccion']})" : ''), $f['estructura']));
  if ($estructura && !empty($p['ganchos'])) $t[] = 'Ejemplos de gancho: ' . implode(' / ', $p['ganchos']);
  return implode("\n", $t);
}
/** La marca como la entiende el obrero: pilares planos y, para una pieza, lo del formato y el pilar por encima de lo general. */
function marca_para(array $m, ?string $pilar = null, string $formato = 'reel', bool $enTono = false): array {
  $k = $m['kit'] ?: []; $p = $pilar ? pilar_kit($k, $pilar) : null;
  $ficha = []; foreach (FICHA as $c => $t) if (trim((string)($k[$c] ?? '')) !== '') $ficha[] = "$t: " . trim($k[$c]);
  if ($ficha) $k['tono'] = trim(($k['tono'] ?? '') . "\n" . implode("\n", $ficha));
  if ($p) {
    $f = $p['formatos'][$formato] ?? [];
    if ($cta = ($f['cta'] ?? '') ?: ($p['cta'] ?? '')) $k['cta'] = $cta;
    foreach (['acento', 'voz', 'velocidad'] as $c) if (!empty($f[$c])) $k[$c] = $f[$c];
    if ($enTono) $k['tono'] = trim(($k['tono'] ?? '') . "\n" . pilar_texto($p, $formato, false));
  }
  $k['pilares'] = array_map(function ($x) {
    $x = pilar_norm($x); $r = $x['formatos']['reel'];
    $extra = array_filter([!empty($x['usa']) ? 'SOLO se hace en formato: ' . implode(' y ', array_map(fn($u) => FORMATO_T[$u] ?? $u, $x['usa'])) . '.' : '', !empty($x['para_que']) ? 'Para qué: ' . $x['para_que'] : '', !empty($x['regla']) ? 'Regla que se cumple siempre: ' . $x['regla'] : '', !empty($r['notas']) ? 'Indicaciones: ' . $r['notas'] : '']);
    return ['id' => $x['id'], 'nombre' => $x['nombre'], 'emoji' => $x['emoji'] ?? '', 'descripcion' => trim(($x['descripcion'] ?? '') . ' ' . implode(' ', $extra)), 'ganchos' => $x['ganchos'] ?? [],
            'palabras' => ($r['palabras'] ?? []) ?: [80, 130], 'visual' => $r['visual'] ?? '', 'estructura' => ($r['estructura'] ?? []) ?: partes_txt('HOOK: Lo más fuerte primero. | DESARROLLO: La historia o el dato. | CIERRE: El remate. | CTA: Pregunta corta.')];
  }, $k['pilares'] ?? []);
  unset($k['alias'], $k['formas'], $k['v']);
  $m['kit'] = $k; return $m;
}
/** Resumen para comprobar qué quedó cargado (sin datos de usuarios). */
function perfiles_resumen(): array {
  $t = db()->query("SELECT marca_id, pilar, estado, COUNT(*) c FROM plantillas GROUP BY marca_id, pilar, estado")->fetchAll();
  return array_map(function ($m) use ($t) { $k = json_decode($m['kit'], true) ?: []; return ['id' => $m['id'], 'nombre' => $m['nombre'], 'activo' => (int)$m['activo'], 'v' => $k['v'] ?? 0, 'montajes' => array_filter(array_map(fn($p) => implode(',', $p['formatos']['reel']['montajes'] ?? []), array_column($k['pilares'] ?? [], null, 'id'))), 'videos_con_montaje' => (int)db()->query("SELECT COUNT(*) c FROM videos WHERE montaje <> '' AND marca_id = " . db()->quote($m['id']))->fetch()['c'], 'logos' => array_map(fn($e) => $e['nombre'] . (is_file(dir_marca($m['id']) . '/' . $e['archivo']) ? '' : ' (falta el archivo)'), array_values(array_filter($k['logos'] ?? [], fn($e) => empty($e['quitado'])))), 'sin_credito' => !empty($k['clips_sin_credito']), 'ficha' => array_values(array_filter(array_keys(FICHA), fn($c) => !empty($k[$c]))), 'palabras' => array_map(fn($p) => $p['formatos']['reel']['palabras'] ?? null, $k['pilares'] ?? []), 'pilares' => array_column($k['pilares'] ?? [], 'id'), 'formas' => count($k['formas'] ?? []), 'graficos' => count(array_filter($k['graficos'] ?? [], fn($e) => empty($e['quitado']) && is_file(dir_marca($m['id']) . '/' . $e['archivo']))), 'disenos' => array_map(fn($p) => ($p['pilar'] ?: 'general') . ': ' . $p['nombre'], array_values(array_filter(db()->query("SELECT marca_id, pilar, nombre FROM plantillas ORDER BY pilar, creado DESC")->fetchAll(), fn($x) => $x['marca_id'] === $m['id']))), 'reels' => array_map(fn($p) => ($p['pilar'] ?: 'general') . ': ' . $p['nota'] . ' (' . $p['estado'] . ')', array_values(array_filter(db()->query("SELECT marca_id, pilar, nota, estado FROM referencias ORDER BY pilar, creado DESC")->fetchAll(), fn($x) => $x['marca_id'] === $m['id']))), 'tipos' => array_values(array_filter($t, fn($x) => $x['marca_id'] === $m['id']))]; },
    db()->query("SELECT id, nombre, activo, kit FROM marcas ORDER BY orden")->fetchAll());
}
