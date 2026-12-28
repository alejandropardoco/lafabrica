<?php
// la fábrica. — API del panel y del obrero (el PC que investiga, escribe y renderiza).
declare(strict_types=1);
header('X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noai, noimageai');
require __DIR__ . '/app/db.php';
require __DIR__ . '/app/carruseles.php';
require __DIR__ . '/app/perfiles.php';
require __DIR__ . '/app/permisos.php';

session_set_cookie_params(['lifetime' => 60 * 60 * 24 * 30, 'httponly' => true, 'samesite' => 'Lax', 'secure' => !empty($_SERVER['HTTPS'])]);
session_name('lafabrica');
session_start();

// Migraciones livianas (se corren una sola vez por versión).
if (app_config(false) && ajuste('schema_v') !== '2.1') {
  schema();
  ajuste_set('schema_v', '2.1');
}

function out($d, int $code = 200): void {
  http_response_code($code);
  header('Content-Type: application/json; charset=utf-8');
  header('Cache-Control: no-store');
  echo json_encode($d, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
  exit;
}
function falla(string $m, int $code = 400): void { out(['error' => $m], $code); }
function body(): array {
  static $b = null;
  if ($b === null) { $b = json_decode(file_get_contents('php://input') ?: '[]', true); if (!is_array($b)) $b = $_POST; }
  return $b;
}
function yo(): array {
  static $yo = null; if ($yo) return $yo;
  if (empty($_SESSION['uid'])) falla('Sesión cerrada', 401);
  $st = db()->prepare("SELECT id, nombre, usuario, rol, marcas, pass_hash FROM usuarios WHERE id = ?"); $st->execute([$_SESSION['uid']]);
  $u = $st->fetch(); $_SESSION['clave'] ??= $u ? sha1($u['pass_hash']) : '';
  if (!$u || $_SESSION['clave'] !== sha1($u['pass_hash'])) { session_destroy(); falla('Sesión cerrada', 401); } // si le cambian la contraseña, sale de todos lados
  unset($u['pass_hash']); $u = filas_json($u, ['marcas']); $u['marcas'] = $u['marcas'] ?: []; $u['nivel'] = nivel($u);
  return $yo = $u;
}
function es_obrero(): void {
  $t = $_SERVER['HTTP_X_OBRERO'] ?? '';
  $ok = (string)ajuste('obrero_token', '');
  if (!$t || !$ok || !hash_equals($ok, $t)) falla('Código del obrero inválido', 403);
  ajuste_set('obrero_visto', ahora());
}
function video(string $id): array {
  $st = db()->prepare("SELECT * FROM videos WHERE id = ?"); $st->execute([$id]);
  $v = $st->fetch();
  if (!$v) falla('Ese video no existe', 404);
  return filas_json($v, ['guion', 'fuentes', 'publicar', 'tiempos', 'uso', 'medios', 'log']);
}
/** Los clips del celular pesan: llegan en pedazos y, si se cae la señal, la subida sigue donde iba. Devuelve cuántos bytes van. */
function recibir_trozo(array $v, array $p, ?array $f): array {
  $nombre = (string)($p['nombre'] ?? ''); $total = (int)($p['total'] ?? 0); $desde = (int)($p['desde'] ?? -1); $clave = (string)($p['clave'] ?? '');
  $ext = strtolower(pathinfo($nombre, PATHINFO_EXTENSION));
  if (!isset(EXT_MEDIOS[$ext])) falla('Ese tipo de archivo no sirve: sube videos, fotos o notas de voz');
  if ($total < 1 || $total > 4 * 1024 ** 3 || !preg_match('/^[a-z0-9]{6,40}$/', $clave)) falla('Archivo inválido (máximo 4 GB cada uno)');
  $d = dir_video($v['id']) . '/medios'; if (!is_dir($d)) mkdir($d, 0775, true);
  $id = substr(hash('sha256', $clave . $nombre . $total), 0, 10);
  foreach ($v['medios'] ?: [] as $m) if (($m['subida'] ?? '') === $id) return ['van' => $total, 'listo' => true]; // ya había llegado completo
  $parte = "$d/$id.subiendo"; clearstatcache(true, $parte); $van = is_file($parte) ? (int)filesize($parte) : 0;
  if (!$f || $desde !== $van) return ['van' => $van, 'listo' => false]; // pregunta en qué va, o llegó un pedazo repetido
  if ($f['error'] !== UPLOAD_ERR_OK || $van + $f['size'] > $total) falla('El pedazo llegó dañado');
  if (($libre = @disk_free_space($d)) !== false && $libre < $total - $van + 200 * 1024 ** 2) falla('El servidor no tiene espacio para ese archivo');
  $o = fopen($parte, 'ab'); $i = fopen($f['tmp_name'], 'rb');
  if (!$o || !$i || !flock($o, LOCK_EX)) falla('No se pudo guardar el pedazo', 500);
  clearstatcache(true, $parte); if ((int)filesize($parte) === $desde) stream_copy_to_stream($i, $o);
  fflush($o); flock($o, LOCK_UN); fclose($o); fclose($i);
  clearstatcache(true, $parte); $van = (int)filesize($parte);
  if ($van < $total) return ['van' => $van, 'listo' => false];
  $limpio = substr($id, 0, 6) . '_' . substr(preg_replace('/[^a-zA-Z0-9._-]+/', '_', $nombre), -80);
  rename($parte, "$d/$limpio");
  $medios = video($v['id'])['medios'] ?: [];
  actualizar_video($v['id'], ['medios' => [...$medios, ['archivo' => $limpio, 'original' => mb_substr($nombre, 0, 120), 'tipo' => EXT_MEDIOS[$ext], 'subida' => $id]]]);
  return ['van' => $total, 'listo' => true];
}
/** "https://… 0:12-0:15 nota" por línea → clips de redes (máx. 8, máx. 30 s cada uno). */
function clips_red(string $txt): array {
  $seg = function ($t) {
    if ($t === null || $t === '') return null;
    if (strpos($t, ':') !== false) { [$m, $s] = explode(':', $t, 2); return (int)$m * 60 + (float)$s; }
    return (float)$t;
  };
  $out = []; $n = 0;
  foreach (preg_split('/\R/', $txt) as $l) {
    $l = trim($l);
    if (!preg_match('~^(https?://\S+)(?:\s+(\d{1,3}:\d{2}(?:\.\d+)?|\d+(?:\.\d+)?)(?:\s*-\s*(\d{1,3}:\d{2}(?:\.\d+)?|\d+(?:\.\d+)?))?)?\s*(.*)$~u', $l, $m)) continue;
    if (++$n > 8) break;
    $ini = $seg($m[2] ?? null); $fin = $seg($m[3] ?? null);
    if ($ini === null || ($fin !== null && $fin <= $ini)) $fin = null;
    if ($fin !== null && $fin - $ini > 30) $fin = $ini + 30; // cada montaje usa lo que necesita: narrado, máx. 4 s
    $out[] = ['archivo' => "red$n", 'tipo' => 'red', 'original' => $m[1], 'url' => $m[1], 'ini' => $ini, 'fin' => $fin,
              'nota' => mb_substr(trim($m[4] ?? ''), 0, 200)];
  }
  return $out;
}
function marca(string $id): array {
  $st = db()->prepare("SELECT * FROM marcas WHERE id = ?"); $st->execute([$id]);
  $m = $st->fetch();
  if (!$m) falla('Esa marca no existe', 404);
  return filas_json($m, ['kit']);
}
function actualizar_video(string $id, array $campos): void {
  $campos['actualizado'] = ahora();
  $set = implode(', ', array_map(fn($k) => "$k = ?", array_keys($campos)));
  $vals = array_map(fn($v) => is_array($v) ? je($v) : $v, array_values($campos));
  db()->prepare("UPDATE videos SET $set WHERE id = ?")->execute([...$vals, $id]);
}
function sumar_uso(?array $prev, ?array $nuevo, string $etapa): array {
  $prev = $prev ?: [];
  if ($nuevo) { $nuevo['etapa'] = $etapa; $nuevo['fecha'] = ahora(); $prev[] = $nuevo; }
  return $prev;
}
function dir_video(string $id): string {
  $d = ARCHIVOS . '/' . preg_replace('/[^a-z0-9]/i', '', $id);
  if (!is_dir($d)) mkdir($d, 0775, true);
  return $d;
}
function dir_marca(string $id): string {
  $d = ARCHIVOS . '/marcas/' . preg_replace('/[^a-z0-9-]/i', '', $id);
  if (!is_dir($d)) mkdir($d, 0775, true);
  return $d;
}
function dir_ref(string $id): string {
  $d = ARCHIVOS . '/refs/' . preg_replace('/[^a-z0-9]/i', '', $id);
  if (!is_dir($d)) mkdir($d, 0775, true);
  return $d;
}
function ref(string $id): array {
  $st = db()->prepare("SELECT * FROM referencias WHERE id = ?"); $st->execute([$id]);
  $r = $st->fetch(); if (!$r) falla('Esa referencia no existe', 404);
  return filas_json($r, ['analisis', 'uso']);
}
/** Guías de estilo listas de una marca (las del pilar pedido primero, luego las generales). Incluye las de los pilares que este reemplazó. */
function estilo_de(string $marca, string $pilar): array {
  $ids = $pilar === '' ? ['~'] : [$pilar, ...array_map('strval', array_keys(marca($marca)['kit']['alias'] ?? [], $pilar, true))];
  $in = implode(',', array_fill(0, count($ids), '?'));
  $st = db()->prepare("SELECT pilar, nota, url, analisis FROM referencias WHERE marca_id = ? AND estado = 'lista' AND (pilar = '' OR pilar IS NULL OR pilar IN ($in)) ORDER BY CASE WHEN pilar IN ($in) THEN 0 ELSE 1 END, creado DESC LIMIT 4");
  $st->execute([$marca, ...$ids, ...$ids]);
  return array_map(fn($r) => filas_json($r, ['analisis']), $st->fetchAll());
}
function borrar_dir(string $d): void {
  if (!is_dir($d)) return;
  foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($d, FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::CHILD_FIRST) as $f)
    $f->isDir() ? rmdir($f->getPathname()) : unlink($f->getPathname());
  rmdir($d);
}
function servir(string $ruta): void {
  if (!is_file($ruta)) falla('No existe', 404);
  $tipos = ['mp4' => 'video/mp4', 'mp3' => 'audio/mpeg', 'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp', 'mov' => 'video/quicktime'];
  $ext = strtolower(pathinfo($ruta, PATHINFO_EXTENSION));
  $tam = filesize($ruta); $ini = 0; $fin = $tam - 1;
  header('Content-Type: ' . ($tipos[$ext] ?? 'application/octet-stream'));
  header('Accept-Ranges: bytes');
  header('Cache-Control: private, max-age=3600');
  if (preg_match('/bytes=(\d*)-(\d*)/', $_SERVER['HTTP_RANGE'] ?? '', $m)) {
    if ($m[1] !== '') $ini = (int)$m[1];
    if ($m[2] !== '') $fin = min((int)$m[2], $tam - 1);
    http_response_code(206);
    header("Content-Range: bytes $ini-$fin/$tam");
  }
  header('Content-Length: ' . ($fin - $ini + 1));
  $f = fopen($ruta, 'rb'); fseek($f, $ini);
  $rest = $fin - $ini + 1;
  while ($rest > 0 && !feof($f)) { $c = fread($f, min(1 << 20, $rest)); echo $c; $rest -= strlen($c); flush(); }
  fclose($f);
  exit;
}
function guardar_subidas(string $campo, string $destino): array {
  $guardados = [];
  if (empty($_FILES[$campo])) return $guardados;
  $f = $_FILES[$campo];
  $n = is_array($f['name']) ? count($f['name']) : 1;
  if (!is_dir($destino)) mkdir($destino, 0775, true);
  for ($i = 0; $i < $n; $i++) {
    $nombre = is_array($f['name']) ? $f['name'][$i] : $f['name'];
    $tmp = is_array($f['tmp_name']) ? $f['tmp_name'][$i] : $f['tmp_name'];
    $err = is_array($f['error']) ? $f['error'][$i] : $f['error'];
    if ($err !== UPLOAD_ERR_OK) continue;
    $ext = strtolower(pathinfo($nombre, PATHINFO_EXTENSION));
    if (!isset(EXT_MEDIOS[$ext])) continue;
    $limpio = substr(preg_replace('/[^a-zA-Z0-9._-]+/', '_', $nombre), -80);
    $limpio = count($guardados) . '_' . $limpio;
    move_uploaded_file($tmp, "$destino/$limpio");
    $guardados[] = ['archivo' => $limpio, 'original' => $nombre, 'tipo' => EXT_MEDIOS[$ext]];
  }
  return $guardados;
}

