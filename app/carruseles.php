<?php
// la fábrica. — productor de carruseles: plantillas (sacadas de referentes), piezas, fotos y su cola para el obrero.
declare(strict_types=1);

const TIPOS_MAX = 10; // tipos por pilar (y otros 10 generales de la marca)
const CAR_EDITABLE = ['revision', 'listo', 'publicado', 'error'];
const PARTES_MAX = ['portada' => 1, 'interna' => 8, 'cierre' => 1]; // capturas por parte de un tipo
const ELEM_CLASES = ['logos' => ['campo' => 'fondo', 'ops' => ['oscuro', 'claro', 'cualquiera'], 'max' => 12], 'graficos' => ['campo' => 'uso', 'ops' => ['fondo', 'marco', 'adorno'], 'max' => 40]];
const CAR_CAMPOS = ['parte', 'tipo', 'nombre', 'guia', 'ante', 'numero', 'titulo', 'cuerpo', 'a', 'b', 'nombre_a', 'nombre_b', 'foto', 'foto2', 'foto3', 'buscar', 'buscar2', 'buscar3', 'credito', 'credito2', 'credito3', 'lado'];
const PIEZAS = ['carrusel', 'post', 'historia']; // post: una imagen para Facebook y WhatsApp
const STICKER_TXT = ['texto' => 90, 'emoji' => 8, 'fecha' => 40, 'nota' => 160];

function car_tablas(): void {
  $m = is_sqlite() ? '' : ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
  db()->exec("CREATE TABLE IF NOT EXISTS plantillas (id VARCHAR(40) PRIMARY KEY, marca_id VARCHAR(40) NOT NULL, pieza VARCHAR(20) NOT NULL DEFAULT 'carrusel', nombre VARCHAR(160) NOT NULL, nota TEXT, estado VARCHAR(20) NOT NULL, spec MEDIUMTEXT, refs MEDIUMTEXT, analisis MEDIUMTEXT, feedback TEXT, version INT NOT NULL DEFAULT 1, uso MEDIUMTEXT, error TEXT, creado VARCHAR(20), actualizado VARCHAR(20))$m");
  db()->exec("CREATE TABLE IF NOT EXISTS piezas (id VARCHAR(40) PRIMARY KEY, marca_id VARCHAR(40) NOT NULL, pieza VARCHAR(20) NOT NULL DEFAULT 'carrusel', plantilla_id VARCHAR(40), tema TEXT NOT NULL, notas TEXT, serie VARCHAR(80), formato VARCHAR(10), estilo MEDIUMTEXT, laminas MEDIUMTEXT, copy_texto MEDIUMTEXT, fuentes MEDIUMTEXT, fotos MEDIUMTEXT, estado VARCHAR(20) NOT NULL, paso VARCHAR(160), feedback TEXT, version INT NOT NULL DEFAULT 0, finales INT NOT NULL DEFAULT 0, drive VARCHAR(255), uso MEDIUMTEXT, error TEXT, creado VARCHAR(20), actualizado VARCHAR(20))$m");
  db()->exec("CREATE TABLE IF NOT EXISTS recortes (id VARCHAR(40) PRIMARY KEY, marca_id VARCHAR(40) NOT NULL, estado VARCHAR(20) NOT NULL, creado VARCHAR(20), actualizado VARCHAR(20))$m"); // v3.20: fotos sin fondo para los banners
  if (!ajuste('car_link')) { // v3.6: carruseles desde un link
    try { db()->query("SELECT link FROM piezas LIMIT 1"); }
    catch (Throwable $e) { db()->exec("ALTER TABLE piezas ADD COLUMN link TEXT"); }
    ajuste_set('car_link', true);
  }
  if (!ajuste('car_mensaje')) { // v3.17: el mensaje de WhatsApp de una imagen
    try { db()->query("SELECT mensaje FROM piezas LIMIT 1"); }
    catch (Throwable $e) { db()->exec("ALTER TABLE piezas ADD COLUMN mensaje TEXT"); }
    ajuste_set('car_mensaje', true);
  }
  if (!ajuste('car_semillas')) {
    $hay = db()->query("SELECT COUNT(*) c FROM marcas WHERE id = 'cultura-octano'")->fetch();
    if ((int)$hay['c']) foreach (car_semillas() as $s)
      db()->prepare("INSERT INTO plantillas (id, marca_id, nombre, nota, estado, spec, refs, creado, actualizado) VALUES (?, 'cultura-octano', ?, 'Plantilla base de Cultura Octano', 'aprobada', ?, '[]', ?, ?)")
        ->execute([uid('t'), $s['nombre'], je($s['spec']), ahora(), ahora()]);
    ajuste_set('car_semillas', true);
  }
}
/** Las 6 plantillas que ya existían en el obrero, con su estilo "la foto manda". */
function car_semillas(): array {
  $f = fn($t, $n, $g, $ej) => ['tipo' => $t, 'nombre' => $n, 'guia' => $g] + $ej;
  $fin = fn($t, $c) => $f('pregunta', 'Pregunta final', 'Pregunta concreta que divida opiniones y una acción sencilla.', ['titulo' => $t, 'cuerpo' => $c]);
  $enf = ['Duelo' => 'Provoca: cada round toma partido con un dato y deja la decisión a quien lee. Tono de discusión entre amigos.', 'Mito o verdad' => 'Curioso y directo: primero la creencia como la dice la gente, luego la prueba y un veredicto sin rodeos.',
    'Historia' => 'Nostálgico, en segunda persona: recuerdos concretos de cuando ese vehículo rodaba en Colombia. Cuenta como un amigo mayor, sin tono de enciclopedia.', 'Lanzamiento' => 'Claro y con criterio: qué llegó, cuánto vale y una opinión honesta. Nada de tono publicitario.',
    'Pantalla y música' => 'Entra por el recuerdo de la escena o la canción y remata con un secreto que casi nadie sabe.', 'Top 3' => 'Opinión con argumentos: del 3 al 1, dejando claro que se puede discutir.'];
  $arma = fn($n, $serie, $lam) => ['nombre' => $n, 'spec' => ['formato' => '4:5', 'serie' => $serie, 'enfoque' => $enf[$n], 'estilo' => (object)[], 'laminas' => $lam]];
  $round = fn($n, $a, $b) => $f('round', "Round $n", 'Una sola comparación, con dato. a y b en máximo 5 palabras.', ['ante' => "Round $n", 'nombre_a' => 'Moto', 'a' => $a, 'nombre_b' => 'Carro', 'b' => $b]);
  return [
    $arma('Duelo', '¿Cuál te llevas?', [$f('duelo', 'Portada', 'La pregunta del duelo y los dos rivales.', ['titulo' => '¿Cuál te llevas?', 'a' => 'Dos ruedas', 'b' => 'Cuatro ruedas']),
      $round(1, 'Entra con menos plata', 'Pide más desde el día uno'), $round(2, 'Sale del trancón', 'Te cubre de la lluvia'), $round(3, 'Cada curva se siente', 'Llegas descansado'), $fin('¿Con cuál te quedas?', 'Escríbelo en los comentarios: moto o carro.')]),
    $arma('Mito o verdad', 'No te la creo', [$f('portada', 'Portada', 'La creencia, dicha como la dice la gente.', ['titulo' => 'Hay que calentar la moto 10 minutos', 'cuerpo' => '¿Mito o verdad?']),
      $f('texto', 'Lo que se dice', 'Por qué tanta gente lo cree.', ['ante' => 'Lo que se dice', 'titulo' => 'Que si no, el motor sufre', 'cuerpo' => 'Aquí va de dónde viene la creencia, en dos líneas.']),
      $f('texto', 'Lo que pasa', 'La prueba o el dato, con fuente.', ['ante' => 'Lo que pasa hoy', 'titulo' => 'La inyección compensa sola', 'cuerpo' => 'Aquí va la explicación sencilla, en dos líneas.']),
      $f('veredicto', 'Veredicto', 'MITO, VERDAD o A MEDIAS y la razón.', ['ante' => 'Veredicto', 'numero' => 'Mito', 'cuerpo' => 'Aquí va la razón en una frase.']), $fin('¿Tú cuánto la calientas?', 'Cuéntalo abajo.')]),
    $arma('Historia', 'Yo tuve uno', [$f('portada', 'Portada', 'El vehículo y por qué se recuerda.', ['titulo' => 'La primera moto no se olvida', 'cuerpo' => 'Texto de ejemplo']),
      $f('numero', 'Primer hito', 'Año y qué pasó.', ['numero' => '1998', 'titulo' => 'Cómo llegó al país', 'cuerpo' => 'Aquí va el primer hito, en dos o tres líneas.']),
      $f('numero', 'Segundo hito', 'Año y qué cambió.', ['numero' => '2005', 'titulo' => 'Cuando estaba en todas partes', 'cuerpo' => 'Aquí va el segundo hito, en dos o tres líneas.']),
      $f('texto', 'Hoy', 'Qué pasó con él y cómo se consigue hoy.', ['ante' => 'Hoy', 'titulo' => 'Dónde quedó', 'cuerpo' => 'Aquí va el cierre de la historia.']), $fin('¿Cuál fue la tuya?', 'Marca, modelo y año en los comentarios.')]),
    $arma('Lanzamiento', 'Recién salido', [$f('portada', 'Portada', 'Modelo y lo más fuerte que trae.', ['titulo' => 'Nombre del lanzamiento', 'cuerpo' => 'Lo que trae']),
      $f('numero', 'Precio', 'Precio confirmado en Colombia; si no hay, decirlo.', ['numero' => '$00 M', 'titulo' => 'Precio de lista', 'cuerpo' => 'Aquí va el precio, la fecha y la fuente.']),
      $f('ficha', 'Tres claves', 'Tres filas: motor, equipamiento, rival.', ['titulo' => 'Tres claves', 'filas' => [['Motor', 'Cilindraje y potencia'], ['Equipamiento', 'Lo que trae de serie'], ['Rival', 'Contra quién compite']]]),
      $f('texto', '¿Vale la pena?', 'Opinión corta: a quién le sirve y a quién no.', ['ante' => '¿Vale la pena?', 'titulo' => 'Para quién sí', 'cuerpo' => 'Aquí va la opinión.']), $fin('¿La comprarías?', 'Sí o no, y por qué.')]),
    $arma('Pantalla y música', 'Carro de película', [$f('portada', 'Portada', 'Película, serie o canción y su vehículo.', ['titulo' => 'El carro que se robó la película', 'cuerpo' => 'Texto de ejemplo']),
      $f('ficha', 'Ficha', 'Tres o cuatro datos.', ['titulo' => 'La ficha', 'filas' => [['Película', 'Nombre y año'], ['Vehículo', 'Modelo'], ['Quién lo maneja', 'Personaje']]]),
      $f('texto', 'El secreto', 'Lo que casi nadie sabe del rodaje o la canción.', ['ante' => 'El secreto', 'titulo' => 'Lo que no se vio', 'cuerpo' => 'Aquí va el dato, en dos líneas.']), $fin('¿Cuál falta?', 'Escríbelo en los comentarios.')]),
    $arma('Top 3', 'Top 3', [$f('portada', 'Portada', 'Qué se está ordenando y con qué criterio.', ['titulo' => 'Las tres que marcaron época', 'cuerpo' => 'Texto de ejemplo']),
      $f('numero', 'Puesto 3', 'Nombre y razón.', ['numero' => '3', 'titulo' => 'Tercer puesto', 'cuerpo' => 'Aquí va la razón.']), $f('numero', 'Puesto 2', 'Nombre y razón.', ['numero' => '2', 'titulo' => 'Segundo puesto', 'cuerpo' => 'Aquí va la razón.']),
      $f('numero', 'Puesto 1', 'Nombre y razón.', ['numero' => '1', 'titulo' => 'Primer puesto', 'cuerpo' => 'Aquí va la razón.']), $fin('¿Cuál falta?', 'Arma tu top 3 en los comentarios.')]),
  ];
}

