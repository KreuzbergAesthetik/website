<?php
/* Testumgebung für die Server-Snippets: nachgebaute WordPress-Funktionen (nur für tests/mail-snippet.mjs und tests/formular-snippet.mjs). Keine echten Daten. */
$ROOT = getenv('KA_WP_ROOT');
define('WP_CONTENT_DIR', $ROOT . '/wp-content'); define('HOUR_IN_SECONDS', 3600); define('DAY_IN_SECONDS', 86400);
function ka_t_load() { global $ROOT; $f = $ROOT . '/state.json'; return is_file($f) ? json_decode(file_get_contents($f), true) : array('tr' => array(), 'cron' => array()); }
function ka_t_save($s) { global $ROOT; file_put_contents($ROOT . '/state.json', json_encode($s)); }
function ka_now() { global $ROOT; $f = $ROOT . '/now'; return is_file($f) ? (int) file_get_contents($f) : time(); }
function get_transient($k) { $s = ka_t_load(); return isset($s['tr'][$k]) && $s['tr'][$k][1] > ka_now() ? $s['tr'][$k][0] : false; }
function set_transient($k, $v, $ttl) { $s = ka_t_load(); $s['tr'][$k] = array($v, ka_now() + $ttl); ka_t_save($s); return true; }
function delete_transient($k) { $s = ka_t_load(); unset($s['tr'][$k]); ka_t_save($s); return true; }
function wp_schedule_single_event($ts, $hook) { $s = ka_t_load(); $s['cron'][] = array($ts, $hook); ka_t_save($s); return true; }
$GLOBALS['ka_actions'] = array();
function add_action($h, $f) { $GLOBALS['ka_actions'][$h][] = $f; }
function do_action($h) { foreach (isset($GLOBALS['ka_actions'][$h]) ? $GLOBALS['ka_actions'][$h] : array() as $f) call_user_func($f); }
$GLOBALS['ka_routes'] = array();
function register_rest_route($ns, $r, $a) { $GLOBALS['ka_routes']['/wp-json/' . $ns . $r] = $a['callback']; }
function current_time($f) { return date($f, ka_now()); }
function wp_mkdir_p($d) { return is_dir($d) || mkdir($d, 0777, true); }
function trailingslashit($s) { return rtrim($s, '/') . '/'; }
function get_temp_dir() { global $ROOT; return $ROOT . '/tmp/'; }
function is_email($a) { return (bool) filter_var($a, FILTER_VALIDATE_EMAIL); }
function wp_json_encode($v) { return json_encode($v); }
function wp_mail($an, $b, $x, $h, $att = array()) {
  global $ROOT; $anh = array(); foreach ($att as $f) $anh[] = array('name' => basename($f), 'size' => is_file($f) ? filesize($f) : -1, 'enc' => is_file($f) && strpos(file_get_contents($f), '/AESV3') !== false);
  $l = $ROOT . '/mails.json'; $m = is_file($l) ? json_decode(file_get_contents($l), true) : array();
  $m[] = array('an' => $an, 'b' => $b, 'x' => $x, 'h' => $h, 'att' => $anh, 'ts' => ka_now()); file_put_contents($l, json_encode($m)); return true;
}
class WP_REST_Response { public $data; public $status; function __construct($d, $s = 200) { $this->data = $d; $this->status = $s; } function header($k, $v) { header($k . ': ' . $v); } }
class WP_REST_Request { function get_header($n) { $k = 'HTTP_' . strtoupper(str_replace('-', '_', $n)); return isset($_SERVER[$k]) ? $_SERVER[$k] : ''; } function get_param($n) { return isset($_POST[$n]) ? $_POST[$n] : (isset($_GET[$n]) ? $_GET[$n] : null); } function get_file_params() { return $_FILES; } }
eval(file_get_contents(__DIR__ . '/../../' . (getenv('KA_SNIPPET') ?: 'mail-snippet-wordpress.txt')));
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if ($path === '/cron') { $s = ka_t_load(); $rest = array(); foreach ($s['cron'] as $c) { if ($c[0] <= ka_now()) do_action($c[1]); else $rest[] = $c; } $s = ka_t_load(); $s['cron'] = $rest; ka_t_save($s); echo '{"ok":true}'; return true; }
if ($path === '/init') { do_action('init'); echo '{"ok":true}'; return true; }
do_action('rest_api_init');
if (!isset($GLOBALS['ka_routes'][$path])) { http_response_code(404); echo '{"code":"rest_no_route"}'; return true; }
$r = call_user_func($GLOBALS['ka_routes'][$path], new WP_REST_Request());
http_response_code($r->status); header('Content-Type: application/json'); echo json_encode($r->data); return true;