const EXT_MEDIOS = ['jpg' => 'imagen', 'jpeg' => 'imagen', 'png' => 'imagen', 'webp' => 'imagen', 'heic' => 'imagen', 'mp4' => 'video', 'mov' => 'video', 'm4v' => 'video',
  'mp3' => 'audio', 'wav' => 'audio', 'm4a' => 'audio', 'aac' => 'audio', 'ogg' => 'audio', 'opus' => 'audio'];
const LIGERO = "id, marca_id, pilar, montaje, tema, estado, paso, progreso, version, duracion, drive, error, creado, actualizado, publicado_el, publicar, uso, revisar";

/** Última vez que a un radar le tocaba salir (diario o semanal) hasta este momento. */
function radar_turno(array $c): int {
  [$h, $min] = array_map('intval', explode(':', $c['hora'] ?? '07:00') + [1 => 0]);
  $t = new DateTime();
  $t->setTime($h, $min);
  if ($t > new DateTime()) $t->modify('-1 day');
  if (($c['frecuencia'] ?? 'semanal') === 'semanal')
    while ((int)$t->format('N') !== (int)($c['dia'] ?? 1)) $t->modify('-1 day');
  return $t->getTimestamp();
}
function radar_pedir(string $marca): void {
  $st = db()->prepare("SELECT id, estado FROM solicitudes WHERE marca_id = ? AND tipo = 'radar' ORDER BY actualizado DESC");
  $st->execute([$marca]);
  $filas = $st->fetchAll();
  if (!$filas) {
    db()->prepare("INSERT INTO solicitudes (id, marca_id, pilar, tipo, entrada, estado, creado, actualizado) VALUES (?,?,'', 'radar', '', 'pendiente', ?, ?)")
      ->execute([uid('s'), $marca, ahora(), ahora()]);
    return;
  }
  foreach (array_slice($filas, 1) as $f) db()->prepare("DELETE FROM solicitudes WHERE id = ?")->execute([$f['id']]);
  if (!in_array($filas[0]['estado'], ['pendiente', 'trabajando'], true))
    db()->prepare("UPDATE solicitudes SET estado = 'pendiente', creado = ?, actualizado = ? WHERE id = ?")->execute([ahora(), ahora(), $filas[0]['id']]);
}
/** Guarda en una solicitud sin perder lo que ya tenía (lo nuevo manda). */
function solicitud_mezclar(string $id, array $nuevo): string {
  $st = db()->prepare("SELECT resultado FROM solicitudes WHERE id = ?"); $st->execute([$id]);
  $antes = json_decode((string)($st->fetch()['resultado'] ?? ''), true) ?: [];
  unset($antes['error']);
  return je(array_merge($antes, $nuevo));
}
/** Crea las búsquedas programadas que ya vencieron. Lo dispara el obrero cada vez que pide trabajo. */
function radar_programar(): void {
  $todos = ajuste('radar', []) ?: [];
  $cambio = false;
  foreach ($todos as $marca => $c) {
    if (empty($c['activo']) || strtotime($c['ultimo'] ?? '2000-01-01') >= radar_turno($c)) continue;
    radar_pedir((string)$marca);
    $todos[$marca]['ultimo'] = ahora();
    $cambio = true;
  }
  if ($cambio) ajuste_set('radar', $todos);
}