function tipos_cupo(string $marca, string $pilar = '', string $pieza = 'carrusel'): void {
  $st = db()->prepare("SELECT COUNT(*) c FROM plantillas WHERE marca_id = ? AND COALESCE(pilar, '') = ? AND pieza = ?"); $st->execute([$marca, $pilar, $pieza]);
  if ((int)$st->fetch()['c'] >= TIPOS_MAX) falla(($pilar ? 'Este pilar' : 'Esta marca') . ' ya tiene ' . TIPOS_MAX . ' tipos. Borra uno que no uses para crear otro.');
}
function plantilla(string $id): array {
  $st = db()->prepare("SELECT * FROM plantillas WHERE id = ?"); $st->execute([$id]);
  $r = $st->fetch(); if (!$r) falla('Esa plantilla no existe', 404);
  return filas_json($r, ['spec', 'refs', 'analisis', 'uso']);
}
function pieza(string $id): array {
  $st = db()->prepare("SELECT * FROM piezas WHERE id = ?"); $st->execute([$id]);
  $r = $st->fetch(); if (!$r) falla('Ese carrusel no existe', 404);
  return filas_json($r, ['estilo', 'laminas', 'fuentes', 'fotos', 'uso']);
}
function car_actualizar(string $tabla, string $id, array $c): void {
  $c['actualizado'] = ahora();
  $set = implode(', ', array_map(fn($k) => "$k = ?", array_keys($c)));
  db()->prepare("UPDATE $tabla SET $set WHERE id = ?")->execute([...array_map(fn($v) => is_array($v) || is_object($v) ? je($v) : $v, array_values($c)), $id]);
}
function dir_car(string $id): string {
  $d = ARCHIVOS . '/carruseles/' . preg_replace('/[^a-z0-9]/i', '', $id);
  if (!is_dir($d)) mkdir($d, 0775, true);
  return $d;
}
/** Solo campos conocidos y largos razonables. El dibujo además valida estilos y escapa textos. */
function laminas_limpias($ls): array {
  $out = [];
  foreach (array_slice(is_array($ls) ? array_values($ls) : [], 0, 20) as $l) {
    if (!is_array($l)) continue;
    $n = [];
    foreach (CAR_CAMPOS as $k) if (isset($l[$k]) && is_scalar($l[$k]) && (string)$l[$k] !== '') $n[$k] = mb_substr((string)$l[$k], 0, 900);
    foreach (['foto', 'foto2', 'foto3'] as $k) if (isset($n[$k])) $n[$k] = basename($n[$k]);
    if (!empty($l['filas']) && is_array($l['filas'])) $n['filas'] = array_map(fn($f) => [mb_substr((string)($f[0] ?? ''), 0, 80), mb_substr((string)($f[1] ?? ''), 0, 200)], array_slice(array_values(array_filter($l['filas'], 'is_array')), 0, 8));
    if (!empty($l['sticker']) && is_array($l['sticker'])) {
      $s = []; foreach (STICKER_TXT as $k => $max) if (isset($l['sticker'][$k]) && is_scalar($l['sticker'][$k]) && (string)$l['sticker'][$k] !== '') $s[$k] = mb_substr((string)$l['sticker'][$k], 0, $max);
      if (!empty($l['sticker']['opciones']) && is_array($l['sticker']['opciones'])) $s['opciones'] = array_map(fn($o) => mb_substr(is_scalar($o) ? (string)$o : '', 0, 60), array_slice(array_values($l['sticker']['opciones']), 0, 4));
      if (!empty($l['sticker']['correcta'])) $s['correcta'] = max(1, min(4, (int)$l['sticker']['correcta']));
      if ($s) $n['sticker'] = $s;
    }
    foreach (['enc', 'enc2', 'enc3'] as $k) if (!empty($l[$k]) && is_array($l[$k])) $n[$k] = array_map('floatval', array_intersect_key($l[$k], ['x' => 1, 'y' => 1, 'z' => 1]));
    if (!empty($l['estilo']) && is_array($l['estilo'])) $n['estilo'] = $l['estilo'];
    if (!empty($l['elementos']) && is_array($l['elementos'])) foreach (array_slice(array_values(array_filter($l['elementos'], 'is_array')), 0, 12) as $e) {
      if (!preg_match('/^e[0-9a-f]{4,30}$/', (string)($e['id'] ?? ''))) continue;
      $x = ['id' => $e['id']] + (empty($e['tras']) ? [] : ['tras' => true]);
      foreach (['x', 'y', 'w', 'giro', 'op'] as $k) if (isset($e[$k]) && is_numeric($e[$k])) $x[$k] = round((float)$e[$k], 2);
      $n['elementos'][] = $x;
    }
    $n['tipo'] = $n['tipo'] ?? 'texto';
    $out[] = $n;
  }
  return $out;
}
function spec_limpia($s): array {
  $s = is_array($s) ? $s : [];
  return ['formato' => in_array($s['formato'] ?? '', ['4:5', '3:4', '1:1', '9:16'], true) ? $s['formato'] : '4:5', 'serie' => mb_substr((string)($s['serie'] ?? ''), 0, 60), 'enfoque' => mb_substr((string)($s['enfoque'] ?? ''), 0, 2500),
          'estilo' => !empty($s['estilo']) && is_array($s['estilo']) ? $s['estilo'] : (object)[], 'laminas' => laminas_limpias($s['laminas'] ?? []), 'partes' => !empty($s['partes']), 'internas' => max(0, min(12, (int)($s['internas'] ?? 0)))];
}
/** Capturas de una parte del referente (portada, interna o cierre), marcadas para que el obrero las estudie. */
function car_refs(string $campo, string $parte, string $dir, bool $agrega = false): array {
  return array_map(fn($r) => $r + ['parte' => $parte, 'nuevo' => true] + ($agrega ? ['agrega' => true] : []), car_imagenes($campo, $dir, PARTES_MAX[$parte]));
}
/** Guarda imágenes subidas comprobando que de verdad lo sean. */
function car_imagenes(string $campo, string $dir, int $max = 12): array {
  $ok = [];
  foreach (guardar_subidas($campo, $dir) as $g) {
    $i = @getimagesize("$dir/{$g['archivo']}");
    if (!$i || !in_array($i[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true) || count($ok) >= $max) { @unlink("$dir/{$g['archivo']}"); continue; }
    $ext = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_WEBP => 'webp'][$i[2]];
    $n = uid('f') . ".$ext";
    rename("$dir/{$g['archivo']}", "$dir/$n");
    $ok[] = ['archivo' => $n, 'original' => mb_substr((string)$g['original'], 0, 120)];
  }
  return $ok;
}
function wiki_get(string $url, int $max = 0): string { // solo se llama con direcciones de Wikimedia, Flickr u Openverse
  $ctx = stream_context_create(['http' => ['timeout' => 25, 'follow_location' => 0, 'header' => "User-Agent: lafabrica/3.5\r\n"]]);
  $r = @file_get_contents($url, false, $ctx, 0, $max ?: null);
  if ($r === false) throw new RuntimeException('El banco de fotos no respondió');
  return $r;
}
function wiki_buscar(string $q): array {
  $pedir = fn() => json_decode(wiki_get('https://commons.wikimedia.org/w/api.php?' . http_build_query(['action' => 'query', 'format' => 'json', 'generator' => 'search', 'gsrsearch' => "filetype:bitmap $q", 'gsrnamespace' => 6, 'gsrlimit' => 30,
    'prop' => 'imageinfo', 'iiprop' => 'url|size|mime|extmetadata', 'iiurlwidth' => 330])), true);
  $j = $pedir();
  if (isset($j['error'])) { sleep(4); $j = $pedir(); }
  if (isset($j['error'])) throw new RuntimeException('Wikimedia está ocupado');
  $p = array_values($j['query']['pages'] ?? []);
  usort($p, fn($a, $b) => ($a['index'] ?? 99) <=> ($b['index'] ?? 99));
  $out = [];
  foreach ($p as $x) {
    $i = $x['imageinfo'][0] ?? null;
    if (!$i || ($i['width'] ?? 0) < 900 || !in_array($i['mime'] ?? '', ['image/jpeg', 'image/png'], true)) continue;
    $t = preg_replace('/^File:|\.\w+$/', '', $x['title']);
    $out[] = ['ref' => 'wm:' . $x['title'], 'titulo' => $x['title'], 'mini' => $i['thumburl'] ?? $i['url'], 'medidas' => $i['width'] . '×' . $i['height'],
              'credito' => mb_substr("$t - " . trim(html_entity_decode(strip_tags($i['extmetadata']['Artist']['value'] ?? 'autor desconocido'))) . ' (' . ($i['extmetadata']['LicenseShortName']['value'] ?? 'ver licencia') . ') vía Wikimedia Commons', 0, 300)];
  }
  return $out;
}

