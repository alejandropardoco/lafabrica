<?php
// Instalación de la fábrica: guarda la conexión a MySQL fuera de la carpeta pública,
// crea las tablas, carga las marcas iniciales y el primer administrador. Solo sirve una vez.
declare(strict_types=1);
require __DIR__ . '/app/db.php';
require __DIR__ . '/app/semillas.php';

$msg = ''; $ok = false; $instalada = false;
$cfg = app_config(false);
if ($cfg) {
  try { schema(); $instalada = (int)db()->query("SELECT COUNT(*) c FROM usuarios")->fetch()['c'] > 0; } catch (Throwable $e) { $msg = 'Hay configuración pero no conecta: ' . $e->getMessage(); }
}

if (!$instalada && $_SERVER['REQUEST_METHOD'] === 'POST') {
  $p = fn($k) => trim((string)($_POST[$k] ?? ''));
  try {
    if (!$cfg) {
      $nuevo = ['db_host' => $p('db_host') ?: 'localhost', 'db_name' => $p('db_name'), 'db_user' => $p('db_user'), 'db_pass' => (string)($_POST['db_pass'] ?? '')];
      new PDO("mysql:host={$nuevo['db_host']};dbname={$nuevo['db_name']};charset=utf8mb4", $nuevo['db_user'], $nuevo['db_pass']); // prueba
      $contenido = "<?php\n// Configuración de la fábrica (creada por install.php el " . date('Y-m-d H:i') . "). No subir a GitHub.\nreturn " . var_export($nuevo, true) . ";\n";
      $escrito = false;
      foreach (array_slice(rutas_config(), 0) as $ruta) {
        if (!$ruta) continue;
        if (@file_put_contents($ruta, $contenido) !== false) { @chmod($ruta, 0600); $escrito = true; break; }
      }
      if (!$escrito) throw new RuntimeException('No pude guardar el archivo de configuración en el servidor.');
      header('Location: install.php?paso=2');
      exit;
    }
    $nombre = $p('nombre'); $usuario = $p('usuario'); $pass = (string)($_POST['pass'] ?? '');
    if (!$nombre || !$usuario) throw new RuntimeException('Escribe tu nombre y un usuario.');
    if (strlen($pass) < 8) throw new RuntimeException('La contraseña debe tener al menos 8 caracteres.');
    if ($pass !== ($_POST['pass2'] ?? '')) throw new RuntimeException('Las contraseñas no coinciden.');
    schema();
    $i = 0;
    foreach (marcas_iniciales() as $m) {
      $sql = (is_sqlite() ? 'INSERT OR IGNORE' : 'INSERT IGNORE') . ' INTO marcas (id, nombre, color, kit, orden, activo, creado) VALUES (?,?,?,?,?,1,?)';
      db()->prepare($sql)->execute([$m['id'], $m['nombre'], $m['color'], je($m['kit']), $i++, ahora()]);
    }
    ajuste_set('modelos', ['ideas' => 'haiku', 'guion' => 'sonnet', 'revision' => 'haiku']);
    ajuste_set('revision_final', true);
    ajuste_set('obrero_token', bin2hex(random_bytes(16)));
    db()->prepare("INSERT INTO usuarios (id, nombre, usuario, pass_hash, rol, marcas, creado) VALUES (?,?,?,?, 'admin', '[]', ?)")
      ->execute([uid('u'), $nombre, $usuario, password_hash($pass, PASSWORD_DEFAULT), ahora()]);
    $ok = true;
  } catch (Throwable $e) { $msg = $e->getMessage(); }
}
$conConfig = (bool)app_config(false);
$h = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES);
?><!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Instalar · la fábrica.</title>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;700;800&display=swap" rel="stylesheet">
<style>
body{font-family:'Inter Tight',system-ui,sans-serif;background:#f3f1ec;color:#191919;margin:0;display:grid;place-items:center;min-height:100vh;
 background-image:linear-gradient(rgba(25,25,25,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(25,25,25,.05) 1px,transparent 1px);background-size:28px 28px}
.c{background:#fff;border:1px solid #e4e0d8;border-radius:18px;padding:30px;width:min(420px,92vw);display:flex;flex-direction:column;gap:12px}
.logo{font-weight:800;font-size:30px;letter-spacing:-1.2px}.logo i{color:#CD2A18;font-style:normal}
label{display:flex;flex-direction:column;font-size:12px;font-weight:700;color:#6b665c;gap:4px;text-transform:uppercase;letter-spacing:.6px}
input{font:inherit;font-size:15px;padding:11px;border:1px solid #ddd8cf;border-radius:10px;text-transform:none;letter-spacing:0}
button,a.b{font:inherit;font-weight:800;background:#191919;color:#fff;border:0;border-radius:10px;padding:13px;cursor:pointer;text-align:center;text-decoration:none}
.e{color:#CD2A18;font-weight:700}p{margin:0;color:#6b665c;line-height:1.5}h2{margin:10px 0 0;font-size:16px}
</style></head><body><div class="c">
<div class="logo">la fábrica<i>.</i></div>
<?php if ($ok): ?>
  <p>Instalada. Ya puedes entrar con tu usuario.</p><a class="b" href="./">Entrar</a>
<?php elseif ($instalada): ?>
  <p>La fábrica ya está instalada. Esta página solo sirve la primera vez.</p><a class="b" href="./">Ir al panel</a>
<?php else: ?>
  <?php if ($msg): ?><div class="e"><?= $h($msg) ?></div><?php endif; ?>
  <form method="post" style="display:flex;flex-direction:column;gap:12px">
  <?php if (!$conConfig): ?>
    <h2>1. Base de datos</h2><p>La creas en hPanel › Bases de datos MySQL. Estos datos se guardan en el servidor, fuera de la carpeta pública.</p>
    <label>Servidor<input name="db_host" value="localhost"></label>
    <label>Nombre de la base<input name="db_name" required placeholder="u123456789_fabrica"></label>
    <label>Usuario de la base<input name="db_user" required></label>
    <label>Contraseña de la base<input name="db_pass" type="password" required></label>
    <button>Conectar</button>
  <?php else: ?>
    <h2>2. Tu usuario</h2>
    <label>Tu nombre<input name="nombre" required value="<?= $h($_GET['nombre'] ?? '') ?>"></label>
    <label>Usuario<input name="usuario" required value="<?= $h($_GET['usuario'] ?? '') ?>"></label>
    <label>Contraseña (8 o más)<input name="pass" type="password" required></label>
    <label>Repítela<input name="pass2" type="password" required></label>
    <button>Crear y entrar</button>
  <?php endif; ?>
  </form>
<?php endif; ?>
</div></body></html>