/** Videos que el usuario guarda a mano. La tabla se crea sola (install.php solo corre una vez). */
function repo_tabla(): void {
  $m = is_sqlite() ? '' : ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
  db()->exec("CREATE TABLE IF NOT EXISTS repositorio (id VARCHAR(40) PRIMARY KEY, marca_id VARCHAR(40) NOT NULL, url VARCHAR(500) NOT NULL, titulo TEXT, canal VARCHAR(160), miniatura TEXT, nota TEXT, creado VARCHAR(20))$m");
}
/** Solo redes conocidas; YouTube queda en forma canónica. Devuelve null si el link no sirve. */
function repo_link(string $u): ?string {
  $u = trim($u);
  if (strlen($u) > 480 || !preg_match('~^https?://(?:www\.|m\.)?(youtube\.com|youtu\.be|instagram\.com|tiktok\.com|vm\.tiktok\.com|vt\.tiktok\.com|facebook\.com|fb\.watch)/\S+$~i', $u)) return null;
  if (preg_match('~(?:youtube\.com/shorts/)([\w-]{6,20})~i', $u, $x)) return "https://www.youtube.com/shorts/{$x[1]}";
  if (preg_match('~(?:youtu\.be/|youtube\.com/watch\?(?:\S*&)?v=)([\w-]{6,20})~i', $u, $x)) return "https://www.youtube.com/watch?v={$x[1]}";
  return preg_replace('~^http://~i', 'https://', $u);
}
/** Título y miniatura por oEmbed (YouTube y TikTok lo dan sin clave). Si falla, queda el link. */
function repo_datos(string $url): array {
  $base = str_contains($url, 'youtube.com/') ? 'https://www.youtube.com/oembed?format=json&url=' : (str_contains($url, 'tiktok.com/') ? 'https://www.tiktok.com/oembed?url=' : '');
  if (!$base) return [];
  $ctx = stream_context_create(['http' => ['timeout' => 6, 'header' => "User-Agent: lafabrica\r\n"]]);
  $j = json_decode((string)@file_get_contents($base . rawurlencode($url), false, $ctx), true);
  return is_array($j) ? $j : [];
}