/** Nombre del archivo de Commons al que apunta una dirección de upload.wikimedia.org, o ''. */
function archivo_wiki(string $u): string {
  return preg_match('~^https://upload\.wikimedia\.org/wikipedia/commons/\w/\w\w/([^/?]+)$~', $u, $m) ? str_replace('_', ' ', rawurldecode($m[1])) : '';
}
/** Openverse (Flickr + Wikimedia, con licencia comercial y modificable); si trae pocas, también Commons. */
function fotos_buscar(string $q): array {
  $out = []; $ya = []; $error = null;
  try {
    $j = json_decode(wiki_get('https://api.openverse.org/v1/images/?' . http_build_query(['q' => $q, 'license_type' => 'commercial,modification', 'extension' => 'jpg,png', 'page_size' => 20])), true);
    foreach ($j['results'] ?? [] as $x) if (($x['width'] ?? 0) >= 800 && ($x['height'] ?? 0) >= 600) {
      $ya[] = 'wm:File:' . archivo_wiki((string)$x['url']);
      $out[] = ['ref' => 'ov:' . $x['id'], 'titulo' => (string)($x['title'] ?? ''), 'mini' => $x['thumbnail'], 'medidas' => $x['width'] . '×' . $x['height'],
                'credito' => mb_substr(($x['title'] ?: 'Foto') . ' - ' . ($x['creator'] ?: 'autor desconocido') . ' (' . (in_array($x['license'], ['cc0', 'pdm'], true) ? 'dominio público' : trim('CC ' . strtoupper($x['license']) . ' ' . $x['license_version'])) . ') vía ' . ucfirst((string)$x['source']), 0, 300)];
    }
  } catch (Throwable $e) { $error = $e; }
  if (count($out) < 6) try { $out = array_merge($out, array_values(array_filter(wiki_buscar($q), fn($x) => !in_array($x['ref'], $ya, true)))); } catch (Throwable $e) { $error = $e; }
  if (!$out && $error) falla('El banco de fotos está ocupado. Espera unos segundos y busca otra vez.', 503);
  return $out;
}

