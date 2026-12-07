<?php
// Reçoit le formulaire et l'envoie aux personnes cochées. Demande un hébergement avec PHP.
header('Content-Type: application/json; charset=utf-8');

function stop(int $code): void { http_response_code($code); echo json_encode(['ok' => false]); exit; }
function champ(string $nom, int $max): string {
    $v = $_POST[$nom] ?? '';
    return is_string($v) ? mb_substr(trim($v), 0, $max) : '';
}
function ligne(string $v): string { return str_replace(["\r", "\n"], ' ', $v); }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') stop(405);
if (champ('site_web', 100) !== '') stop(400); // piège à robots

$noms = ['axel' => 'Axel', 'eloi' => 'Éloi'];
$pour = array_intersect_key($noms, array_flip(array_filter((array)($_POST['pour'] ?? []), 'is_string')));
$nom = ligne(champ('nom', 100));
$email = champ('email', 150);
$message = champ('message', 3000);
if (!$pour || $nom === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) stop(422);

$sujet = '=?UTF-8?B?' . base64_encode('Site : pour ' . implode(' et ', $pour)) . '?=';
$corps = "Nom : $nom\nEntreprise : " . ligne(champ('entreprise', 100))
    . "\nE-mail : $email\nTéléphone : " . ligne(champ('telephone', 30)) . "\n\n$message\n";
$entetes = [
    'From' => 'Site LF Cloud <noreply@lfcloud.fr>',
    'Reply-To' => $email,
    'Content-Type' => 'text/plain; charset=utf-8',
];
$adresses = ['axel' => 'axel.legroux@lfcloud.fr', 'eloi' => 'eloi.forgeotdarc@lfcloud.fr'];
$a = implode(', ', array_intersect_key($adresses, $pour));
if (!mail($a, $sujet, $corps, $entetes)) stop(500);
echo json_encode(['ok' => true]);
