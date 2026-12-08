<?php
// ABYSSAL – Registrierungs-Log.
// Speichert bei jeder Registrierung Name, E-Mail, IP-Adresse, Betriebssystem, Browser und Zeit, damit der Admin-Bereich
// (Reiter „Benutzer“) Registrierungen von allen Geräten sieht. Konten und Login bleiben im Browser der Spieler.
//
//   GET  ?action=ping                    → läuft PHP? ist der Datenordner beschreibbar?
//   POST ?action=log     {name,email,os,browser}   → neuer Eintrag (IP und User-Agent ergänzt der Server)
//   GET  ?action=list    Header X-Abyssal-Key       → alle Einträge (nur mit Admin-Schlüssel)
//   POST ?action=delete  {id}, Header X-Abyssal-Key → Eintrag löschen
//   POST ?action=beat    {name, bye?}               → Lebenszeichen eines eingeloggten Spielers (online/offline)
//
// Der Admin-Schlüssel steht nur als SHA-256-Hash in abyssal-config.php. Die Daten liegen in data/registrations.php:
// Die erste Zeile beendet jeden direkten Aufruf, zusätzlich sperrt data/.htaccess den Ordner.

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

const MAX_ENTRIES = 5000;      // ältere Einträge fallen danach heraus
const MAX_PER_IP_HOUR = 10;    // Schutz gegen Massen-Einträge
const GUARD = "<?php http_response_code(404); exit; ?>\n";
const ONLINE_MS = 150000;      // online, wenn das letzte Lebenszeichen jünger als 2,5 Minuten ist
const MAX_PRESENCE = 5000;

$KEY_HASH = '';
if (is_file(__DIR__ . '/abyssal-config.php')) require __DIR__ . '/abyssal-config.php';

$dir = __DIR__ . '/data';
$file = $dir . '/registrations.php';
$presFile = $dir . '/presence.php';

function out(int $code, array $data): void {
  http_response_code($code);
  echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
  exit;
}

function ensureDir(string $dir): bool {
  if (!is_dir($dir) && !@mkdir($dir, 0750, true)) return false;
  $ht = $dir . '/.htaccess';
  if (!is_file($ht)) @file_put_contents($ht, "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Order allow,deny\n  Deny from all\n</IfModule>\n");
  if (!is_file($dir . '/index.html')) @file_put_contents($dir . '/index.html', '');
  return is_writable($dir);
}

/** @return array<int, array<string, mixed>> */
function readEntries(string $file): array {
  if (!is_file($file)) return [];
  $out = [];
  foreach (file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [] as $i => $line) {
    if ($i === 0 && substr($line, 0, 5) === '<?php') continue;
    $e = json_decode($line, true);
    if (is_array($e)) $out[] = $e;
  }
  return $out;
}

function writeEntries(string $file, array $entries): bool {
  $body = GUARD;
  foreach ($entries as $e) $body .= json_encode($e, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE) . "\n";
  return @file_put_contents($file, $body, LOCK_EX) !== false;
}

/** Text kürzen und Steuerzeichen entfernen. */
function clean($v, int $max): string {
  $s = is_string($v) ? $v : '';
  $s = preg_replace('/[\x00-\x1F\x7F]/u', '', $s) ?? '';
  $s = trim($s);
  return function_exists('mb_substr') ? mb_substr($s, 0, $max) : substr($s, 0, $max);
}

/** Betriebssystem grob aus dem User-Agent, falls der Browser nichts geschickt hat. */
function osFromUa(string $ua): string {
  if (preg_match('/iPhone/i', $ua)) return 'iPhone (iOS)';
  if (preg_match('/iPad/i', $ua)) return 'iPad (iPadOS)';
  if (preg_match('/Android 10; K\)/', $ua)) return 'Android'; // Chrome nennt die echte Version nicht mehr
  if (preg_match('/Android\s*([\d.]+)?/i', $ua, $m)) return 'Android' . (!empty($m[1]) ? ' ' . explode('.', $m[1])[0] : '');
  if (preg_match('/Windows NT 10\.0/i', $ua)) return 'Windows 10/11';
  if (preg_match('/Windows NT 6\.3/i', $ua)) return 'Windows 8.1';
  if (preg_match('/Windows NT 6\.1/i', $ua)) return 'Windows 7';
  if (preg_match('/Windows/i', $ua)) return 'Windows';
  if (preg_match('/CrOS/i', $ua)) return 'ChromeOS';
  if (preg_match('/Mac OS X/i', $ua)) return 'macOS';
  if (preg_match('/Linux/i', $ua)) return 'Linux';
  return 'unbekannt';
}

