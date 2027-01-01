<?php
// Relais du jeu : la page est servie ici, la partie tourne sur l'ordinateur où D_EARTH est lancé (data/reglages.json).
// Déjà passé par sites/_servir.php (site public ou compte autorisé). Créer une partie demande un compte : elle utilise l'IA du propriétaire.
require __DIR__ . '/serveur.php';
function dit(array $o, int $code): void { http_response_code($code); header('Content-Type: application/json'); header('Cache-Control: no-store'); echo json_encode($o, JSON_UNESCAPED_UNICODE); exit; }
$p = (string) ($_GET['p'] ?? '');
$moi = \Compte\moi();
$admin = \Compte\est_admin($moi);
if (!preg_match('~^(api/[a-z]+|img/[A-Z0-9]{5}/[\w-]+\.jpg)$~D', $p) || $p === 'api/flux') dit(['erreur' => 'Adresse inconnue.'], 404);
if ($p === 'api/creer' && !$moi) dit(['erreur' => 'Pour créer une partie, connectez-vous d’abord au site. Pour rejoindre, le code suffit.'], 403);
if ($p === 'api/ia' && !$admin) dit(['erreur' => 'Réservé au propriétaire du jeu.'], 403);
$serveur = serveur_jeu();
if ($serveur === '') dit(['erreur' => $admin ? 'Il reste à indiquer l’ordinateur qui fait tourner le jeu.' : 'Le jeu n’est pas encore réglé.', 'eteint' => 1, 'admin' => $admin], 503);
$corps = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $corps = (string) file_get_contents('php://input', false, null, 0, 20001);
    if (strlen($corps) > 20000) dit(['erreur' => 'Demande trop longue.'], 413);
    $o = json_decode($corps, true);
    if (!is_array($o)) dit(['erreur' => 'Demande illisible.'], 400);
    if (!$admin) { unset($o['cle']); $corps = json_encode((object) $o, JSON_UNESCAPED_UNICODE); }   // la clé d'administration ne se devine pas d'ici
}
if (session_status() === PHP_SESSION_ACTIVE) session_write_close();
@set_time_limit(150);
$t = ['X-Forwarded-For: ' . \Compte\client_ip(), 'X-Forwarded-Host: ' . ($_SERVER['HTTP_HOST'] ?? ''), 'Content-Type: application/json', 'Expect:'];
if (!empty($_SERVER['HTTP_ORIGIN'])) $t[] = 'Origin: ' . str_replace(["\r", "\n"], '', $_SERVER['HTTP_ORIGIN']);
$c = curl_init($serveur . '/' . $p);
curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_HTTPHEADER => $t, CURLOPT_CONNECTTIMEOUT => 3, CURLOPT_TIMEOUT => 120, CURLOPT_FOLLOWLOCATION => false, CURLOPT_PROTOCOLS => CURLPROTO_HTTP | CURLPROTO_HTTPS, CURLOPT_PROXY => '']);
if ($_SERVER['REQUEST_METHOD'] === 'POST') curl_setopt_array($c, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $corps]);
$r = curl_exec($c);
$code = (int) curl_getinfo($c, CURLINFO_RESPONSE_CODE);
if ($r === false || !$code) dit(['erreur' => 'Le jeu est éteint. Il faut lancer D_EARTH sur l’ordinateur de la maison.', 'eteint' => 1, 'admin' => $admin], 503);
http_response_code($code);
$image = $p[0] === 'i' && $code === 200;
header('Content-Type: ' . ($image ? 'image/jpeg' : ($p[0] === 'i' ? 'text/plain' : 'application/json')));
header('X-Content-Type-Options: nosniff');
header('Cache-Control: ' . ($image ? 'private, max-age=31536000, immutable' : 'no-store'));
echo $r;