$a = $_GET['a'] ?? '';
try {
  if (app_config(false)) { perfiles_migrar(); perfiles_co_7(); perfiles_co_ficha(); perfiles_co_logos(); perfiles_co_formatos(); perfiles_montajes(); perfiles_co_cartas(); perfiles_co_sin_poster(); perfiles_sm(); perfiles_sm_competicion(); perfiles_sm_formatos(); perfiles_co_grabado(); perfiles_sm_reels(); perfiles_sm_sueltos(); perfiles_sm_orden(); perfiles_sm_v320(); perfiles_sm_v321(); }
  permiso_revisar($a);
  usuarios_api($a);
  car_api($a);
  switch ($a) {
    // ---------------- sesión ----------------
    case 'login': {
      $b = body();
      $st = db()->prepare("SELECT * FROM usuarios WHERE usuario = ?"); $st->execute([trim((string)($b['usuario'] ?? ''))]);
      $u = $st->fetch();
      if (!$u || !password_verify((string)($b['pass'] ?? ''), $u['pass_hash'])) { sleep(1); falla('Usuario o contraseña incorrectos', 401); }
      session_regenerate_id(true);
      $_SESSION['uid'] = $u['id']; $_SESSION['clave'] = sha1($u['pass_hash']);
      out(['ok' => true]);
    }
    case 'logout': session_destroy(); out(['ok' => true]);
    case 'yo': out(['yo' => yo(), 'version' => APP_VERSION]);

    // ---------------- panel ----------------
    case 'estado': {
      $u = yo();
      $marcas = array_map(fn($m) => filas_json($m, ['kit']), db()->query("SELECT * FROM marcas WHERE activo = 1 AND " . sql_marcas('id') . " ORDER BY orden, nombre")->fetchAll());
      $videos = array_map(fn($v) => filas_json($v, ['publicar', 'uso']), db()->query("SELECT " . LIGERO . " FROM videos WHERE " . sql_marcas() . " ORDER BY creado DESC LIMIT 400")->fetchAll());
      foreach ($videos as &$v) { $v['miniatura'] = is_file(dir_video($v['id']) . '/miniatura.jpg'); }
      unset($v);
      $sol = array_map(fn($s) => filas_json($s, ['resultado', 'uso']), db()->query("SELECT * FROM solicitudes WHERE " . sql_marcas() . " ORDER BY creado DESC LIMIT 80")->fetchAll());
      $conFeed = []; // las señales pesan: solo viaja el feed más reciente de cada marca
      foreach ($sol as &$s) {
        if (empty($s['resultado']['senales'])) continue;
        if (isset($conFeed[$s['marca_id']])) unset($s['resultado']['senales']); else $conFeed[$s['marca_id']] = true;
      }
      unset($s);
      $visto = ajuste('obrero_visto');
      $refs = array_map(fn($r) => filas_json($r, ['analisis']), db()->query("SELECT id, marca_id, pilar, tipo, url, archivo, nota, estado, analisis, error, creado FROM referencias WHERE " . sql_marcas() . " ORDER BY creado DESC LIMIT 200")->fetchAll());
      $mias = fn($x) => array_filter($x ?: [], fn($k) => puede_marca($u, (string)$k), ARRAY_FILTER_USE_KEY) ?: (object)[];
      out(car_estado() + ($u['nivel'] === 4 ? ['usuarios' => usuarios_lista()] : []) + [
        'yo' => $u, 'version' => APP_VERSION, 'marcas' => $marcas, 'videos' => $videos, 'solicitudes' => $sol, 'referencias' => $refs,
        'obrero' => ['visto' => $visto, 'conectado' => $visto && (time() - strtotime($visto)) < 90, 'trabajo' => $u['nivel'] === 4 ? ajuste('obrero_trabajo') : (bool)ajuste('obrero_trabajo')],
        'ocultos' => $mias(ajuste('ocultos', [])), 'radar' => $mias(ajuste('radar', [])), 'repo' => (repo_tabla() ?? db()->query("SELECT * FROM repositorio WHERE " . sql_marcas() . " ORDER BY creado DESC LIMIT 200")->fetchAll()),
        'ajustes' => ['modelos' => ajuste('modelos'), 'revision_final' => ajuste('revision_final', true)],
      ]);
    }
    case 'video_get': { yo(); $v = video((string)($_GET['id'] ?? '')); out(['video' => $v + ['portada' => is_file(dir_video($v['id']) . '/portada.jpg')]]); }
    case 'video_crear': {
      yo();
      $b = $_POST ?: body();
      $tema = trim((string)($b['tema'] ?? '')); $grabado = in_array($b['montaje'] ?? '', CON_CLIPS, true);
      if (!$tema && $grabado) $tema = ($b['montaje'] === 'grabado' ? 'Lo grabé yo, ' : 'Con tus clips, ') . date('d/m/Y');
      if (!$tema) falla('Escribe el tema del video');
      $pil = pilar_valido(marca((string)($b['marca_id'] ?? '')), $b['pilar'] ?? '');
      pilar_hace(marca((string)($b['marca_id'] ?? '')), $pil, 'reel');
      $sube = $grabado || !empty($b['subir']); // los archivos llegan después, por pedazos
      $id = uid('v');
      $medios = array_merge(guardar_subidas('medios', dir_video($id) . '/medios'), clips_red((string)($b['clips'] ?? '')));
      db()->prepare("INSERT INTO videos (id, marca_id, pilar, montaje, tema, referencia, notas, revisar, estado, paso, progreso, version, medios, log, creado, actualizado)
                     VALUES (?,?,?,?,?,?,?,?, ?, ?, 0, 0, ?, '[]', ?, ?)")
        ->execute([$id, $b['marca_id'], $pil, montaje_de(marca((string)$b['marca_id']), $pil, $b['montaje'] ?? null), $tema, trim((string)($b['referencia'] ?? '')), trim((string)($b['notas'] ?? '')),
                   (int)(($b['revisar'] ?? '1') !== '0' && ($b['revisar'] ?? true) !== false), $sube ? 'subiendo' : 'cola_guion', $sube ? 'Subiendo tus clips' : 'En cola', je($medios), ahora(), ahora()]);
      out(['ok' => true, 'id' => $id]);
    }
    case 'video_trozo': { // un pedazo de un clip (sin archivo, contesta en qué va)
      yo(); $v = video((string)($_POST['id'] ?? ''));
      out(['ok' => true] + recibir_trozo($v, $_POST, $_FILES['trozo'] ?? null));
    }
    case 'video_armar': { // terminó de subir: que arranque el obrero
      yo(); $v = video((string)(body()['id'] ?? ''));
      if ($v['estado'] !== 'subiendo') falla('Ese video ya se está armando');
      if (!array_filter($v['medios'] ?: [], fn($m) => in_array($m['tipo'], ['video', 'imagen'], true))) falla('Falta al menos un clip o una foto');
      if (in_array($v['montaje'], CON_CLIPS, true) && !array_filter($v['medios'], fn($m) => in_array($m['tipo'], ['video', 'audio'], true))) falla('Falta tu voz: sube un clip donde hables o una nota de voz');
      actualizar_video($v['id'], ['estado' => 'cola_guion', 'paso' => 'En cola', 'progreso' => 0, 'error' => null]);
      out(['ok' => true]);
    }
    case 'video_medios': { // agregar fotos/clips a un video existente
      yo();
      $v = video((string)($_POST['id'] ?? ''));
      $nuevos = guardar_subidas('medios', dir_video($v['id']) . '/medios');
      actualizar_video($v['id'], ['medios' => array_merge($v['medios'] ?: [], $nuevos)]);
      out(['ok' => true, 'n' => count($nuevos)]);
    }
    case 'video_guion': { // guardar edición manual del guion
      yo(); $b = body(); $v = video((string)$b['id']);
      actualizar_video($v['id'], ['guion' => $b['guion'], 'publicar' => $b['publicar'] ?? $v['publicar']]);
      out(['ok' => true]);
    }
    case 'video_aprobar': {
      yo(); $b = body(); $v = video((string)$b['id']);
      $c = ['estado' => 'cola_render', 'paso' => 'En cola para render', 'progreso' => 0, 'error' => null];
      $edita = yo()['nivel'] >= 3; // el revisor aprueba, pero no cambia el texto
      if ($edita && !empty($b['guion'])) $c['guion'] = $b['guion'];
      if ($edita && !empty($b['publicar'])) $c['publicar'] = $b['publicar'];
      actualizar_video($v['id'], $c);
      out(['ok' => true]);
    }
    case 'video_corregir': {
      yo(); $b = body(); $v = video((string)$b['id']);
      $fb = trim((string)($b['feedback'] ?? ''));
      if (!$fb) falla('Escribe qué hay que cambiar');
      actualizar_video($v['id'], ['estado' => 'cola_guion', 'feedback' => $fb, 'paso' => 'En cola (correcciones)', 'progreso' => 0, 'error' => null]);
      out(['ok' => true]);
    }
    case 'video_rerender': { yo(); $v = video((string)body()['id']); actualizar_video($v['id'], ['estado' => 'cola_render', 'paso' => 'En cola para render', 'progreso' => 0, 'error' => null]); out(['ok' => true]); }
    case 'video_reintentar': {
      yo(); $v = video((string)body()['id']);
      $a2 = $v['guion'] ? 'cola_render' : 'cola_guion';
      if (($v['paso'] ?? '') === 'error_guion') $a2 = 'cola_guion';
      actualizar_video($v['id'], ['estado' => $a2, 'paso' => 'En cola', 'progreso' => 0, 'error' => null]);
      out(['ok' => true]);
    }
    case 'video_publicado': {
      yo(); $b = body(); $v = video((string)$b['id']);
      actualizar_video($v['id'], ['estado' => !empty($b['valor']) ? 'publicado' : 'listo', 'publicado_el' => !empty($b['valor']) ? date('Y-m-d') : null]);
      out(['ok' => true]);
    }
    case 'video_borrar': {
      yo(); $v = video((string)body()['id']);
      db()->prepare("DELETE FROM videos WHERE id = ?")->execute([$v['id']]);
      borrar_dir(dir_video($v['id']));
      out(['ok' => true]);
    }
    case 'ideas_pedir': {
      yo(); $b = body(); $pil = pilar_valido(marca((string)($b['marca_id'] ?? '')), $b['pilar'] ?? '');
      db()->prepare("DELETE FROM solicitudes WHERE marca_id = ? AND tipo = 'ideas' AND estado IN ('lista','error')")->execute([$b['marca_id']]);
      db()->prepare("INSERT INTO solicitudes (id, marca_id, pilar, tipo, entrada, estado, creado, actualizado) VALUES (?,?,?, 'ideas', ?, 'pendiente', ?, ?)")
        ->execute([uid('s'), $b['marca_id'], $pil, trim((string)($b['pista'] ?? '')), ahora(), ahora()]);
      out(['ok' => true]);
    }
    case 'idea_usar': {
      yo(); $b = body();
      $st = db()->prepare("SELECT * FROM solicitudes WHERE id = ?"); $st->execute([(string)$b['id']]);
      $s = $st->fetch(); if (!$s) falla('No existe');
      $s = filas_json($s, ['resultado']);
      $idea = $s['resultado']['ideas'][(int)$b['i']] ?? null; if (!$idea) falla('Esa idea no existe');
      $m = marca($s['marca_id']); pilar_hace($m, (string)pilar_id($m['kit'], $idea['pilar'] ?? $s['pilar']), 'reel');
      $id = uid('v');
      db()->prepare("INSERT INTO videos (id, marca_id, pilar, montaje, tema, notas, revisar, estado, paso, progreso, version, log, creado, actualizado) VALUES (?,?,?,?,?,?,?, 'cola_guion', 'En cola', 0, 0, '[]', ?, ?)")
        ->execute([$id, $s['marca_id'], $pil = pilar_id(marca($s['marca_id'])['kit'], $idea['pilar'] ?? $s['pilar']), montaje_de(marca($s['marca_id']), $pil), $idea['tema'], ($idea['gancho'] ?? '') . "\n" . ($idea['por_que'] ?? '') . (empty($idea['fuente']) ? '' : "\nVisto en: " . $idea['fuente']), (int)($b['revisar'] ?? 1), ahora(), ahora()]);
      $s['resultado']['ideas'][(int)$b['i']]['usada'] = $id;
      db()->prepare("UPDATE solicitudes SET resultado = ?, actualizado = ? WHERE id = ?")->execute([je($s['resultado']), ahora(), $s['id']]);
      out(['ok' => true, 'id' => $id]);
    }
    case 'radar_guardar': {
      $u = yo(); if ($u['rol'] !== 'admin') falla('Solo administradores', 403);
      $b = body(); $m = marca((string)($b['marca_id'] ?? ''));
      $lineas = fn($t) => array_slice(array_values(array_unique(array_filter(array_map('trim', preg_split('/\R/', (string)$t))))), 0, 12);
      $canales = array_values(array_filter($lineas($b['canales'] ?? ''), fn($x) => (bool)preg_match('#^https://(www\.)?youtube\.com/#i', $x)));
      $todos = ajuste('radar', []) ?: [];
      $todos[$m['id']] = [
        'activo' => !empty($b['activo']), 'terminos' => $lineas($b['terminos'] ?? ''), 'terminos_en' => $lineas($b['terminos_en'] ?? ''), 'canales' => $canales, 'min_vistas' => max(1000, min(100000000, (int)($b['min_vistas'] ?? 100000))),
        'frecuencia' => ($b['frecuencia'] ?? '') === 'diario' ? 'diario' : 'semanal',
        'dia' => max(1, min(7, (int)($b['dia'] ?? 1))),
        'hora' => preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', (string)($b['hora'] ?? '')) ? $b['hora'] : '07:00',
        'ultimo' => $todos[$m['id']]['ultimo'] ?? null,
      ];
      ajuste_set('radar', $todos);
      out(['ok' => true]);
    }
    case 'radar_ahora': {
      yo(); $m = marca((string)(body()['marca_id'] ?? ''));
      $todos = ajuste('radar', []) ?: [];
      if (empty($todos[$m['id']]['terminos']) && empty($todos[$m['id']]['canales'])) falla('Primero guarda términos o canales en el radar');
      radar_pedir($m['id']);
      out(['ok' => true]);
    }
    case 'adaptar': {
      yo(); $b = body(); $m = marca((string)($b['marca_id'] ?? ''));
      $url = repo_link((string)($b['url'] ?? ''));
      if (!$url) falla('Ese video no se puede adaptar');
      db()->prepare("INSERT INTO solicitudes (id, marca_id, pilar, tipo, entrada, estado, creado, actualizado) VALUES (?,?,'', 'adaptar', ?, 'pendiente', ?, ?)")
        ->execute([uid('s'), $m['id'], $url, ahora(), ahora()]);
      out(['ok' => true]);
    }
    case 'repo_agregar': {
      yo(); $b = body(); $m = marca((string)($b['marca_id'] ?? ''));
      repo_tabla();
      preg_match_all('~https?://\S+~', (string)($b['links'] ?? ''), $x);
      $nuevos = 0; $repetidos = 0; $malos = 0;
      foreach (array_slice($x[0], 0, 15) as $crudo) {
        $url = repo_link($crudo);
        if (!$url) { $malos++; continue; }
        $st = db()->prepare("SELECT COUNT(*) c FROM repositorio WHERE marca_id = ? AND url = ?"); $st->execute([$m['id'], $url]);
        if ((int)$st->fetch()['c']) { $repetidos++; continue; }
        $d = repo_datos($url);
        db()->prepare("INSERT INTO repositorio (id, marca_id, url, titulo, canal, miniatura, nota, creado) VALUES (?,?,?,?,?,?,?,?)")
          ->execute([uid('g'), $m['id'], $url, mb_substr((string)($d['title'] ?? ''), 0, 400), mb_substr((string)($d['author_name'] ?? ''), 0, 150),
                     (string)($d['thumbnail_url'] ?? ''), mb_substr(trim((string)($b['nota'] ?? '')), 0, 500), ahora()]);
        $nuevos++;
      }
      if (!$nuevos && !$repetidos) falla('Pega links de YouTube, Instagram, TikTok o Facebook');
      out(['ok' => true, 'nuevos' => $nuevos, 'repetidos' => $repetidos, 'malos' => $malos]);
    }
    case 'repo_guardar': { // desde el feed o una sugerencia: queda para desarrollar después, sin gastar IA
      yo(); $b = body(); $m = marca((string)($b['marca_id'] ?? ''));
      repo_tabla();
      $url = trim((string)($b['url'] ?? ''));
      $url = preg_match('~^https?://\S+$~i', $url) && strlen($url) <= 500 ? (repo_link($url) ?? $url) : '';
      $titulo = mb_substr(trim((string)($b['titulo'] ?? '')), 0, 400);
      if ($url === '' && $titulo === '') falla('Nada que guardar');
      $st = db()->prepare($url !== '' ? "SELECT COUNT(*) c FROM repositorio WHERE marca_id = ? AND url = ?" : "SELECT COUNT(*) c FROM repositorio WHERE marca_id = ? AND url = '' AND titulo = ?");
      $st->execute([$m['id'], $url !== '' ? $url : $titulo]);
      if (!(int)$st->fetch()['c'])
        db()->prepare("INSERT INTO repositorio (id, marca_id, url, titulo, canal, miniatura, nota, creado) VALUES (?,?,?,?,?,'',?,?)")
          ->execute([uid('g'), $m['id'], $url, $titulo, mb_substr(trim((string)($b['canal'] ?? '')), 0, 150), mb_substr(trim((string)($b['nota'] ?? '')), 0, 500), ahora()]);
      out(['ok' => true]);
    }
    case 'repo_borrar': { yo(); repo_tabla(); db()->prepare("DELETE FROM repositorio WHERE id = ?")->execute([(string)body()['id']]); out(['ok' => true]); }
    case 'ocultar': {
      yo(); $b = body(); $m = marca((string)($b['marca_id'] ?? ''));
      $todos = ajuste('ocultos', []) ?: [];
      if (!empty($b['restaurar'])) unset($todos[$m['id']]);
      else {
        $clave = mb_substr(trim((string)($b['clave'] ?? '')), 0, 500);
        if ($clave === '') falla('Nada que quitar');
        $todos[$m['id']] = array_slice(array_values(array_unique(array_merge($todos[$m['id']] ?? [], [$clave]))), -600);
      }
      ajuste_set('ocultos', $todos);
      out(['ok' => true]);
    }
    case 'guion_pedir': {
      yo(); $b = body(); $m = marca((string)($b['marca_id'] ?? ''));
      $t = fn($k, $n) => mb_substr(trim((string)($b[$k] ?? '')), 0, $n);
      $p = ['tema' => $t('tema', 800), 'intencion' => $t('intencion', 20), 'duracion' => max(15, min(90, (int)($b['duracion'] ?? 30))),
            'tipo' => $t('tipo', 40), 'cta' => $t('cta', 200), 'escritor' => ($b['escritor'] ?? '') === 'claude' ? 'claude' : 'gemini'];
      if (!empty($b['id'])) { // pedir cambios: se actualiza la misma tarjeta
        $st = db()->prepare("SELECT entrada, resultado FROM solicitudes WHERE id = ? AND tipo = 'grabar'"); $st->execute([(string)$b['id']]);
        $s = $st->fetch(); if (!$s) falla('Ese guion no existe', 404);
        $cambio = $t('cambio', 500); if ($cambio === '') falla('Escribe qué hay que cambiar');
        $p = array_merge(json_decode($s['entrada'], true) ?: [], ['cambio' => $cambio, 'escritor' => 'claude', 'anterior' => (json_decode((string)$s['resultado'], true) ?: [])['guion'] ?? null]);
        unset($p['anterior']['calificacion']);
        db()->prepare("UPDATE solicitudes SET entrada = ?, estado = 'pendiente', actualizado = ? WHERE id = ?")->execute([je($p), ahora(), (string)$b['id']]);
        out(['ok' => true]);
      }
      if ($p['tema'] === '') falla('Escribe de qué va el video');
      db()->prepare("INSERT INTO solicitudes (id, marca_id, pilar, tipo, entrada, estado, creado, actualizado) VALUES (?,?,?, 'grabar', ?, 'pendiente', ?, ?)")
        ->execute([uid('s'), $m['id'], pilar_valido($m, $b['pilar'] ?? ''), je($p), ahora(), ahora()]);
      out(['ok' => true]);
    }
    case 'guion_a_fabrica': {
      yo(); $b = body();
      $st = db()->prepare("SELECT * FROM solicitudes WHERE id = ? AND tipo = 'grabar'"); $st->execute([(string)($b['id'] ?? '')]);
      $s = $st->fetch(); $g = $s ? ((json_decode((string)$s['resultado'], true) ?: [])['guion'] ?? null) : null;
      if (!$g) falla('Ese guion no existe', 404);
      $texto = implode("\n", array_map(fn($x) => ($x['parte'] ?? '') . ': ' . ($x['dice'] ?? '') . (empty($x['texto_pantalla']) ? '' : ' [' . $x['texto_pantalla'] . ']'), $g['partes'] ?? []));
      $id = uid('v');
      db()->prepare("INSERT INTO videos (id, marca_id, pilar, tema, notas, revisar, estado, paso, progreso, version, log, creado, actualizado) VALUES (?,?,?,?,?,1,'cola_guion','En cola',0,0,'[]',?,?)")
        ->execute([$id, $s['marca_id'], pilar_id(marca($s['marca_id'])['kit'], $s['pilar']), (string)($g['titulo'] ?? 'Guion para grabar'), "Sigue este guion:\n" . $texto, ahora(), ahora()]);
      out(['ok' => true, 'id' => $id]);
    }
    case 'solicitud_borrar': { yo(); db()->prepare("DELETE FROM solicitudes WHERE id = ?")->execute([(string)body()['id']]); out(['ok' => true]); }
    case 'marca_guardar': {
      $u = yo(); if ($u['rol'] !== 'admin') falla('Solo administradores', 403);
      $b = body();
      $nombre = trim((string)($b['nombre'] ?? '')); if (!$nombre) falla('Ponle nombre a la marca');
      $kit = $b['kit'] ?? []; if (!is_array($kit)) falla('Kit inválido');
      $kit['pilares'] = array_map('pilar_norm', array_values(array_filter($kit['pilares'] ?? [], fn($p) => is_array($p) && !empty($p['id']) && trim((string)($p['nombre'] ?? '')) !== '')));
      foreach ($kit['pilares'] as &$p) if (isset($p['usa'])) $p['usa'] = array_values(array_intersect(array_keys(FORMATO_T), (array)$p['usa']));
      unset($p);
      if (!empty($b['id'])) {
        $actual = marca((string)$b['id']);
        foreach ($kit['pilares'] as $i => $p) if (!isset($p['usa']) && ($x = pilar_kit($actual['kit'], $p['id'])) && isset($x['usa'])) $kit['pilares'][$i]['usa'] = $x['usa']; // pestaña abierta antes de que existiera
        if (($actual['kit']['v'] ?? 0) >= PERFIL_V && ($kit['v'] ?? 0) < PERFIL_V) falla('Esta pestaña tiene una versión vieja del panel. Recárgala y vuelve a guardar.', 409);
        foreach (['logo', 'logo_v', 'logos', 'graficos', 'alias', 'formas', 'v'] as $k) { if (isset($actual['kit'][$k])) $kit[$k] = $actual['kit'][$k]; else unset($kit[$k]); }
        foreach ([...array_keys(FICHA), 'clips_sin_credito'] as $k) if (!array_key_exists($k, $kit) && isset($actual['kit'][$k])) $kit[$k] = $actual['kit'][$k]; // pestaña abierta antes de que existieran
        db()->prepare("UPDATE marcas SET nombre = ?, color = ?, kit = ? WHERE id = ?")->execute([$nombre, $b['color'] ?? '#CD2A18', je($kit), $b['id']]);
        out(['ok' => true, 'id' => $b['id']]);
      }
      unset($kit['logo'], $kit['logo_v'], $kit['logos'], $kit['graficos'], $kit['alias'], $kit['formas']); $kit['v'] = PERFIL_V; // una marca nueva no hereda los de otra
      $id = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower(iconv('UTF-8', 'ASCII//TRANSLIT', $nombre) ?: $nombre)), '-') ?: uid('m');
      $orden = (int)db()->query("SELECT COUNT(*) c FROM marcas")->fetch()['c'];
      db()->prepare("INSERT INTO marcas (id, nombre, color, kit, orden, activo, creado) VALUES (?,?,?,?,?,1,?)")->execute([$id, $nombre, $b['color'] ?? '#CD2A18', je($kit), $orden, ahora()]);
      out(['ok' => true, 'id' => $id]);
    }
    case 'marca_logo': {
      $u = yo(); if ($u['rol'] !== 'admin') falla('Solo administradores', 403);
      $m = marca((string)($_POST['id'] ?? ''));
      if (empty($_FILES['logo']) || $_FILES['logo']['error'] !== UPLOAD_ERR_OK) falla('Sube una imagen');
      $ext = strtolower(pathinfo($_FILES['logo']['name'], PATHINFO_EXTENSION));
      if (!in_array($ext, ['png', 'jpg', 'jpeg', 'webp'], true)) falla('El logo debe ser PNG (ideal, con fondo transparente), JPG o WEBP');
      $d = dir_marca($m['id']);
      foreach (glob("$d/logo.*") as $viejo) unlink($viejo);
      move_uploaded_file($_FILES['logo']['tmp_name'], "$d/logo.$ext");
      $kit = $m['kit']; $kit['logo'] = "logo.$ext"; $kit['logo_v'] = time();
      db()->prepare("UPDATE marcas SET kit = ? WHERE id = ?")->execute([je($kit), $m['id']]);
      out(['ok' => true]);
    }
    case 'marca_logo_quitar': {
      $u = yo(); if ($u['rol'] !== 'admin') falla('Solo administradores', 403);
      $m = marca((string)body()['id']);
      foreach (glob(dir_marca($m['id']) . '/logo.*') as $viejo) unlink($viejo);
      $kit = $m['kit']; unset($kit['logo'], $kit['logo_v']);
      db()->prepare("UPDATE marcas SET kit = ? WHERE id = ?")->execute([je($kit), $m['id']]);
      out(['ok' => true]);
    }
    case 'ref_agregar': {
      yo();
      $b = $_POST ?: body();
      $m = marca((string)($b['marca_id'] ?? ''));
      $url = trim((string)($b['url'] ?? ''));
      $id = uid('r');
      $archivo = null;
      if (!empty($_FILES['archivo']) && $_FILES['archivo']['error'] === UPLOAD_ERR_OK) {
        $ext = strtolower(pathinfo($_FILES['archivo']['name'], PATHINFO_EXTENSION));
        if (!in_array($ext, ['mp4', 'mov', 'm4v', 'webm'], true)) falla('El video debe ser MP4, MOV o WEBM');
        $archivo = "ref.$ext";
        move_uploaded_file($_FILES['archivo']['tmp_name'], dir_ref($id) . "/$archivo");
      } elseif (!empty($_FILES['archivo']) && in_array($_FILES['archivo']['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)) {
        falla('El video pesa demasiado para subirlo. Pega mejor el link.');
      }
      if (!$archivo && !preg_match('#^https?://#i', $url)) falla('Pega un link (YouTube, TikTok, Instagram…) o sube un video');
      db()->prepare("INSERT INTO referencias (id, marca_id, pilar, tipo, url, archivo, nota, estado, creado, actualizado) VALUES (?,?,?,?,?,?,?, 'pendiente', ?, ?)")
        ->execute([$id, $m['id'], (string)($b['pilar'] ?? ''), $archivo ? 'archivo' : 'link', $archivo ? '' : $url, $archivo, trim((string)($b['nota'] ?? '')), ahora(), ahora()]);
      out(['ok' => true, 'id' => $id]);
    }
    case 'ref_borrar': {
      yo(); $r = ref((string)body()['id']);
      db()->prepare("DELETE FROM referencias WHERE id = ?")->execute([$r['id']]);
      borrar_dir(dir_ref($r['id']));
      out(['ok' => true]);
    }
    case 'ref_reanalizar': {
      yo(); $r = ref((string)body()['id']);
      db()->prepare("UPDATE referencias SET estado = 'pendiente', error = NULL, actualizado = ? WHERE id = ?")->execute([ahora(), $r['id']]);
      out(['ok' => true]);
    }
    case 'marca_archivar': { $u = yo(); if ($u['rol'] !== 'admin') falla('Solo administradores', 403); db()->prepare("UPDATE marcas SET activo = 0 WHERE id = ?")->execute([(string)body()['id']]); out(['ok' => true]); }
    case 'ajustes': {
      $u = yo(); if ($u['rol'] !== 'admin') falla('Solo administradores', 403);
      $b = body();
      if (isset($b['modelos'])) ajuste_set('modelos', $b['modelos']);
      if (isset($b['revision_final'])) ajuste_set('revision_final', (bool)$b['revision_final']);
      out(['ok' => true]);
    }
    case 'obrero_codigo': {
      $u = yo(); if ($u['rol'] !== 'admin') falla('Solo administradores', 403);
      if (!empty(body()['nuevo'])) ajuste_set('obrero_token', bin2hex(random_bytes(16)));
      $url = (!empty($_SERVER['HTTPS']) ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'] . rtrim(dirname($_SERVER['SCRIPT_NAME']), '/\\') . '/';
      out(['url' => $url, 'codigo' => ajuste('obrero_token')]);
    }
    case 'pass': {
      $u = yo(); $b = body();
      if (strlen((string)($b['nueva'] ?? '')) < 8) falla('Mínimo 8 caracteres');
      $st = db()->prepare("SELECT pass_hash FROM usuarios WHERE id = ?"); $st->execute([$u['id']]);
      if (!password_verify((string)($b['actual'] ?? ''), $st->fetch()['pass_hash'])) falla('La contraseña actual no es correcta');
      db()->prepare("UPDATE usuarios SET pass_hash = ? WHERE id = ?")->execute([$h = password_hash((string)$b['nueva'], PASSWORD_DEFAULT), $u['id']]);
      $_SESSION['clave'] = sha1($h);
      out(['ok' => true]);
    }
    case 'archivo': {
      yo();
      $v = preg_replace('/[^a-z0-9]/i', '', (string)($_GET['v'] ?? ''));
      $f = (string)($_GET['f'] ?? '');
      $permitidos = ['miniatura' => 'miniatura.jpg', 'preview' => 'preview.mp4', 'voz' => 'voz.mp3', 'portada' => 'portada.jpg'];
      if (isset($permitidos[$f])) servir(ARCHIVOS . "/$v/" . $permitidos[$f]);
      if ($f === 'medio') servir(ARCHIVOS . "/$v/medios/" . basename((string)($_GET['n'] ?? '')));
      if ($f === 'logo') { $m = marca((string)($_GET['m'] ?? '')); if (!empty($m['kit']['logo'])) servir(dir_marca($m['id']) . '/' . basename($m['kit']['logo'])); }
      if ($f === 'refcuadro') servir(dir_ref((string)($_GET['r'] ?? '')) . '/cuadros.jpg');
      falla('Archivo no válido');
    }

    // ---------------- obrero ----------------
    case 'obrero_inicio': {
      es_obrero();
      db()->exec("UPDATE videos SET estado = 'cola_guion', paso = 'En cola' WHERE estado = 'escribiendo'");
      db()->exec("UPDATE videos SET estado = 'cola_render', paso = 'En cola para render' WHERE estado = 'renderizando'");
      db()->exec("UPDATE solicitudes SET estado = 'pendiente' WHERE estado = 'trabajando'");
      db()->exec("UPDATE referencias SET estado = 'pendiente' WHERE estado = 'analizando'");
      car_reiniciar();
      ajuste_set('obrero_trabajo', null);
      out(['ok' => true, 'version' => APP_VERSION]);
    }
    case 'obrero_siguiente': {
      es_obrero();
      $modelos = ajuste('modelos', ['ideas' => 'haiku', 'guion' => 'sonnet', 'revision' => 'haiku']);
      radar_programar();
      if (!empty($_GET['recortes']) && ($r = recorte_siguiente())) out($r);
      $s = db()->query("SELECT * FROM solicitudes WHERE estado = 'pendiente' ORDER BY creado LIMIT 1")->fetch();
      if ($s) {
        $u = db()->prepare("UPDATE solicitudes SET estado = 'trabajando', actualizado = ? WHERE id = ? AND estado = 'pendiente'"); $u->execute([ahora(), $s['id']]);
        if ($u->rowCount()) {
          ajuste_set('obrero_trabajo', ['tipo' => 'ideas', 'id' => $s['id']]);
          $h = db()->prepare("SELECT tema FROM videos WHERE marca_id = ? ORDER BY creado DESC LIMIT 80"); $h->execute([$s['marca_id']]);
          out(['tipo' => in_array($s['tipo'], ['radar', 'adaptar', 'grabar'], true) ? $s['tipo'] : 'ideas', 'radar' => (ajuste('radar', []) ?: [])[$s['marca_id']] ?? null, 'ocultos' => (ajuste('ocultos', []) ?: [])[$s['marca_id']] ?? [], 'solicitud' => ['pilar' => pilar_id(marca($s['marca_id'])['kit'], $s['pilar'])] + $s, 'marca' => marca_para(marca($s['marca_id']), $s['tipo'] === 'grabar' ? $s['pilar'] : null, 'reel', true), 'modelos' => $modelos, 'hechos' => array_column($h->fetchAll(), 'tema')]);
        }
      }
      $r = db()->query("SELECT * FROM referencias WHERE estado = 'pendiente' ORDER BY creado LIMIT 1")->fetch();
      if ($r) {
        $u = db()->prepare("UPDATE referencias SET estado = 'analizando', actualizado = ? WHERE id = ? AND estado = 'pendiente'"); $u->execute([ahora(), $r['id']]);
        if ($u->rowCount()) {
          ajuste_set('obrero_trabajo', ['tipo' => 'referencia', 'id' => $r['id']]);
          out(['tipo' => 'referencia', 'referencia' => $r, 'marca' => marca_para(marca($r['marca_id'])), 'modelos' => $modelos]);
        }
      }
      // Solo un obrero que sepa hacer carruseles los recibe (el viejo los dejaría colgados).
      if (!empty($_GET['carruseles']) && ($c = car_siguiente($modelos))) out($c);
      foreach ([['cola_guion', 'escribiendo', 'guion'], ['cola_render', 'renderizando', 'render']] as [$de, $a3, $tipo]) {
        // Un obrero viejo no sabe armar los montajes nuevos: no los recibe.
        $v = db()->query("SELECT id FROM videos WHERE estado = '$de'" . (empty($_GET['montajes']) ? " AND (montaje IS NULL OR montaje = '')" : (empty($_GET['grabado']) ? " AND (montaje IS NULL OR montaje <> 'grabado')" : '')) . (empty($_GET['sm']) ? " AND (montaje IS NULL OR montaje NOT LIKE 'sm%')" : '') . " ORDER BY actualizado LIMIT 1")->fetch();
        if (!$v) continue;
        $u = db()->prepare("UPDATE videos SET estado = ?, tomado_en = ?, actualizado = ? WHERE id = ? AND estado = ?"); $u->execute([$a3, ahora(), ahora(), $v['id'], $de]);
        if (!$u->rowCount()) continue;
        $full = video($v['id']); $mm = marca($full['marca_id']); $full['pilar'] = pilar_id($mm['kit'], $full['pilar']);
        ajuste_set('obrero_trabajo', ['tipo' => $tipo, 'id' => $v['id']]);
        out(['tipo' => $tipo, 'video' => $full, 'marca' => marca_para($mm, $full['pilar'], 'reel'), 'modelos' => $modelos, 'revision_final' => ajuste('revision_final', true),
             'estilo' => estilo_de($full['marca_id'], (string)$full['pilar'])]);
      }
      ajuste_set('obrero_trabajo', null);
      out(['tipo' => null]);
    }
    case 'obrero_progreso': {
      es_obrero(); $b = body(); $v = video((string)$b['id']);
      $log = $v['log'] ?: [];
      foreach ((array)($b['lineas'] ?? []) as $l) $log[] = date('H:i:s') . '  ' . $l;
      $c = ['log' => array_slice($log, -250)];
      if (isset($b['paso'])) $c['paso'] = $b['paso'];
      if (isset($b['progreso'])) $c['progreso'] = (int)$b['progreso'];
      if (isset($b['tiempos'])) $c['tiempos'] = array_merge($v['tiempos'] ?: [], $b['tiempos']);
      actualizar_video($v['id'], $c);
      out(['ok' => true, 'estado' => $v['estado']]);
    }
    case 'obrero_guion': {
      es_obrero(); $b = body(); $v = video((string)$b['id']);
      actualizar_video($v['id'], [
        'guion' => $b['guion'], 'fuentes' => $b['fuentes'] ?? [], 'publicar' => $b['publicar'] ?? null, 'feedback' => null,
        'uso' => sumar_uso($v['uso'], $b['uso'] ?? null, 'guion'),
        'estado' => $v['revisar'] ? 'revision' : 'cola_render', 'paso' => $v['revisar'] ? 'Esperando tu revisión' : 'En cola para render', 'progreso' => $v['revisar'] ? 100 : 0,
      ]);
      ajuste_set('obrero_trabajo', null);
      out(['ok' => true]);
    }
    case 'obrero_senales': {
      es_obrero(); $b = body();
      db()->prepare("UPDATE solicitudes SET resultado = ?, actualizado = ? WHERE id = ?")->execute([solicitud_mezclar((string)$b['id'], ['senales' => $b['senales'] ?? []]), ahora(), (string)$b['id']]);
      out(['ok' => true]);
    }
    case 'obrero_ideas': {
      es_obrero(); $b = body();
      $res = solicitud_mezclar((string)$b['id'], ['ideas' => $b['ideas'] ?? [], 'resumen' => $b['resumen'] ?? '', 'errores' => $b['errores'] ?? []] + (isset($b['guion']) ? ['guion' => $b['guion']] : []));
      db()->prepare("UPDATE solicitudes SET estado = 'lista', resultado = ?, uso = ?, actualizado = ? WHERE id = ?")
        ->execute([$res, je($b['uso'] ?? null), ahora(), (string)$b['id']]);
      ajuste_set('obrero_trabajo', null);
      out(['ok' => true]);
    }
    case 'obrero_subir': {
      es_obrero();
      $v = video((string)($_POST['id'] ?? ''));
      $tipo = (string)($_POST['tipo'] ?? '');
      $destinos = ['miniatura' => 'miniatura.jpg', 'preview' => 'preview.mp4', 'voz' => 'voz.mp3', 'portada' => 'portada.jpg'];
      if (!isset($destinos[$tipo]) || empty($_FILES['archivo']) || $_FILES['archivo']['error'] !== UPLOAD_ERR_OK) falla('Subida inválida');
      move_uploaded_file($_FILES['archivo']['tmp_name'], dir_video($v['id']) . '/' . $destinos[$tipo]);
      out(['ok' => true]);
    }
    case 'obrero_listo': {
      es_obrero(); $b = body(); $v = video((string)$b['id']);
      actualizar_video($v['id'], [
        'estado' => 'listo', 'paso' => 'Listo para subir', 'progreso' => 100, 'version' => (int)$v['version'] + 1,
        'drive' => $b['drive'] ?? null, 'duracion' => $b['duracion'] ?? null, 'observaciones' => $b['observaciones'] ?? null,
        'uso' => sumar_uso($v['uso'], $b['uso'] ?? null, 'revision'), 'publicar' => $b['publicar'] ?? $v['publicar'],
      ]);
      ajuste_set('obrero_trabajo', null);
      out(['ok' => true]);
    }
    case 'obrero_error': {
      es_obrero(); $b = body();
      if (($b['tipo'] ?? '') === 'ideas') {
        db()->prepare("UPDATE solicitudes SET estado = 'error', resultado = ?, actualizado = ? WHERE id = ?")->execute([solicitud_mezclar((string)$b['id'], ['error' => $b['error'] ?? '']), ahora(), (string)$b['id']]);
      } else {
        $v = video((string)$b['id']);
        actualizar_video($v['id'], ['estado' => 'error', 'paso' => ($b['etapa'] ?? '') === 'guion' ? 'error_guion' : 'error_render', 'error' => mb_substr((string)($b['error'] ?? ''), 0, 3000)]);
      }
      ajuste_set('obrero_trabajo', null);
      out(['ok' => true]);
    }
    case 'obrero_medio': {
      es_obrero();
      servir(ARCHIVOS . '/' . preg_replace('/[^a-z0-9]/i', '', (string)($_GET['id'] ?? '')) . '/medios/' . basename((string)($_GET['n'] ?? '')));
    }
    case 'obrero_logo': {
      es_obrero(); $m = marca((string)($_GET['m'] ?? ''));
      if (empty($m['kit']['logo'])) falla('Sin logo', 404);
      servir(dir_marca($m['id']) . '/' . basename($m['kit']['logo']));
    }
    case 'obrero_ref_archivo': {
      es_obrero(); $r = ref((string)($_GET['id'] ?? ''));
      servir(dir_ref($r['id']) . '/' . basename((string)$r['archivo']));
    }
    case 'obrero_referencia': {
      es_obrero();
      $b = $_POST ?: body();
      $r = ref((string)($b['id'] ?? ''));
      if (!empty($b['error'])) {
        db()->prepare("UPDATE referencias SET estado = 'error', error = ?, actualizado = ? WHERE id = ?")->execute([mb_substr((string)$b['error'], 0, 2000), ahora(), $r['id']]);
      } else {
        $an = is_string($b['analisis'] ?? null) ? json_decode($b['analisis'], true) : ($b['analisis'] ?? null);
        $uso = is_string($b['uso'] ?? null) ? json_decode($b['uso'], true) : ($b['uso'] ?? null);
        if (!empty($_FILES['cuadros']) && $_FILES['cuadros']['error'] === UPLOAD_ERR_OK) move_uploaded_file($_FILES['cuadros']['tmp_name'], dir_ref($r['id']) . '/cuadros.jpg');
        if ($r['archivo'] && is_file(dir_ref($r['id']) . '/' . $r['archivo'])) unlink(dir_ref($r['id']) . '/' . $r['archivo']);
        db()->prepare("UPDATE referencias SET estado = 'lista', analisis = ?, uso = ?, error = NULL, actualizado = ? WHERE id = ?")->execute([je($an), je($uso), ahora(), $r['id']]);
      }
      ajuste_set('obrero_trabajo', null);
      out(['ok' => true]);
    }
    case 'obrero_perfiles': { es_obrero(); out(['version' => APP_VERSION, 'marcas' => perfiles_resumen()]); }
    case 'obrero_latido': { es_obrero(); out(['ok' => true]); }

    default: falla('Acción desconocida', 404);
  }
} catch (Throwable $e) {
  falla('Error del servidor: ' . $e->getMessage(), 500);
}
