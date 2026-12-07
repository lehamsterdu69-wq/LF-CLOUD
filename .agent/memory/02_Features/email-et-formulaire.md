---
title: "E-mail professionnel et formulaire de contact"
type: feature
status: active
tags: [mail, zimbra, formulaire, contact]
created: 2026-12-07
updated: 2026-12-07
summary: "Deux boîtes Zimbra chez OVH, une redirection contact@, et un formulaire PHP qui envoie aux associés cochés."
related: [zone-dns-lfcloud, site-vitrine, equipe-et-roles]
author: claude
---

# E-mail professionnel et formulaire de contact

## Boîtes (offre OVH Zimbra Starter)

- `axel.legroux@lfcloud.fr` et `eloi.forgeotdarc@lfcloud.fr`.
- `contact@lfcloud.fr` n'est **pas une boîte** : redirection vers les deux. Axel ne veut pas
  la voir sur le site. La garder ou la supprimer reste à décider : ne rien supprimer sans sa
  réponse.
- Réception testée avec succès le 2026-12-07 sur une boîte. `contact@` pas encore testé.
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
- Axel exige un envoi direct : pas d'ouverture de la messagerie du visiteur quand PHP répond.
  `main.js` propose un e-mail prérempli seulement si l'envoi échoue.

## Test du 2026-12-07

Envoi de test sur l'hébergement OVH, destinataire Axel seul : le serveur a répondu
`{"ok":true}`. **Réception à confirmer par Axel** (un agent n'a pas accès à la boîte). Si le
message n'est pas là, regarder les indésirables puis le SPF ([[zone-dns-lfcloud]]).

## Liens

Site : [[site-vitrine]]. Qui reçoit quoi : [[equipe-et-roles]].