/** Logos y elementos gráficos de una marca. Lo quitado se esconde pero sigue sirviendo a lo que ya lo usa. */
function elem_kit(string $marca, callable $f): array {
  $k = marca($marca)['kit'] ?: []; $k = $f($k);
  db()->prepare("UPDATE marcas SET kit = ? WHERE id = ?")->execute([je($k), $marca]);
  return ['ok' => true, 'logos' => $k['logos'] ?? [], 'graficos' => $k['graficos'] ?? []];
}
function elem_accion(string $a, array $b): void {
  if ((yo()['rol'] ?? '') !== 'admin') falla('Solo administradores', 403);
  $m = marca((string)($b['marca'] ?? '')); $cl = (string)($b['clase'] ?? ''); $def = ELEM_CLASES[$cl] ?? null; if (!$def) falla('Clase desconocida');
  $campo = $def['campo']; $op = fn($v) => in_array($v, $def['ops'], true) ? $v : end($def['ops']);
  if ($a === 'car_elem_subir') {
    if (count(array_filter($m['kit'][$cl] ?? [], fn($e) => empty($e['quitado']))) >= $def['max']) falla("Máximo {$def['max']}. Quita alguno que no uses.");
    $t = $_FILES['archivo']['tmp_name'] ?? ''; $i = $t && $_FILES['archivo']['error'] === UPLOAD_ERR_OK ? @getimagesize($t) : false;
    $ext = [IMAGETYPE_PNG => 'png', IMAGETYPE_JPEG => 'jpg', IMAGETYPE_WEBP => 'webp'][$i[2] ?? 0] ?? null;
    if (!$ext) falla('Sube un PNG, JPG, WEBP o SVG'); if (filesize($t) > 15 * 1024 * 1024 || $i[0] > 8000 || $i[1] > 8000) falla('Esa imagen es muy grande. Máximo 15 MB y 8000 píxeles.');
    $id = uid('e'); move_uploaded_file($t, dir_marca($m['id']) . "/$id.$ext");
    $n = ['id' => $id, 'archivo' => "$id.$ext", 'nombre' => mb_substr(trim((string)($b['nombre'] ?? '')) ?: 'Sin nombre', 0, 60), $campo => $op($b[$campo] ?? ''), 'w' => $i[0], 'h' => $i[1]] + (empty($b['alfa']) ? [] : ['alfa' => true]);
    out(elem_kit($m['id'], function ($k) use ($cl, $n) { $k[$cl][] = $n; return $k; }) + ['id' => $id]);
  }
  $id = (string)($b['elem'] ?? '');
  out(elem_kit($m['id'], function ($k) use ($cl, $id, $a, $b, $campo, $op) {
    $L = array_values($k[$cl] ?? []); $i = array_search($id, array_column($L, 'id'), true); if ($i === false) falla('Ese elemento ya no existe', 404);
    if ($a === 'car_elem_quitar') $L[$i]['quitado'] = true;
    else {
      if (isset($b['nombre'])) $L[$i]['nombre'] = mb_substr(trim((string)$b['nombre']) ?: 'Sin nombre', 0, 60);
      if (isset($b[$campo])) $L[$i][$campo] = $op($b[$campo]);
      if (!empty($b['primero'])) { $x = array_splice($L, $i, 1); array_unshift($L, $x[0]); }
    }
    $k[$cl] = $L; return $k;
  }));
}
/** Lo que viaja en cada "estado" (liviano). */
function car_estado(): array {
  car_tablas();
  $p = array_map(fn($r) => filas_json($r, ['spec', 'refs', 'analisis']), db()->query("SELECT id, marca_id, pilar, pilares, pieza, nombre, nota, estado, spec, refs, analisis, version, error, creado, actualizado FROM plantillas WHERE " . sql_marcas() . " ORDER BY creado DESC LIMIT 300")->fetchAll());
  $c = db()->query("SELECT id, marca_id, pilar, pieza, plantilla_id, tema, link, formato, serie, estilo, laminas, estado, paso, version, error, creado, actualizado FROM piezas WHERE " . sql_marcas() . " ORDER BY creado DESC LIMIT 60")->fetchAll();
  foreach ($c as &$x) { $x = filas_json($x, ['estilo', 'laminas']); $x['total'] = count($x['laminas'] ?: []); $x['portada'] = $x['laminas'][0] ?? null; unset($x['laminas']); }
  return ['plantillas' => $p, 'carruseles' => $c];
}
/** Siguiente trabajo de carruseles para el obrero, o null. */
function car_siguiente(array $modelos): ?array {
  car_tablas();
  $tomar = function (string $t, string $id, string $de, string $a): bool {
    $u = db()->prepare("UPDATE $t SET estado = ?, actualizado = ? WHERE id = ? AND estado = ?"); $u->execute([$a, ahora(), $id, $de]);
    return (bool)$u->rowCount();
  };
  $p = db()->query("SELECT id FROM plantillas WHERE estado = 'pendiente' ORDER BY actualizado LIMIT 1")->fetch();
  if ($p && $tomar('plantillas', $p['id'], 'pendiente', 'analizando')) {
    $p = plantilla($p['id']); ajuste_set('obrero_trabajo', ['tipo' => 'plantilla', 'id' => $p['id']]);
    return ['tipo' => 'plantilla', 'plantilla' => $p, 'marca' => marca_para(marca($p['marca_id']), $p['pilar'], 'carrusel'), 'modelos' => $modelos];
  }
  foreach ([['cola_textos', 'escribiendo', 'carrusel'], ['cola_ajuste', 'ajustando', 'carrusel_ajuste'], ['cola_final', 'exportando', 'carrusel_final']] as [$de, $a, $tipo]) {
    $c = db()->query("SELECT id FROM piezas WHERE estado = '$de'" . (empty($_GET['sueltas']) ? " AND pieza = 'carrusel' AND laminas NOT LIKE '%m_horario%'" : '') . ' ORDER BY actualizado LIMIT 1')->fetch(); // un obrero anterior a la v3.13 no sabe hacer imágenes, historias ni horarios
    if (!$c || !$tomar('piezas', $c['id'], $de, $a)) continue;
    $c = pieza($c['id']); ajuste_set('obrero_trabajo', ['tipo' => $tipo, 'id' => $c['id']]);
    $pl = db()->prepare("SELECT nombre, spec FROM plantillas WHERE id = ?"); $pl->execute([$c['plantilla_id']]); $pl = $pl->fetch() ?: [];
    $sp = json_decode($pl['spec'] ?? '{}', true) ?: []; $mm = marca($c['marca_id']); $pk = pilar_kit($mm['kit'], $c['pilar']); $fm = $c['pieza'] ?: 'carrusel';
    return ['tipo' => $tipo, 'pieza' => $c, 'enfoque' => ['nombre' => $pl['nombre'] ?? '', 'texto' => trim(($sp['enfoque'] ?? '') . ($pk ? "\n\n" . pilar_texto($pk, $fm) : '')), 'partes' => !empty($sp['partes']), 'internas' => (int)($sp['internas'] ?? 0)], 'marca' => marca_para($mm, $c['pilar'], $fm), 'modelos' => $modelos];
  }
  return null;
}
/** Fotos de un banner a las que hay que quitarles el fondo. Van antes que lo demás: alguien está esperando en pantalla. */
function recorte_siguiente(): ?array {
  car_tablas();
  $r = db()->query("SELECT id FROM recortes WHERE estado = 'pendiente' ORDER BY creado, id LIMIT 1")->fetch(); if (!$r) return null;
  $u = db()->prepare("UPDATE recortes SET estado = 'trabajando', actualizado = ? WHERE id = ? AND estado = 'pendiente'"); $u->execute([ahora(), $r['id']]); if (!$u->rowCount()) return null;
  ajuste_set('obrero_trabajo', ['tipo' => 'recorte', 'id' => $r['id']]);
  return ['tipo' => 'recorte', 'id' => $r['id'], 'mas' => (int)db()->query("SELECT COUNT(*) c FROM recortes WHERE estado = 'pendiente'")->fetch()['c']];
}
function recorte(string $id): array { $st = db()->prepare("SELECT * FROM recortes WHERE id = ?"); $st->execute([$id]); $r = $st->fetch(); if (!$r) falla('Esa foto ya no está', 404); return $r; }
function car_reiniciar(): void {
  car_tablas();
  db()->exec("UPDATE recortes SET estado = 'pendiente' WHERE estado = 'trabajando'");
  db()->exec("UPDATE plantillas SET estado = 'pendiente' WHERE estado = 'analizando'");
  foreach (['escribiendo' => 'cola_textos', 'ajustando' => 'cola_ajuste', 'exportando' => 'cola_final'] as $de => $a) db()->exec("UPDATE piezas SET estado = '$a' WHERE estado = '$de'");
}

