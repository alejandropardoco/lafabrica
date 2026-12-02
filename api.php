<?php
// la fábrica. — API del panel y del obrero (el PC que investiga, escribe y renderiza).
declare(strict_types=1);
require __DIR__ . '/app/db.php';

session_set_cookie_params(['lifetime' => 60 * 60 * 24 * 30, 'httponly' => true, 'samesite' => 'Lax', 'secure' => !empty($_SERVER['HTTPS'])]);
session_name('lafabrica');
session_start();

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
  if (empty($_SESSION['uid'])) falla('Sesión cerrada', 401);
  $st = db()->prepare("SELECT id, nombre, usuario, rol FROM usuarios WHERE id = ?"); $st->execute([$_SESSION['uid']]);
  $u = $st->fetch();
  if (!$u) { session_destroy(); falla('Sesión cerrada', 401); }
  return $u;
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
    if (!in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'heic', 'mp4', 'mov', 'm4v', 'mp3', 'wav'], true)) continue;
    $limpio = substr(preg_replace('/[^a-zA-Z0-9._-]+/', '_', $nombre), -80);
    $limpio = count($guardados) . '_' . $limpio;
    move_uploaded_file($tmp, "$destino/$limpio");
    $guardados[] = ['archivo' => $limpio, 'original' => $nombre, 'tipo' => in_array($ext, ['mp4', 'mov', 'm4v'], true) ? 'video' : (in_array($ext, ['mp3', 'wav'], true) ? 'audio' : 'imagen')];
  }
  return $guardados;
}

const LIGERO = "id, marca_id, pilar, tema, estado, paso, progreso, version, duracion, drive, error, creado, actualizado, publicado_el, publicar, uso, revisar";

