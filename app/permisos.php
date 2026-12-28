<?php
// la fábrica. — niveles de usuario y marcas asignadas. Todo pedido del panel pasa por permiso_revisar() antes de hacer nada.
declare(strict_types=1);

const NIVELES = ['lector' => 1, 'revisor' => 2, 'editor' => 3, 'admin' => 4];
/** Nivel mínimo de cada acción. Lo que no esté aquí es solo del administrador. */
const PERMISOS = [
  1 => ['yo', 'estado', 'pass', 'video_get', 'archivo', 'car_get', 'car_elem', 'car_letra', 'car_archivo'],
  2 => ['video_aprobar', 'video_corregir', 'video_publicado', 'car_pedir', 'car_final', 'car_publicado'],
  3 => ['video_crear', 'video_medios', 'video_trozo', 'video_armar', 'video_guion', 'video_rerender', 'video_reintentar', 'video_borrar', 'ideas_pedir', 'idea_usar', 'radar_ahora', 'adaptar',
        'repo_agregar', 'repo_guardar', 'repo_borrar', 'ocultar', 'guion_pedir', 'guion_a_fabrica', 'solicitud_borrar',
        'car_crear', 'car_guardar', 'car_foto', 'car_buscar', 'car_usar_foto', 'car_fotos_libres', 'car_reintentar', 'car_borrar', 'car_recorte', 'car_recorte_ver', 'car_recorte_foto'],
];
function nivel(array $u): int { return NIVELES[$u['rol'] ?? ''] ?? 0; }
/** Marcas que puede ver, o null si las ve todas (administrador). */
function marcas_de(array $u): ?array { return nivel($u) === 4 ? null : array_values(array_filter((array)($u['marcas'] ?? []), 'is_string')); }
function puede_marca(array $u, string $m): bool { $x = marcas_de($u); return $x === null || in_array($m, $x, true); }
/** Condición SQL para listar solo lo de sus marcas. */
function sql_marcas(string $campo = 'marca_id'): string {
  $x = marcas_de(yo()); if ($x === null) return '1=1';
  return $x ? "$campo IN (" . implode(',', array_map(fn($m) => db()->quote($m), $x)) . ')' : '1=0';
}
/** Marca dueña de cualquier cosa del panel, o null si no existe. */
function marca_duena(string $id): ?string {
  foreach (['videos', 'solicitudes', 'referencias', 'repositorio', 'plantillas', 'piezas', 'recortes'] as $t) {
    $st = db()->prepare("SELECT marca_id FROM $t WHERE id = ?"); $st->execute([$id]);
    if ($f = $st->fetch()) return (string)$f['marca_id'];
  }
  return null;
}
function permiso_revisar(string $a): void {
  if ($a === '' || in_array($a, ['login', 'logout'], true) || (str_starts_with($a, 'obrero_') && $a !== 'obrero_codigo')) return; // el obrero entra con su código
  $u = yo(); $n = nivel($u); if ($n === 4) return;
  $min = 4; foreach (PERMISOS as $k => $L) if (in_array($a, $L, true)) $min = $k;
  if ($n < $min) falla($min === 4 ? 'Eso solo lo puede hacer un administrador' : 'Tu usuario no tiene permiso para eso', 403);
  repo_tabla(); car_tablas();
  foreach ([$_GET, $_POST, $_SERVER['REQUEST_METHOD'] === 'POST' ? body() : []] as $d) {
    foreach (['marca_id', 'marca', 'm'] as $k) if (isset($d[$k]) && (!is_string($d[$k]) || !puede_marca($u, $d[$k]))) falla('No tienes acceso a esa marca', 403);
    foreach (['id', 'v', 'r', 'plantilla_id'] as $k) {
      if (!isset($d[$k]) || $d[$k] === '') continue;
      // "v" y "r" solo son piezas en archivo; en las demás direcciones refrescan la caché
      if (($k === 'v' && $a !== 'archivo') || ($k === 'r' && ($a !== 'archivo' || ($_GET['f'] ?? '') !== 'refcuadro'))) continue;
      $m = is_string($d[$k]) ? marca_duena($d[$k]) : null;
      if ($m === null || !puede_marca($u, $m)) falla('No existe o no es de tus marcas', 404);
    }
  }
}
function usuarios_lista(): array {
  return array_map(fn($x) => filas_json($x, ['marcas']), db()->query("SELECT id, nombre, usuario, rol, marcas, creado FROM usuarios ORDER BY creado, nombre")->fetchAll());
}
/** Crear, editar y quitar usuarios. Nadie se quita ni se baja a sí mismo: siempre queda un administrador. */
function usuarios_api(string $a): void {
  if (!in_array($a, ['usuario_guardar', 'usuario_borrar'], true)) return;
  $yo = yo(); if (nivel($yo) !== 4) falla('Solo administradores', 403);
  $b = body(); $id = (string)($b['id'] ?? '');
  $st = db()->prepare("SELECT id FROM usuarios WHERE id = ?"); $st->execute([$id]);
  if ($id !== '' && !$st->fetch()) falla('Ese usuario no existe', 404);
  if ($a === 'usuario_borrar') {
    if ($id === '') falla('Falta el usuario');
    if ($id === $yo['id']) falla('No te puedes quitar a ti mismo');
    db()->prepare("DELETE FROM usuarios WHERE id = ?")->execute([$id]); out(['ok' => true]);
  }
  $nombre = mb_substr(trim((string)($b['nombre'] ?? '')), 0, 120); $usuario = trim((string)($b['usuario'] ?? '')); $pass = (string)($b['pass'] ?? ''); $rol = (string)($b['rol'] ?? '');
  if ($nombre === '') falla('Escribe el nombre');
  if (!preg_match('/^[\w.@+-]{3,60}$/u', $usuario) || mb_strlen($usuario) > 60) falla('El usuario va sin espacios y con 3 caracteres o más');
  if (!isset(NIVELES[$rol])) falla('Escoge un nivel');
  if ($id === $yo['id'] && $rol !== 'admin') falla('No te puedes bajar de nivel a ti mismo');
  if (($id === '' || $pass !== '') && strlen($pass) < 8) falla('La contraseña lleva 8 caracteres o más');
  $hay = array_column(db()->query("SELECT id FROM marcas WHERE activo = 1")->fetchAll(), 'id');
  $marcas = $rol === 'admin' ? [] : array_values(array_intersect($hay, (array)($b['marcas'] ?? [])));
  if ($rol !== 'admin' && !$marcas) falla('Asígnale al menos una marca');
  $st = db()->prepare("SELECT COUNT(*) c FROM usuarios WHERE LOWER(usuario) = LOWER(?) AND id <> ?"); $st->execute([$usuario, $id]);
  if ((int)$st->fetch()['c']) falla('Ese usuario ya existe');
  if ($id === '') {
    db()->prepare("INSERT INTO usuarios (id, nombre, usuario, pass_hash, rol, marcas, creado) VALUES (?,?,?,?,?,?,?)")
      ->execute([$id = uid('u'), $nombre, $usuario, password_hash($pass, PASSWORD_DEFAULT), $rol, je($marcas), ahora()]);
  } else {
    db()->prepare("UPDATE usuarios SET nombre = ?, usuario = ?, rol = ?, marcas = ? WHERE id = ?")->execute([$nombre, $usuario, $rol, je($marcas), $id]);
    if ($pass !== '') {
      $h = password_hash($pass, PASSWORD_DEFAULT); db()->prepare("UPDATE usuarios SET pass_hash = ? WHERE id = ?")->execute([$h, $id]);
      if ($id === $yo['id']) $_SESSION['clave'] = sha1($h);
    }
  }
  out(['ok' => true, 'id' => $id]);
}
