---
title: "E-mail professionnel et formulaire de contact"
type: feature
status: active
tags: [mail, zimbra, formulaire, contact]
created: 2026-12-07
updated: 2026-12-16
summary: "Deux boîtes Zimbra chez OVH, une redirection contact@, et un formulaire PHP avec captcha à image qui envoie aux associés cochés."
related: [zone-dns-lfcloud, site-vitrine, equipe-et-roles]
author: claude
---

# E-mail professionnel et formulaire de contact

## Boîtes (offre OVH Zimbra Starter)

- `axel.legroux@lfcloud.fr` et `eloi.forgeotdarc@lfcloud.fr`.
- `contact@lfcloud.fr` n'est **pas une boîte** : redirection vers les deux. Depuis le
  2026-12-16 (demande d'Axel) elle est **affichée sur la page Contact** comme adresse de
  l'entreprise. Ne pas la supprimer.
- Réception testée avec succès le 2026-12-07 sur une boîte. `contact@` pas encore testé (à
  faire par Axel : envoyer un mail à `contact@` et vérifier qu'il arrive aux deux boîtes).
- Éloi doit changer le mot de passe de sa boîte.

## Réglages pour un logiciel de messagerie (Mail iPhone, Outlook…)

Choisir « Autre compte mail » / IMAP. Nom d'utilisateur : l'adresse complète.

| Sens | Serveur | Port | Sécurité |
| --- | --- | --- | --- |
| Réception (IMAP) | `imap.mail.ovh.net` | 993 | SSL/TLS |
| Envoi (SMTP) | `smtp.mail.ovh.net` | 465 | SSL/TLS |

Sur iPhone, l'écran « Vérification » qui dure plusieurs minutes venait d'une faute de saisie
(`stmp` au lieu de `smtp`).

## Formulaire du site (`site/contact.php`)

- Le visiteur coche Axel, Éloi ou les deux (`pour[]`) : le message part vers les adresses
  **personnelles** `@lfcloud.fr` cochées.
- Expéditeur : `noreply@lfcloud.fr`. Réponse JSON `{"ok": …}`.
- Champ piège anti-robots : `site_web` (doit rester vide).
- Captcha à image (ajouté le 2026-12-16, voir plus bas).
- Page Contact (2026-12-16) : trois zones. « L'entreprise » mise en avant (fond sombre :
  `contact@lfcloud.fr`, 04 82 53 44 25, bouton vers le formulaire, lien WhatsApp discret), puis
  « Directeur » (Axel) et « Directeur technique » (Éloi), deux cartes identiques, adresse
  seulement, avec un petit portrait dessiné (`assets/axel.webp`, `eloi.webp`) en haut à droite, sans
  cadre ni bordure : fond blanc sur fond blanc, on ne voit que les traits (voulu par Axel). Axel veut les associés à égalité : rien ne doit mettre l'un en avant. Bloc dans
  `generateur/blocs/formulaire.html`, styles `.trois` / `.zone` dans `style.css`.
- Axel exige un envoi direct : pas d'ouverture de la messagerie du visiteur quand PHP répond.
  `main.js` propose un e-mail prérempli seulement si l'envoi échoue.

## Captcha à image (2026-12-16)

Axel recevait environ 4 démarchages par jour. Choix : captcha **maison**, sans compte ni clé
externe (Turnstile, hCaptcha ou reCAPTCHA exigeraient un compte et une clé secrète à stocker).

- `site/captcha.php` : image PNG de 5 caractères déformés (GD + FreeType, police
  `assets/captcha.ttf` = Open Sans Bold réduite aux 32 caractères utilisés). Le code attendu reste
  dans la **session PHP** (cookie technique `lfc`), jamais dans l'image ni l'URL.
- `site/contact.php` vérifie après la validation des champs : code à **usage unique**, refusé si
  la réponse arrive moins de **4 s** après l'image ou plus de **30 min** après. Refus : HTTP 403
  `{"ok":false,"raison":"captcha"}` ; `main.js` affiche un message et charge une nouvelle image
  (sans ouvrir la messagerie de secours).
- Bloc HTML : `generateur/blocs/formulaire.html` ; style `.captcha*` dans `style.css` ; liens
  `?v=` passés à `style.css?v=20` et `main.js?v=8`.
- `mentions-legales` mentionne ce cookie technique (exempté de consentement).
- Si l'image ne se charge pas (GD absent, erreur 500), `main.js` invite à écrire sur WhatsApp ou
  par e-mail : le formulaire reste bloqué, les autres moyens de contact restent visibles.
- **Limite** : le captcha protège le formulaire seulement. Les adresses `@lfcloud.fr` restent
  publiques (liens `mailto:`, `llms.txt`) : les démarchages écrits directement aux adresses ne
  sont pas arrêtés. Si le spam continue malgré le captcha, étudier Cloudflare Turnstile (compte
  gratuit, clé secrète à placer côté serveur sans la mettre dans le dépôt).
- À confirmer par Axel : un vrai message envoyé depuis le site arrive bien (le test local ne
  peut pas envoyer d'e-mail).

## Test du 2026-12-07

Envoi de test sur l'hébergement OVH, destinataire Axel seul : le serveur a répondu
`{"ok":true}`. **Réception à confirmer par Axel** (un agent n'a pas accès à la boîte). Si le
message n'est pas là, regarder les indésirables puis le SPF ([[zone-dns-lfcloud]]).

## Liens

Site : [[site-vitrine]]. Qui reçoit quoi : [[equipe-et-roles]].
