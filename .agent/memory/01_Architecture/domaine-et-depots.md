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
  validé. `contact.php` n'y est pas copié.
- Zone DNS OVH : 4 enregistrements A vers GitHub Pages (185.199.108.153 à 111.153) et
  `www` en CNAME vers `notfromparis.github.io.`. MX, SPF et DKIM inchangés.
- `https://lfcloud.fr` répond ; « Enforce HTTPS » activé le 2026-12-07 (Settings > Pages).
- Hébergement OVH gratuit 100 Mo envisagé pour la suite (GitHub resterait l'espace de travail des
  agents) : commande non finalisée au 2026-12-07.
- Retour arrière possible : historique de la zone DNS chez OVH (version du 7 déc., 19:22).

## Limite

GitHub Pages ne sert que des pages statiques. Voir [[site-vitrine]].