$a = $_GET['a'] ?? '';
try {
  switch ($a) {
    // ---------------- sesión ----------------
    case 'login': {
      $b = body();
      $st = db()->prepare("SELECT * FROM usuarios WHERE usuario = ?"); $st->execute([trim((string)($b['usuario'] ?? ''))]);
      $u = $st->fetch();
      if (!$u || !password_verify((string)($b['pass'] ?? ''), $u['pass_hash'])) { sleep(1); falla('Usuario o contraseña incorrectos', 401); }
      session_regenerate_id(true);
      $_SESSION['uid'] = $u['id'];
      out(['ok' => true]);
    }
    case 'logout': session_destroy(); out(['ok' => true]);
    case 'yo': out(['yo' => yo(), 'version' => APP_VERSION]);

    // ---------------- panel ----------------
    case 'estado': {
      $u = yo();
      $marcas = array_map(fn($m) => filas_json($m, ['kit']), db()->query("SELECT * FROM marcas WHERE activo = 1 ORDER BY orden, nombre")->fetchAll());
      $videos = array_map(fn($v) => filas_json($v, ['publicar', 'uso']), db()->query("SELECT " . LIGERO . " FROM videos ORDER BY creado DESC LIMIT 400")->fetchAll());
      foreach ($videos as &$v) { $v['miniatura'] = is_file(dir_video($v['id']) . '/miniatura.jpg'); }
      unset($v);
      $sol = array_map(fn($s) => filas_json($s, ['resultado', 'uso']), db()->query("SELECT * FROM solicitudes ORDER BY creado DESC LIMIT 40")->fetchAll());
      $visto = ajuste('obrero_visto');
      out([
        'yo' => $u, 'version' => APP_VERSION, 'marcas' => $marcas, 'videos' => $videos, 'solicitudes' => $sol,
        'obrero' => ['visto' => $visto, 'conectado' => $visto && (time() - strtotime($visto)) < 90, 'trabajo' => ajuste('obrero_trabajo')],
        'ajustes' => ['modelos' => ajuste('modelos'), 'revision_final' => ajuste('revision_final', true)],
      ]);
    }
    case 'video_get': { yo(); out(['video' => video((string)($_GET['id'] ?? ''))]); }
    case 'video_crear': {
      yo();
      $b = $_POST ?: body();
      $tema = trim((string)($b['tema'] ?? ''));
      if (!$tema) falla('Escribe el tema del video');
      marca((string)($b['marca_id'] ?? ''));
      $id = uid('v');
      $medios = guardar_subidas('medios', dir_video($id) . '/medios');
      db()->prepare("INSERT INTO videos (id, marca_id, pilar, tema, referencia, notas, revisar, estado, paso, progreso, version, medios, log, creado, actualizado)
                     VALUES (?,?,?,?,?,?,?, 'cola_guion', 'En cola', 0, 0, ?, '[]', ?, ?)")
        ->execute([$id, $b['marca_id'], $b['pilar'] ?? '', $tema, trim((string)($b['referencia'] ?? '')), trim((string)($b['notas'] ?? '')),
                   (int)(($b['revisar'] ?? '1') !== '0' && ($b['revisar'] ?? true) !== false), je($medios), ahora(), ahora()]);
      out(['ok' => true, 'id' => $id]);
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
      if (!empty($b['guion'])) $c['guion'] = $b['guion'];
      if (!empty($b['publicar'])) $c['publicar'] = $b['publicar'];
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
      yo(); $b = body(); marca((string)($b['marca_id'] ?? ''));
      db()->prepare("INSERT INTO solicitudes (id, marca_id, pilar, tipo, entrada, estado, creado, actualizado) VALUES (?,?,?, 'ideas', ?, 'pendiente', ?, ?)")
        ->execute([uid('s'), $b['marca_id'], $b['pilar'] ?? '', trim((string)($b['pista'] ?? '')), ahora(), ahora()]);
      out(['ok' => true]);
    }
    case 'idea_usar': {
      yo(); $b = body();
      $st = db()->prepare("SELECT * FROM solicitudes WHERE id = ?"); $st->execute([(string)$b['id']]);
      $s = $st->fetch(); if (!$s) falla('No existe');
      $s = filas_json($s, ['resultado']);
      $idea = $s['resultado']['ideas'][(int)$b['i']] ?? null; if (!$idea) falla('Esa idea no existe');
      $id = uid('v');
      db()->prepare("INSERT INTO videos (id, marca_id, pilar, tema, notas, revisar, estado, paso, progreso, version, log, creado, actualizado) VALUES (?,?,?,?,?,?, 'cola_guion', 'En cola', 0, 0, '[]', ?, ?)")
        ->execute([$id, $s['marca_id'], $idea['pilar'] ?? $s['pilar'], $idea['tema'], ($idea['gancho'] ?? '') . "\n" . ($idea['por_que'] ?? ''), (int)($b['revisar'] ?? 1), ahora(), ahora()]);
      $s['resultado']['ideas'][(int)$b['i']]['usada'] = $id;
      db()->prepare("UPDATE solicitudes SET resultado = ?, actualizado = ? WHERE id = ?")->execute([je($s['resultado']), ahora(), $s['id']]);
      out(['ok' => true, 'id' => $id]);
    }
    case 'solicitud_borrar': { yo(); db()->prepare("DELETE FROM solicitudes WHERE id = ?")->execute([(string)body()['id']]); out(['ok' => true]); }
    case 'marca_guardar': {
      $u = yo(); if ($u['rol'] !== 'admin') falla('Solo administradores', 403);
      $b = body();
      $nombre = trim((string)($b['nombre'] ?? '')); if (!$nombre) falla('Ponle nombre a la marca');
      $kit = $b['kit'] ?? []; if (!is_array($kit)) falla('Kit inválido');
      if (!empty($b['id'])) {
        marca((string)$b['id']);
        db()->prepare("UPDATE marcas SET nombre = ?, color = ?, kit = ? WHERE id = ?")->execute([$nombre, $b['color'] ?? '#CD2A18', je($kit), $b['id']]);
        out(['ok' => true, 'id' => $b['id']]);
      }
      $id = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower(iconv('UTF-8', 'ASCII//TRANSLIT', $nombre) ?: $nombre)), '-') ?: uid('m');
      $orden = (int)db()->query("SELECT COUNT(*) c FROM marcas")->fetch()['c'];
      db()->prepare("INSERT INTO marcas (id, nombre, color, kit, orden, activo, creado) VALUES (?,?,?,?,?,1,?)")->execute([$id, $nombre, $b['color'] ?? '#CD2A18', je($kit), $orden, ahora()]);
      out(['ok' => true, 'id' => $id]);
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
      db()->prepare("UPDATE usuarios SET pass_hash = ? WHERE id = ?")->execute([password_hash((string)$b['nueva'], PASSWORD_DEFAULT), $u['id']]);
      out(['ok' => true]);
    }
    case 'archivo': {
      yo();
      $v = preg_replace('/[^a-z0-9]/i', '', (string)($_GET['v'] ?? ''));
      $f = (string)($_GET['f'] ?? '');
      $permitidos = ['miniatura' => 'miniatura.jpg', 'preview' => 'preview.mp4', 'voz' => 'voz.mp3'];
      if (isset($permitidos[$f])) servir(ARCHIVOS . "/$v/" . $permitidos[$f]);
      if ($f === 'medio') servir(ARCHIVOS . "/$v/medios/" . basename((string)($_GET['n'] ?? '')));
      falla('Archivo no válido');
    }

    // ---------------- obrero ----------------
    case 'obrero_inicio': {
      es_obrero();
      db()->exec("UPDATE videos SET estado = 'cola_guion', paso = 'En cola' WHERE estado = 'escribiendo'");
      db()->exec("UPDATE videos SET estado = 'cola_render', paso = 'En cola para render' WHERE estado = 'renderizando'");
      db()->exec("UPDATE solicitudes SET estado = 'pendiente' WHERE estado = 'trabajando'");
      ajuste_set('obrero_trabajo', null);
      out(['ok' => true, 'version' => APP_VERSION]);
    }
    case 'obrero_siguiente': {
      es_obrero();
      $modelos = ajuste('modelos', ['ideas' => 'haiku', 'guion' => 'sonnet', 'revision' => 'haiku']);
      $s = db()->query("SELECT * FROM solicitudes WHERE estado = 'pendiente' ORDER BY creado LIMIT 1")->fetch();
      if ($s) {
        $u = db()->prepare("UPDATE solicitudes SET estado = 'trabajando', actualizado = ? WHERE id = ? AND estado = 'pendiente'"); $u->execute([ahora(), $s['id']]);
        if ($u->rowCount()) {
          ajuste_set('obrero_trabajo', ['tipo' => 'ideas', 'id' => $s['id']]);
          $h = db()->prepare("SELECT tema FROM videos WHERE marca_id = ? ORDER BY creado DESC LIMIT 80"); $h->execute([$s['marca_id']]);
          out(['tipo' => 'ideas', 'solicitud' => $s, 'marca' => marca($s['marca_id']), 'modelos' => $modelos, 'hechos' => array_column($h->fetchAll(), 'tema')]);
        }
      }
      foreach ([['cola_guion', 'escribiendo', 'guion'], ['cola_render', 'renderizando', 'render']] as [$de, $a3, $tipo]) {
        $v = db()->query("SELECT id FROM videos WHERE estado = '$de' ORDER BY actualizado LIMIT 1")->fetch();
        if (!$v) continue;
        $u = db()->prepare("UPDATE videos SET estado = ?, tomado_en = ?, actualizado = ? WHERE id = ? AND estado = ?"); $u->execute([$a3, ahora(), ahora(), $v['id'], $de]);
        if (!$u->rowCount()) continue;
        $full = video($v['id']);
        ajuste_set('obrero_trabajo', ['tipo' => $tipo, 'id' => $v['id']]);
        out(['tipo' => $tipo, 'video' => $full, 'marca' => marca($full['marca_id']), 'modelos' => $modelos, 'revision_final' => ajuste('revision_final', true)]);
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
    case 'obrero_ideas': {
      es_obrero(); $b = body();
      db()->prepare("UPDATE solicitudes SET estado = 'lista', resultado = ?, uso = ?, actualizado = ? WHERE id = ?")
        ->execute([je(['ideas' => $b['ideas'] ?? []]), je($b['uso'] ?? null), ahora(), (string)$b['id']]);
      ajuste_set('obrero_trabajo', null);
      out(['ok' => true]);
    }
    case 'obrero_subir': {
      es_obrero();
      $v = video((string)($_POST['id'] ?? ''));
      $tipo = (string)($_POST['tipo'] ?? '');
      $destinos = ['miniatura' => 'miniatura.jpg', 'preview' => 'preview.mp4', 'voz' => 'voz.mp3'];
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
        db()->prepare("UPDATE solicitudes SET estado = 'error', resultado = ?, actualizado = ? WHERE id = ?")->execute([je(['error' => $b['error'] ?? '']), ahora(), (string)$b['id']]);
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
    case 'obrero_latido': { es_obrero(); out(['ok' => true]); }

    default: falla('Acción desconocida', 404);
  }
} catch (Throwable $e) {
  falla('Error del servidor: ' . $e->getMessage(), 500);
}
