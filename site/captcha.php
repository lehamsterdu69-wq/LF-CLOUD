<?php
// Image du captcha du formulaire de contact : 5 caractères déformés.
// Le texte attendu reste dans la session du visiteur (rien n'est écrit dans l'image ni dans l'URL).
// Demande l'extension GD avec FreeType, présente sur l'hébergement OVH.

session_name('lfc');
session_set_cookie_params([
    'lifetime' => 0, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax',
    'secure' => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['SERVER_PORT'] ?? '') == 443,
]);
session_start();

$police = __DIR__ . '/assets/captcha.ttf';
if (!function_exists('imagettftext') || !is_file($police)) { http_response_code(500); exit; }

// Sans 0/O, 1/I/L : impossibles à distinguer une fois déformés
$alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
$code = '';
for ($i = 0; $i < 5; $i++) { $code .= $alphabet[random_int(0, strlen($alphabet) - 1)]; }
$_SESSION['captcha'] = ['code' => $code, 't' => time()];

$L = 180; $H = 60;
$im = imagecreatetruecolor($L, $H);
$fond = imagecolorallocate($im, 243, 247, 254);
imagefilledrectangle($im, 0, 0, $L, $H, $fond);

// Points de bruit
for ($i = 0; $i < 420; $i++) {
    $c = imagecolorallocate($im, random_int(140, 215), random_int(165, 225), random_int(205, 245));
    imagesetpixel($im, random_int(0, $L - 1), random_int(0, $H - 1), $c);
}
// Traits derrière les lettres
for ($i = 0; $i < 4; $i++) {
    $c = imagecolorallocate($im, random_int(150, 200), random_int(175, 215), random_int(220, 245));
    imagesetthickness($im, random_int(1, 2));
    imageline($im, random_int(0, 30), random_int(0, $H), random_int($L - 30, $L), random_int(0, $H), $c);
}
// Lettres : bleu marine et bleus de la marque, légèrement tournées
$couleurs = [[3, 27, 78], [0, 84, 224], [20, 50, 120], [0, 98, 190]];
$x = random_int(10, 16);
foreach (str_split($code) as $lettre) {
    [$r, $g, $b] = $couleurs[random_int(0, count($couleurs) - 1)];
    imagettftext($im, random_int(22, 26), random_int(-18, 18), $x, random_int(40, 49),
        imagecolorallocate($im, $r, $g, $b), $police, $lettre);
    $x += random_int(30, 34);
}
// Traits par-dessus les lettres
imagesetthickness($im, 2);
for ($i = 0; $i < 2; $i++) {
    imageline($im, random_int(0, 40), random_int(8, $H - 8), random_int($L - 40, $L), random_int(8, $H - 8),
        imagecolorallocate($im, random_int(0, 40), random_int(60, 130), random_int(150, 230)));
}

// Ondulation verticale, colonne par colonne
$sortie = imagecreatetruecolor($L, $H);
imagefilledrectangle($sortie, 0, 0, $L, $H, imagecolorallocate($sortie, 243, 247, 254));
$amplitude = random_int(2, 4); $periode = random_int(7, 11); $phase = random_int(0, 628) / 100;
for ($col = 0; $col < $L; $col++) {
    imagecopy($sortie, $im, $col, (int)round(sin($col / $periode + $phase) * $amplitude), $col, 0, 1, $H);
}

header('Content-Type: image/png');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
imagepng($sortie);
