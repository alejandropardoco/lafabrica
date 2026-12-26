<?php
// la fábrica. — conexión, configuración, tablas y utilidades.
declare(strict_types=1);
date_default_timezone_set('America/Bogota');

const APP_VERSION = '3.11.1';
define('RAIZ', dirname(__DIR__));
define('ARCHIVOS', RAIZ . '/archivos');

/** Rutas donde puede vivir el archivo de configuración (la primera que exista gana). */
function rutas_config(): array {
  return array_values(array_filter([
    getenv('FABRICA_CONFIG') ?: '',
    dirname(RAIZ, 2) . '/lafabrica-config.php', // fuera de public_html (lo normal en Hostinger)
    dirname(RAIZ, 1) . '/lafabrica-config.php',
    RAIZ . '/app/config.local.php',             // respaldo, protegido por .htaccess
  ]));
}

function app_config(bool $obligatorio = true): ?array {
  static $c = null;
  if ($c !== null) return $c;
  foreach (rutas_config() as $p) { if (is_file($p)) { $c = require $p; return $c; } }
  if (!$obligatorio) return null;
  http_response_code(500);
  header('Content-Type: application/json; charset=utf-8');
  exit(json_encode(['error' => 'La fábrica aún no está instalada. Abre /install.php']));
}

function db(): PDO {
  static $pdo = null;
  if ($pdo) return $pdo;
  $c = app_config();
  if (($c['db_driver'] ?? 'mysql') === 'sqlite') {
    $pdo = new PDO('sqlite:' . $c['db_path']);
  } else {
    $pdo = new PDO("mysql:host={$c['db_host']};dbname={$c['db_name']};charset=utf8mb4", $c['db_user'], $c['db_pass']);
  }
  $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
  $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
  return $pdo;
}
function is_sqlite(): bool { return db()->getAttribute(PDO::ATTR_DRIVER_NAME) === 'sqlite'; }
function ahora(): string { return date('Y-m-d H:i:s'); }
function uid(string $p = ''): string { return $p . bin2hex(random_bytes(6)); }

function schema(): void {
  $m = is_sqlite() ? '' : ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
  $sql = [
    "CREATE TABLE IF NOT EXISTS usuarios (id VARCHAR(40) PRIMARY KEY, nombre VARCHAR(120) NOT NULL, usuario VARCHAR(60) NOT NULL UNIQUE, pass_hash VARCHAR(255) NOT NULL, rol VARCHAR(12) NOT NULL DEFAULT 'admin', marcas TEXT, creado VARCHAR(20))$m",
    "CREATE TABLE IF NOT EXISTS ajustes (k VARCHAR(60) PRIMARY KEY, v MEDIUMTEXT NOT NULL)$m",
    "CREATE TABLE IF NOT EXISTS marcas (id VARCHAR(40) PRIMARY KEY, nombre VARCHAR(120) NOT NULL, color VARCHAR(10) NOT NULL DEFAULT '#CD2A18', kit MEDIUMTEXT NOT NULL, orden INT NOT NULL DEFAULT 0, activo TINYINT NOT NULL DEFAULT 1, creado VARCHAR(20))$m",
    "CREATE TABLE IF NOT EXISTS videos (
      id VARCHAR(40) PRIMARY KEY, marca_id VARCHAR(40) NOT NULL, pilar VARCHAR(60), tema TEXT NOT NULL, referencia TEXT, notas TEXT,
      revisar TINYINT NOT NULL DEFAULT 1, estado VARCHAR(20) NOT NULL, guion MEDIUMTEXT, fuentes MEDIUMTEXT, publicar MEDIUMTEXT,
      feedback TEXT, observaciones TEXT, paso VARCHAR(80), progreso INT NOT NULL DEFAULT 0, log MEDIUMTEXT, tiempos MEDIUMTEXT, uso MEDIUMTEXT,
      version INT NOT NULL DEFAULT 0, drive VARCHAR(255), duracion FLOAT, medios MEDIUMTEXT, error TEXT,
      creado VARCHAR(20), actualizado VARCHAR(20), tomado_en VARCHAR(20), publicado_el VARCHAR(20))$m",
    "CREATE TABLE IF NOT EXISTS referencias (id VARCHAR(40) PRIMARY KEY, marca_id VARCHAR(40) NOT NULL, pilar VARCHAR(60), tipo VARCHAR(10) NOT NULL, url TEXT, archivo VARCHAR(120), nota TEXT, estado VARCHAR(20) NOT NULL, analisis MEDIUMTEXT, uso MEDIUMTEXT, error TEXT, creado VARCHAR(20), actualizado VARCHAR(20))$m",
    "CREATE TABLE IF NOT EXISTS solicitudes (id VARCHAR(40) PRIMARY KEY, marca_id VARCHAR(40) NOT NULL, pilar VARCHAR(60), tipo VARCHAR(20) NOT NULL, entrada TEXT, estado VARCHAR(20) NOT NULL, resultado MEDIUMTEXT, uso MEDIUMTEXT, creado VARCHAR(20), actualizado VARCHAR(20))$m",
  ];
  foreach ($sql as $s) db()->exec($s);
}

function ajuste(string $k, $def = null) {
  $st = db()->prepare("SELECT v FROM ajustes WHERE k = ?"); $st->execute([$k]);
  $r = $st->fetch();
  return $r ? json_decode($r['v'], true) : $def;
}
function ajuste_set(string $k, $v): void {
  $j = json_encode($v, JSON_UNESCAPED_UNICODE);
  if (is_sqlite()) db()->prepare("INSERT OR REPLACE INTO ajustes (k, v) VALUES (?, ?)")->execute([$k, $j]);
  else db()->prepare("INSERT INTO ajustes (k, v) VALUES (?, ?) ON DUPLICATE KEY UPDATE v = VALUES(v)")->execute([$k, $j]);
}

/** Decodifica las columnas JSON de una fila de videos/solicitudes/marcas. */
function filas_json(array $fila, array $cols): array {
  foreach ($cols as $c) if (array_key_exists($c, $fila)) $fila[$c] = $fila[$c] === null || $fila[$c] === '' ? null : json_decode($fila[$c], true);
  return $fila;
}
function je($v): ?string { return $v === null ? null : json_encode($v, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE); }