/** Atiende las acciones de carruseles. Si la acción no es de aquí, vuelve sin hacer nada. */
function car_api(string $a): void {
  if (!preg_match('/^(car|plant|obrero_car|obrero_plant)_/', $a)) return;
  car_tablas();
  $obrero = str_starts_with($a, 'obrero_');
  if ($obrero) es_obrero(); else yo();
  $b = $_POST ?: ($_SERVER['REQUEST_METHOD'] === 'POST' ? body() : []);
  $id = (string)($b['id'] ?? $_GET['id'] ?? '');
  $editable = function (string $id): array { $c = pieza($id); if (!in_array($c['estado'], CAR_EDITABLE, true)) falla('La fábrica está trabajando en este carrusel. Espera a que termine.', 409); return $c; };
  $editableP = function (string $id): array { $p = plantilla($id); if (in_array($p['estado'], ['pendiente', 'analizando'], true)) falla('La fábrica está trabajando en esta plantilla. Espera a que termine.', 409); return $p; };

  switch ($a) {
    // ---------------- logos y elementos de la marca ----------------
    case 'car_elem_subir': case 'car_elem_editar': case 'car_elem_quitar': elem_accion($a, $b);
    case 'car_elem': case 'obrero_car_elem': {
      $m = marca((string)($_GET['m'] ?? '')); $n = (string)($_GET['n'] ?? '');
      if (!preg_match('/^e[0-9a-f]+\.(png|jpg|webp)$/', $n)) falla('Archivo no válido'); servir(dir_marca($m['id']) . "/$n");
    }
    /* La letra de SoyMotero es de pago: no va en el repositorio. La sube el obrero y solo la ve quien entra al panel. */
    case 'car_letra': { $f = ARCHIVOS . '/letras/gotham-bold.otf'; if (!is_file($f)) falla('Todavía no está la letra', 404); header('Content-Type: font/otf'); header('Cache-Control: private, max-age=604800'); readfile($f); exit; }
    case 'obrero_car_letra': {
      $d = ARCHIVOS . '/letras'; $f = "$d/gotham-bold.otf"; $t = $_FILES['letra']['tmp_name'] ?? '';
      if ($t && $_FILES['letra']['error'] === UPLOAD_ERR_OK) { if (file_get_contents($t, false, null, 0, 4) !== 'OTTO' || filesize($t) > 2 * 1024 * 1024) falla('Esa letra no es válida'); if (!is_dir($d)) mkdir($d, 0775, true); move_uploaded_file($t, $f); }
      out(['ok' => true, 'hay' => is_file($f)]);
    }
    // ---------------- banner web: fotos sin fondo ----------------
    case 'car_recorte': {
      $m = marca((string)($b['marca_id'] ?? ''));
      $v = db()->prepare("SELECT id FROM recortes WHERE creado < ?"); $v->execute([date('Y-m-d H:i:s', time() - 86400)]); // son de paso: al día siguiente se borran
      foreach ($v->fetchAll() as $x) { borrar_dir(dir_car($x['id'])); db()->prepare("DELETE FROM recortes WHERE id = ?")->execute([$x['id']]); }
      if ((int)db()->query("SELECT COUNT(*) c FROM recortes WHERE estado = 'pendiente'")->fetch()['c'] >= 24) falla('Hay muchas fotos en cola. Intenta en unos minutos.', 429);
      $id = uid('r'); $f = car_imagenes('foto', dir_car($id), 1); if (!$f) { borrar_dir(dir_car($id)); falla('Sube una imagen JPG, PNG o WEBP'); }
      rename(dir_car($id) . "/{$f[0]['archivo']}", dir_car($id) . '/original.jpg');
      db()->prepare("INSERT INTO recortes (id, marca_id, estado, creado, actualizado) VALUES (?, ?, 'pendiente', ?, ?)")->execute([$id, $m['id'], ahora(), ahora()]); out(['ok' => true, 'id' => $id]);
    }
    case 'car_recorte_ver': out(['estado' => recorte($id)['estado']]);
    case 'car_recorte_foto': recorte($id); servir(dir_car($id) . '/corte.png');
    case 'obrero_car_recorte': recorte($id); servir(dir_car($id) . '/original.jpg');
    case 'obrero_car_recorte_listo': {
      recorte($id); $t = $_FILES['foto']['tmp_name'] ?? ''; $ok = $t && $_FILES['foto']['error'] === UPLOAD_ERR_OK && (@getimagesize($t)[2] ?? 0) === IMAGETYPE_PNG && move_uploaded_file($t, dir_car($id) . '/corte.png');
      db()->prepare("UPDATE recortes SET estado = ?, actualizado = ? WHERE id = ?")->execute([$ok ? 'listo' : 'error', ahora(), $id]); ajuste_set('obrero_trabajo', null); out(['ok' => true]);
    }
    // ---------------- plantillas ----------------
    case 'plant_crear': {
      $m = marca((string)($b['marca_id'] ?? '')); $nombre = mb_substr(trim((string)($b['nombre'] ?? '')), 0, 120);
      if (!$nombre) falla('Ponle un nombre al tipo de carrusel');
      $pil = pilar_valido($m, $b['pilar'] ?? ''); tipos_cupo($m['id'], $pil);
      $id = uid('t'); $d = dir_car($id); $po = car_refs('portada', 'portada', $d); $in = car_refs('internas', 'interna', $d); $ci = car_refs('cierre', 'cierre', $d);
      if (!$po || !$in) { borrar_dir($d); falla(!$po ? 'Falta la captura de la portada (JPG, PNG o WEBP)' : 'Falta al menos una captura de las internas (JPG, PNG o WEBP)'); }
      db()->prepare("INSERT INTO plantillas (id, marca_id, pilar, nombre, nota, estado, spec, refs, creado, actualizado) VALUES (?,?,?,?,?, 'pendiente', ?, ?, ?, ?)")
        ->execute([$id, $m['id'], $pil, $nombre, mb_substr(trim((string)($b['nota'] ?? '')), 0, 2000), je(spec_limpia(['partes' => true, 'internas' => $b['cuantas'] ?? 0])), je([...$po, ...$in, ...$ci]), ahora(), ahora()]);
      out(['ok' => true, 'id' => $id]);
    }
    case 'plant_refs': { // cambia la captura de una parte (o agrega diseños de internas) sin tocar las demás
      $p = $editableP($id); $parte = (string)($b['parte'] ?? ''); if (!isset(PARTES_MAX[$parte])) falla('Parte desconocida');
      if (empty($p['spec']['laminas'])) falla('Este tipo todavía no tiene diseño. Créalo de nuevo con su portada y sus internas.');
      $agrega = $parte === 'interna' && !empty($b['agregar']) && !empty($p['spec']['partes']);
      $hay = count(array_filter($p['spec']['laminas'], fn($l) => ($l['parte'] ?? '') === 'interna'));
      if ($agrega && $hay >= PARTES_MAX['interna']) falla('Ya tiene ' . PARTES_MAX['interna'] . ' diseños de internas. Quita uno primero.');
      $n = car_refs('capturas', $parte, dir_car($id), $agrega); if (!$n) falla('Sube una captura JPG, PNG o WEBP');
      if ($agrega) $n = array_slice($n, 0, PARTES_MAX['interna'] - $hay);
      $quedan = [];
      foreach ($p['refs'] ?: [] as $r) if (($r['parte'] ?? '') !== $parte || $agrega) $quedan[] = $r; else @unlink(dir_car($id) . '/' . basename((string)$r['archivo']));
      car_actualizar('plantillas', $id, ['refs' => [...$quedan, ...$n], 'estado' => 'pendiente', 'feedback' => null, 'error' => null]); out(['ok' => true]);
    }
    case 'plant_guardar': {
      $p = $editableP($id); $spec = spec_limpia($b['spec'] ?? null);
      if (!$spec['laminas']) falla('La plantilla necesita al menos una lámina');
      car_actualizar('plantillas', $id, ['spec' => $spec, 'nombre' => mb_substr(trim((string)($b['nombre'] ?? '')) ?: $p['nombre'], 0, 120), 'version' => (int)$p['version'] + (empty($b['nueva_version']) ? 0 : 1), 'estado' => $p['estado'] === 'error' ? 'borrador' : $p['estado'], 'error' => null]);
      out(['ok' => true]);
    }
    case 'plant_aprobar': { $p = $editableP($id); if (empty($p['spec']['laminas'])) falla('Todavía no hay plantilla para aprobar'); car_actualizar('plantillas', $id, ['estado' => 'aprobada', 'error' => null]); out(['ok' => true]); }
    case 'plant_pedir': {
      $editableP($id); $t = mb_substr(trim((string)($b['feedback'] ?? '')), 0, 2000); if (!$t) falla('Escribe qué hay que cambiar');
      car_actualizar('plantillas', $id, ['estado' => 'pendiente', 'feedback' => $t, 'error' => null]); out(['ok' => true]);
    }
    case 'plant_reintentar': { $editableP($id); car_actualizar('plantillas', $id, ['estado' => 'pendiente', 'error' => null]); out(['ok' => true]); }
    case 'plant_duplicar': {
      $p = $editableP($id); if (empty($p['spec']['laminas'])) falla('Todavía no hay nada para duplicar'); tipos_cupo($p['marca_id'], (string)$p['pilar'], $p['pieza']); $n = uid('t');
      foreach (glob(dir_car($id) . '/*') as $f) if (is_file($f)) copy($f, dir_car($n) . '/' . basename($f));
      db()->prepare("INSERT INTO plantillas (id, marca_id, pieza, pilar, pilares, nombre, nota, estado, spec, refs, creado, actualizado) VALUES (?,?,?,?,?,?,?, 'borrador', ?, ?, ?, ?)")
        ->execute([$n, $p['marca_id'], $p['pieza'], $p['pilar'], $p['pilares'], mb_substr($p['nombre'], 0, 110) . ' (copia)', $p['nota'], je(spec_limpia($p['spec'])), je($p['refs'] ?: []), ahora(), ahora()]);
      out(['ok' => true, 'id' => $n]);
    }
    case 'plant_pilar': { $p = plantilla($id); $pil = pilar_valido(marca($p['marca_id']), $b['pilar'] ?? ''); if ($pil !== (string)$p['pilar']) { tipos_cupo($p['marca_id'], $pil, $p['pieza']); db()->prepare("UPDATE plantillas SET pilar = ? WHERE id = ?")->execute([$pil, $id]); } out(['ok' => true]); }
    case 'plant_pilares': { // historias e imágenes: en qué pilares sale. Vacío = en todos
      $p = plantilla($id); if ($p['pieza'] === 'carrusel') falla('Los carruseles se asignan a un solo pilar'); $m = marca($p['marca_id']);
      $l = array_values(array_unique(array_map(fn($x) => pilar_valido($m, $x), array_filter(is_array($b['pilares'] ?? null) ? $b['pilares'] : [], 'is_string')))); $l = array_filter($l);
      db()->prepare("UPDATE plantillas SET pilar = '', pilares = ? WHERE id = ?")->execute([mb_substr(implode(',', $l), 0, 600) ?: null, $id]); out(['ok' => true]);
    }
    case 'plant_borrar': { $editableP($id); db()->prepare("DELETE FROM plantillas WHERE id = ?")->execute([$id]); borrar_dir(dir_car($id)); out(['ok' => true]); }

    // ---------------- carruseles ----------------
    case 'car_crear': {
      $p = plantilla((string)($b['plantilla_id'] ?? '')); if ($p['estado'] !== 'aprobada') falla('Primero aprueba esa plantilla');
      pilar_hace(marca($p['marca_id']), pilar_valido(marca($p['marca_id']), $b['pilar'] ?? '') ?: (string)$p['pilar'], $p['pieza']);
      $tema = mb_substr(trim((string)($b['tema'] ?? '')), 0, 1000);
      $link = trim((string)($b['link'] ?? ''));
      if ($link !== '') {
        if (!preg_match('~^https?://~i', $link)) $link = "https://$link";
        if (strlen($link) > 2000 || !filter_var(preg_replace('/[^\x21-\x7e]/', '_', $link), FILTER_VALIDATE_URL) || !str_contains((string)parse_url($link, PHP_URL_HOST), '.')) falla('Ese link no está completo. Cópialo desde la barra del navegador.');
      }
      $usa = array_column($p['spec']['laminas'], 'tipo');
      if ($link === '' && in_array('h_nota', $usa, true)) falla('Esta historia lleva a una nota: pega el link');
      if ($link === '' && !$tema && !in_array('m_horario', $usa, true)) falla('Escribe el tema');
      $id = uid('c'); $fotos = car_imagenes('fotos', dir_car($id));
      $lam = array_map(fn($l) => array_diff_key($l, ['foto' => 1, 'foto2' => 1, 'foto3' => 1, 'credito' => 1, 'credito2' => 1, 'credito3' => 1] + (preg_match('/^[mh]_/', (string)($l['tipo'] ?? '')) ? ['enc' => 1, 'enc2' => 1, 'enc3' => 1] : [])), laminas_limpias($p['spec']['laminas']));
      db()->prepare("INSERT INTO piezas (id, marca_id, pieza, pilar, plantilla_id, tema, link, notas, serie, formato, estilo, laminas, fotos, estado, paso, creado, actualizado) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?, 'cola_textos', 'En cola', ?, ?)")
        ->execute([$id, $p['marca_id'], $p['pieza'], pilar_valido(marca($p['marca_id']), $b['pilar'] ?? '') ?: (pilar_kit(marca($p['marca_id'])['kit'], $p['pilar'])['id'] ?? ''), $p['id'], $tema, $link ?: null, mb_substr(trim((string)($b['notas'] ?? '')), 0, 12000), $p['spec']['serie'] ?? '', $p['spec']['formato'], je($p['spec']['estilo'] ?: (object)[]), je($lam), je($fotos), ahora(), ahora()]);
      out(['ok' => true, 'id' => $id]);
    }
    case 'car_get': out(['carrusel' => pieza($id)]);
    case 'car_guardar': {
      $c = $editable($id); $l = laminas_limpias($b['laminas'] ?? null); if (!$l) falla('El carrusel necesita al menos una lámina');
      car_actualizar('piezas', $id, ['laminas' => $l, 'serie' => mb_substr((string)($b['serie'] ?? ''), 0, 60), 'copy_texto' => mb_substr((string)($b['copy_texto'] ?? ''), 0, 5000), 'mensaje' => mb_substr((string)($b['mensaje'] ?? $c['mensaje']), 0, 3000), 'estado' => 'revision', 'paso' => 'Esperando tu revisión', 'error' => null]);
      out(['ok' => true]);
    }
    case 'car_foto': {
      $c = $editable($id); $f = car_imagenes('foto', dir_car($id), 1); if (!$f) falla('Sube una imagen JPG, PNG o WEBP');
      car_actualizar('piezas', $id, ['fotos' => array_merge($c['fotos'] ?: [], $f)]); out(['ok' => true, 'archivo' => $f[0]['archivo']]);
    }
    case 'car_buscar': { $q = mb_substr(trim((string)($b['q'] ?? '')), 0, 120); if (!$q) falla('Escribe qué foto buscar'); out(['fotos' => fotos_buscar($q)]); }
    case 'car_usar_foto': {
      $c = $editable($id); $ref = (string)($b['ref'] ?? '');
      $u = ''; $arch = str_starts_with($ref, 'wm:') ? substr($ref, 3) : '';
      if (preg_match('/^ov:([0-9a-f-]{36})$/', $ref, $x)) {
        try { $u = json_decode(wiki_get("https://api.openverse.org/v1/images/{$x[1]}/"), true)['url'] ?? ''; } catch (Throwable $e) { falla('El banco de fotos está ocupado. Intenta en unos segundos.', 503); }
        if ($n = archivo_wiki($u)) $arch = "File:$n";
      }
      if ($arch) { // Wikimedia frena las descargas directas: el enlace bueno lo da su API
        try { $j = json_decode(wiki_get('https://commons.wikimedia.org/w/api.php?' . http_build_query(['action' => 'query', 'format' => 'json', 'titles' => $arch, 'prop' => 'imageinfo', 'iiprop' => 'url', 'iiurlwidth' => 1920])), true); } catch (Throwable $e) { falla('Wikimedia está ocupado. Intenta en unos segundos.', 503); }
        $i = array_values($j['query']['pages'] ?? [])[0]['imageinfo'][0] ?? null; $u = $i['thumburl'] ?? $i['url'] ?? '';
      }
      if (!preg_match('~^https://((upload|commons|thumb)\.wikimedia\.org|live\.staticflickr\.com)/~', $u)) falla('No pude bajar esa foto');
      try { $d = wiki_get($u, 25 * 1024 * 1024); } catch (Throwable $e) { falla('Esa foto no se dejó bajar. Escoge otra o intenta en unos segundos.', 502); } $m = @getimagesizefromstring($d);
      if (!$m || !in_array($m[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG], true)) falla('No pude bajar esa foto');
      $n = uid('f') . ($m[2] === IMAGETYPE_PNG ? '.png' : '.jpg');
      file_put_contents(dir_car($id) . "/$n", $d); car_actualizar('piezas', $id, ['fotos' => array_merge($c['fotos'] ?: [], [['archivo' => $n, 'original' => $ref]])]);
      out(['ok' => true, 'archivo' => $n]);
    }
    case 'car_pedir': {
      $editable($id); $t = mb_substr(trim((string)($b['feedback'] ?? '')), 0, 2000); if (!$t) falla('Escribe qué hay que cambiar');
      car_actualizar('piezas', $id, ['estado' => 'cola_ajuste', 'feedback' => $t, 'paso' => 'En cola (ajuste)', 'error' => null]); out(['ok' => true]);
    }
    case 'car_fotos_libres': { // cambia las fotos que vinieron del link por otras con licencia libre
      $c = $editable($id); $del = array_column(array_filter($c['fotos'] ?: [], fn($f) => !empty($f['link'])), 'archivo'); $l = $c['laminas']; $n = 0;
      foreach ($l as &$x) foreach ([['foto', 'credito', 'enc'], ['foto2', 'credito2', 'enc2'], ['foto3', 'credito3', 'enc3']] as [$f, $cr, $en]) if (in_array($x[$f] ?? '', $del, true)) { unset($x[$f], $x[$cr], $x[$en]); $n++; }
      unset($x); if (!$n) falla('Ninguna lámina usa fotos del link');
      car_actualizar('piezas', $id, ['laminas' => $l, 'estado' => 'cola_ajuste', 'feedback' => '__fotos_libres__', 'paso' => 'En cola (fotos)', 'error' => null]); out(['ok' => true]);
    }
    case 'car_final': { $editable($id); car_actualizar('piezas', $id, ['estado' => 'cola_final', 'paso' => 'En cola para la versión final', 'error' => null]); out(['ok' => true]); }
    case 'car_reintentar': {
      $c = $editable($id); $a2 = ['textos' => 'cola_textos', 'ajuste' => 'cola_ajuste', 'final' => 'cola_final'][$c['paso']] ?? 'cola_textos';
      car_actualizar('piezas', $id, ['estado' => $a2, 'paso' => 'En cola', 'error' => null]); out(['ok' => true]);
    }
    case 'car_publicado': { $c = pieza($id); if (!in_array($c['estado'], ['listo', 'publicado'], true)) falla('Primero genera la versión final'); car_actualizar('piezas', $id, ['estado' => empty($b['valor']) ? 'listo' : 'publicado']); out(['ok' => true]); }
    case 'car_borrar': { $c = pieza($id); if (in_array($c['estado'], ['escribiendo', 'ajustando', 'exportando'], true)) falla('Espera a que la fábrica termine', 409); db()->prepare("DELETE FROM piezas WHERE id = ?")->execute([$id]); borrar_dir(dir_car($id)); out(['ok' => true]); }
    case 'car_archivo':
    case 'obrero_car_archivo': {
      $n = basename((string)($_GET['n'] ?? ''));
      if (!$obrero && !empty($_GET['bajar'])) header('Content-Disposition: attachment; filename="' . preg_replace('/[^\w.-]/', '_', $n) . '"');
      servir(dir_car($id) . "/$n");
    }

    // ---------------- obrero ----------------
    case 'obrero_car_paso': { $c = pieza($id); car_actualizar('piezas', $id, ['paso' => mb_substr((string)$b['paso'], 0, 150)]); out(['ok' => true]); }
    case 'obrero_car_foto': { $f = car_imagenes('foto', dir_car($id), 1); if (!$f) falla('Imagen inválida'); out(['ok' => true, 'archivo' => $f[0]['archivo']]); }
    case 'obrero_car_textos': {
      $c = pieza($id); $l = laminas_limpias($b['laminas'] ?? null); if (!$l) falla('Llegó sin láminas');
      car_actualizar('piezas', $id, ['laminas' => $l, 'copy_texto' => (string)($b['copy_texto'] ?? $c['copy_texto']), 'mensaje' => mb_substr((string)($b['mensaje'] ?? $c['mensaje']), 0, 3000), 'fuentes' => $b['fuentes'] ?? $c['fuentes'], 'feedback' => null, 'error' => null,
        'uso' => sumar_uso($c['uso'], $b['uso'] ?? null, 'textos'), 'estado' => 'revision', 'paso' => 'Esperando tu revisión']);
      $mas = [];
      if ($c['tema'] === '' && !empty($b['tema'])) $mas['tema'] = mb_substr(trim((string)$b['tema']), 0, 200);
      if (!empty($b['fotos']) && is_array($b['fotos'])) $mas['fotos'] = array_merge($c['fotos'] ?: [], array_map(fn($f) => ['archivo' => basename((string)($f['archivo'] ?? '')), 'original' => mb_substr((string)($f['original'] ?? ''), 0, 160), 'credito' => mb_substr((string)($f['credito'] ?? ''), 0, 300), 'link' => true], array_slice(array_values(array_filter($b['fotos'], 'is_array')), 0, 20)));
      if ($mas) car_actualizar('piezas', $id, $mas);
      ajuste_set('obrero_trabajo', null); out(['ok' => true]);
    }
    case 'obrero_car_final': {
      $n = max(1, min(20, (int)($b['n'] ?? 1)));
      if (empty($_FILES['png']) || $_FILES['png']['error'] !== UPLOAD_ERR_OK || !@getimagesize($_FILES['png']['tmp_name'])) falla('Imagen inválida');
      move_uploaded_file($_FILES['png']['tmp_name'], dir_car($id) . "/final-$n.png"); out(['ok' => true]);
    }
    case 'obrero_car_listo': {
      $c = pieza($id); $n = (int)$b['n'];
      foreach (glob(dir_car($id) . '/final-*.png') as $f) if ((int)substr(basename($f, '.png'), 6) > $n) unlink($f);
      car_actualizar('piezas', $id, ['estado' => 'listo', 'paso' => 'Listo para publicar', 'finales' => $n, 'drive' => mb_substr((string)$b['drive'], 0, 250), 'version' => (int)$c['version'] + 1, 'error' => null]);
      ajuste_set('obrero_trabajo', null); out(['ok' => true]);
    }
    case 'obrero_car_error': { pieza($id); car_actualizar('piezas', $id, ['estado' => 'error', 'paso' => (string)($b['etapa'] ?? 'textos'), 'error' => mb_substr((string)($b['error'] ?? ''), 0, 2000)]); ajuste_set('obrero_trabajo', null); out(['ok' => true]); }
    case 'obrero_plant_lista': {
      $p = plantilla($id);
      if (!empty($b['error'])) car_actualizar('plantillas', $id, ['estado' => 'error', 'error' => mb_substr((string)$b['error'], 0, 2000)]);
      else { $s = spec_limpia($b['spec'] ?? null); if (!$s['laminas']) falla('Llegó sin láminas');
        car_actualizar('plantillas', $id, ['estado' => 'borrador', 'spec' => $s, 'analisis' => $b['analisis'] ?? null, 'refs' => array_map(fn($r) => array_diff_key($r, ['nuevo' => 1, 'agrega' => 1]), $p['refs'] ?: []), 'feedback' => null, 'error' => null, 'version' => (int)$p['version'] + (!empty($p['spec']['laminas']) ? 1 : 0), 'uso' => sumar_uso($p['uso'], $b['uso'] ?? null, 'plantilla')]); }
      ajuste_set('obrero_trabajo', null); out(['ok' => true]);
    }
  }
}
