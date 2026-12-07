---
title: "Hébergement OVH et envoi automatique"
type: decision
status: active
tags: [hebergement, ovh, deploiement, sftp]
created: 2026-12-07
updated: 2026-12-07
summary: "Le site est servi par l'hébergement OVH gratuit ; un push sur site/ dans le dépôt privé l'envoie en SFTP."
related: [domaine-et-depots, zone-dns-lfcloud, pieges-ovh]
author: claude
---

# Hébergement OVH et envoi automatique

## Décision

Axel : tout héberger chez OVH, GitHub restant l'espace de travail des agents. Raisons : PHP
pour que le formulaire envoie directement un e-mail, et plus de page 404 GitHub.

## L'hébergement

| Élément | Valeur |
| --- | --- |
| Offre | gratuite 100 Mo (fournie avec le domaine) |
| Service | `lfclouz.cluster129.hosting.ovh.net` |
| IPv4 / IPv6 | `51.91.236.255` / `2001:41d0:301::29` |
| PHP | 8.4, sans base de données |
| Dossier web | `www` |
| Envoi de fichiers | `ftp.cluster129.hosting.ovh.net`, SFTP port 22 seulement |
| Certificat | Let's Encrypt gratuit, créé automatiquement par OVH |

Le nom du service contient une faute (`lfclouz`) : c'est l'identifiant OVH, sans effet
visible.

## Envoi automatique

`.github/workflows/ovh.yml` (dépôt privé) :

- déclenché par un push sur `main` touchant `site/**` ou le workflow, ou à la main
  (« Run workflow ») ;
- secrets `OVH_FTP_USER` et `OVH_FTP_PASSWORD`, ajoutés par Axel lui-même ; échoue s'ils
  manquent ;
- clé du serveur épinglée dans `.github/ovh_known_hosts` (vérification stricte) ;
- n'envoie pas `site/aero/` ni `site/generateur/` ; copie en plus la licence React Bits à la
  racine web.

`mirror` est lancé **sans** `--delete` : un fichier supprimé de `site/` reste sur le serveur
et doit être retiré à la main (SFTP).

## Vérifier un envoi

`gh run list --workflow ovh.yml -L 3`, puis ouvrir la page modifiée sur `https://lfcloud.fr`.

## Retour arrière

Revenir au commit voulu et pousser sur `main`. Pour revenir à GitHub Pages, restaurer la
zone DNS depuis l'historique OVH ([[zone-dns-lfcloud]]).

## Liens

Pièges rencontrés : [[pieges-ovh]]. Dépôts : [[domaine-et-depots]].
