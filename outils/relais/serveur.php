<?php
/** Adresse de l'ordinateur qui fait tourner le jeu, choisie dans reglages.php. '' si rien n'est réglé. */
function serveur_jeu(): string
{
    $r = json_decode((string) @file_get_contents(__DIR__ . '/data/reglages.json'), true);
    return is_string($r['serveur'] ?? null) ? $r['serveur'] : '';
}
