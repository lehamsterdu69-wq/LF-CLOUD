---
title: "Domaine, dépôts et hébergement"
type: decision
status: active
tags: [domaine, github, hebergement]
created: 2026-12-07
updated: 2026-12-07
summary: "Domaine chez OVH, dépôt privé pour la mémoire, dépôt public NotFromParis/lfcloud pour le site (GitHub Pages)."
related: [adr-0001-shared-markdown-memory, site-vitrine]
author: claude
---

# Domaine, dépôts et hébergement

## Décidé

- Domaine `lfcloud.fr` **chez OVH** (choisi face à Hostinger : moins cher).
- E-mail : offre Zimbra Starter d'OVH, 2 boîtes (une par associé, les deux utilisées).
  `contact@lfcloud.fr` n'est pas une boîte : c'est une redirection vers les deux (créée le
  2026-12-07, réception pas encore testée). Le site ne l'affiche pas (choix d'Axel) : voir [[site-vitrine]].
- Le dépôt `LF-CLOUD` (compte d'Éloi) reste **privé** et porte la mémoire, voir
  [[adr-0001-shared-markdown-memory]].

## Convention Git

Sur `LF-CLOUD`, les changements vont **directement sur `main`**, sans branche à part
(demande d'Axel). S'il existe une branche temporaire, la supprimer après fusion.

## Site en ligne (2026-12-07)

- Dépôt **public** `NotFromParis/lfcloud` : uniquement le site, publié par GitHub Pages
  (branche `main`, racine). Aucune note ni mémoire dedans.
- La source de travail reste `site/` du dépôt privé ; copier vers le dépôt public une fois
  validé.
- Zone DNS OVH : 4 enregistrements A vers GitHub Pages (185.199.108.153 à 111.153) et
  `www` en CNAME vers `notfromparis.github.io.`. MX, SPF et DKIM inchangés.
- `https://lfcloud.fr` répond ; « Enforce HTTPS » activé le 2026-12-07 (Settings > Pages).
- Retour arrière possible : historique de la zone DNS chez OVH (version du 7 déc., 19:22).

## Passage à l'hébergement OVH (en cours, 2026-12-07)

- Décision d'Axel : tout héberger chez OVH ; GitHub reste l'espace de travail des agents.
- Hébergement OVH gratuit 100 Mo actif (PHP, sans base de données, dossier web `www`).
  Serveur `ftp.cluster129.hosting.ovh.net`, IPv4 `51.91.236.255`.
- `.github/workflows/ovh.yml` (dépôt public) envoie le site en SFTP à chaque push sur `main`
  (OVH refuse FTPS). Clé du serveur épinglée dans `.github/ovh_known_hosts`.
- Il ne fait rien tant que les secrets `OVH_FTP_USER` et `OVH_FTP_PASSWORD` manquent ; le mot
  de passe est saisi par un humain, jamais par un agent.
- Reste : premier envoi, bascule DNS, certificat SSL OVH, redirection HTTPS dans `.htaccess`,
  test du formulaire (`contact.php`), puis retrait de GitHub Pages.

## Limite

GitHub Pages ne sert que des pages statiques. Voir [[site-vitrine]].
