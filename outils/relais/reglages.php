<?php
require __DIR__ . '/serveur.php';
$moi = \Compte\moi();
if (!\Compte\est_admin($moi)) { http_response_code(403); exit('Réservé à l’administrateur. Connectez-vous au site, puis revenez ici.'); }
$dit = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!hash_equals(\Compte\csrf(), (string) ($_POST['csrf'] ?? ''))) { http_response_code(403); exit('Page expirée, rechargez-la.'); }
    $a = trim((string) ($_POST['serveur'] ?? ''));
    if (!preg_match('~^https?://~i', $a)) $a = 'http://' . $a;
    $u = parse_url($a);
    if (!$u || empty($u['host']) || !preg_match('/^[a-z0-9.-]+$/i', $u['host'])) $dit = 'Adresse illisible. Exemple : 192.168.1.20';
    else {
        $a = strtolower($u['scheme']) . '://' . $u['host'] . ':' . ($u['port'] ?? 8027);
        $d = __DIR__ . '/data'; if (!is_dir($d)) @mkdir($d, 0775);
        @file_put_contents($d . '/.htaccess', "Require all denied\n");
        if (@file_put_contents($d . '/reglages.json', json_encode(['serveur' => $a])) === false) $dit = 'Le serveur web n’a pas le droit d’écrire dans le dossier data du site.';
        else {
            $c = curl_init($a . '/api/accueil'); curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_POST => true, CURLOPT_POSTFIELDS => '{}', CURLOPT_HTTPHEADER => ['X-Forwarded-For: reglage', 'Expect:'], CURLOPT_CONNECTTIMEOUT => 3, CURLOPT_TIMEOUT => 8, CURLOPT_PROXY => '']);
            $r = json_decode((string) curl_exec($c), true); $dit = isset($r['parties']) ? 'ok' : 'Adresse enregistrée, mais le jeu ne répond pas. Vérifiez que D_EARTH est lancé sur cet ordinateur.';
        }
    }
}
$h = fn($s) => htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8');
?><!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>D_EARTH, réglage</title><link rel="stylesheet" href="style.css"></head><body><div class="accueil" style="position:fixed;inset:0;overflow:auto"><div><h1>D_EARTH</h1><p class="acc">Quel ordinateur fait tourner le jeu ?</p></div><form class="boite" method="post"><input type="hidden" name="csrf" value="<?= $h(\Compte\csrf()) ?>"><label>Son adresse sur le réseau de la maison<input name="serveur" required placeholder="192.168.1.20" value="<?= $h(serveur_jeu()) ?>"></label><p class="petit d">D_EARTH l’affiche au démarrage.</p><?php if ($dit === 'ok'): ?><p class="bon">Le jeu répond. <a class="or" href="./">Jouer</a></p><?php elseif ($dit): ?><p class="mal"><?= $h($dit) ?></p><?php endif ?><button class="b p">Enregistrer et vérifier</button></form></div></body></html>