/** Anwesenheit: name (klein) → {name, t (letztes Lebenszeichen, 0 = abgemeldet), last (zuletzt online), ip} */
function readPresence(string $file): array {
  if (!is_file($file)) return [];
  $lines = file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [];
  $p = json_decode($lines[1] ?? '', true);
  return is_array($p) ? $p : [];
}
function writePresence(string $file, array $p): bool {
  $json = json_encode((object) $p, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
  return @file_put_contents($file, GUARD . $json . "\n", LOCK_EX) !== false;
}

function authorized(string $hash): bool {
  $key = $_SERVER['HTTP_X_ABYSSAL_KEY'] ?? '';
  return $hash !== '' && is_string($key) && $key !== '' && hash_equals($hash, hash('sha256', $key));
}

$action = $_GET['action'] ?? '';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($action === 'ping') {
  out(200, ['ok' => true, 'php' => PHP_VERSION, 'writable' => ensureDir($dir), 'keySet' => $KEY_HASH !== '']);
}

if ($action === 'log' && $method === 'POST') {
  $in = json_decode((string) file_get_contents('php://input', false, null, 0, 4096), true);
  if (!is_array($in)) out(400, ['ok' => false, 'error' => 'Ungültige Daten.']);
  $name = clean($in['name'] ?? '', 16);
  if (!preg_match('/^[A-Za-z0-9]{8,16}$/', $name)) out(400, ['ok' => false, 'error' => 'Ungültiger Name.']);
  if (!ensureDir($dir)) out(500, ['ok' => false, 'error' => 'Datenordner nicht beschreibbar.']);
  $ip = clean($_SERVER['REMOTE_ADDR'] ?? '', 64);
  $ua = clean($_SERVER['HTTP_USER_AGENT'] ?? '', 400);
  $now = (int) round(microtime(true) * 1000);
  $fh = @fopen($file . '.lock', 'c');
  if ($fh) flock($fh, LOCK_EX);
  $entries = readEntries($file);
  $recent = 0;
  foreach ($entries as $e) if (($e['ip'] ?? '') === $ip && $now - (int) ($e['t'] ?? 0) < 3600000) $recent++;
  if ($recent >= MAX_PER_IP_HOUR) { if ($fh) { flock($fh, LOCK_UN); fclose($fh); } out(429, ['ok' => false, 'error' => 'Zu viele Registrierungen.']); }
  $os = clean($in['os'] ?? '', 60);
  $entries[] = [
    'id' => bin2hex(random_bytes(8)),
    't' => $now,
    'name' => $name,
    'email' => clean($in['email'] ?? '', 120),
    'ip' => $ip,
    'os' => $os !== '' ? $os : osFromUa($ua),
    'browser' => clean($in['browser'] ?? '', 40),
    'ua' => $ua,
  ];
  if (count($entries) > MAX_ENTRIES) $entries = array_slice($entries, -MAX_ENTRIES);
  $ok = writeEntries($file, $entries);
  if ($fh) { flock($fh, LOCK_UN); fclose($fh); }
  if (!$ok) out(500, ['ok' => false, 'error' => 'Speichern fehlgeschlagen.']);
  out(200, ['ok' => true, 'ip' => $ip]);
}

if ($action === 'beat' && $method === 'POST') {
  $in = json_decode((string) file_get_contents('php://input', false, null, 0, 1024), true);
  $name = is_array($in) ? clean($in['name'] ?? '', 16) : '';
  if (!preg_match('/^[A-Za-z0-9]{8,16}$/', $name)) out(400, ['ok' => false]);
  $bye = is_array($in) && !empty($in['bye']);
  if (!ensureDir($dir)) out(500, ['ok' => false]);
  $now = (int) round(microtime(true) * 1000);
  $id = strtolower($name);
  $fh = @fopen($presFile . '.lock', 'c');
  if ($fh) flock($fh, LOCK_EX);
  $p = readPresence($presFile);
  $cur = $p[$id] ?? null;
  // Häufige Lebenszeichen nicht jedes Mal schreiben
  if (!$bye && is_array($cur) && $now - (int) ($cur['t'] ?? 0) < 20000) {
    if ($fh) { flock($fh, LOCK_UN); fclose($fh); }
    out(200, ['ok' => true]);
  }
  $p[$id] = ['name' => $name, 't' => $bye ? 0 : $now, 'last' => $now, 'ip' => clean($_SERVER['REMOTE_ADDR'] ?? '', 64)];
  if (count($p) > MAX_PRESENCE) {
    uasort($p, function ($a, $b) { return ($b['last'] ?? 0) <=> ($a['last'] ?? 0); });
    $p = array_slice($p, 0, MAX_PRESENCE, true);
  }
  $ok = writePresence($presFile, $p);
  if ($fh) { flock($fh, LOCK_UN); fclose($fh); }
  out($ok ? 200 : 500, ['ok' => $ok]);
}

if ($action === 'list') {
  if (!authorized($KEY_HASH)) out(403, ['ok' => false, 'error' => 'Admin-Schlüssel fehlt oder ist falsch.']);
  $now = (int) round(microtime(true) * 1000);
  $presence = [];
  foreach (readPresence($presFile) as $id => $e) {
    $t = (int) ($e['t'] ?? 0);
    $presence[$id] = ['online' => $t > 0 && $now - $t < ONLINE_MS, 'last' => (int) ($e['last'] ?? 0)];
  }
  out(200, ['ok' => true, 'entries' => array_reverse(readEntries($file)), 'presence' => (object) $presence]);
}

if ($action === 'delete' && $method === 'POST') {
  if (!authorized($KEY_HASH)) out(403, ['ok' => false, 'error' => 'Admin-Schlüssel fehlt oder ist falsch.']);
  $in = json_decode((string) file_get_contents('php://input', false, null, 0, 1024), true);
  $id = is_array($in) ? clean($in['id'] ?? '', 32) : '';
  ensureDir($dir);
  $fh = @fopen($file . '.lock', 'c');
  if ($fh) flock($fh, LOCK_EX);
  $entries = array_values(array_filter(readEntries($file), function ($e) use ($id) { return ($e['id'] ?? '') !== $id; }));
  $ok = writeEntries($file, $entries);
  if ($fh) { flock($fh, LOCK_UN); fclose($fh); }
  out($ok ? 200 : 500, ['ok' => $ok]);
}

out(404, ['ok' => false, 'error' => 'Unbekannte Aktion.']);
