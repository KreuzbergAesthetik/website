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
$GLOBALS['ka_filters'] = array();
function add_filter($h, $f) { $GLOBALS['ka_filters'][$h][] = $f; }
function wp_next_scheduled($hook) { $s = ka_t_load(); foreach ($s['cron'] as $c) if ($c[1] === $hook) return $c[0]; return false; }
function is_wp_error($r) { return false; }
function wp_remote_post($u, $a) { global $ROOT; $l = $ROOT . '/push.json'; $m = is_file($l) ? json_decode(file_get_contents($l), true) : array(); $m[] = array('u' => $u, 'h' => $a['headers'], 'body' => $a['body']); file_put_contents($l, json_encode($m)); $c = $ROOT . '/pushcode'; return array('code' => is_file($c) ? (int) file_get_contents($c) : 201); }
function wp_remote_retrieve_response_code($r) { return $r['code']; }
function register_rest_route($ns, $r, $a) { $GLOBALS['ka_routes']['/wp-json/' . $ns . $r] = $a['callback']; }
function current_time($f) { return $f === 'timestamp' ? ka_now() : date($f, ka_now()); }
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
class WP_REST_Request { function get_route() { return preg_replace('#^/wp-json#', '', parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH)); } function get_method() { return $_SERVER['REQUEST_METHOD']; } function get_header($n) { $k = 'HTTP_' . strtoupper(str_replace('-', '_', $n)); return isset($_SERVER[$k]) ? $_SERVER[$k] : ''; } function get_param($n) { return isset($_POST[$n]) ? $_POST[$n] : (isset($_GET[$n]) ? $_GET[$n] : null); } function get_file_params() { return $_FILES; } }
foreach (explode(',', getenv('KA_SNIPPET') ?: 'mail-snippet-wordpress.txt') as $sn) eval(file_get_contents(__DIR__ . '/../../' . $sn));
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if ($path === '/cron') { $s = ka_t_load(); $rest = array(); $due = array(); foreach ($s['cron'] as $c) { if ($c[0] <= ka_now()) $due[] = $c; else $rest[] = $c; } $s['cron'] = $rest; ka_t_save($s); foreach ($due as $c) do_action($c[1]); echo '{"ok":true}'; return true; }
if ($path === '/init') { do_action('init'); echo '{"ok":true}'; return true; }
do_action('rest_api_init');
if (!isset($GLOBALS['ka_routes'][$path])) { http_response_code(404); echo '{"code":"rest_no_route"}'; return true; }
$r = call_user_func($GLOBALS['ka_routes'][$path], new WP_REST_Request());
foreach (isset($GLOBALS['ka_filters']['rest_post_dispatch']) ? $GLOBALS['ka_filters']['rest_post_dispatch'] : array() as $f) $r = call_user_func($f, $r, null, new WP_REST_Request());
http_response_code($r->status); header('Content-Type: application/json'); echo json_encode($r->data); return true;
