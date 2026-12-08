---
title: "Domaine et dépôts"
type: decision
status: active
tags: [domaine, github, depots]
created: 2026-12-07
updated: 2026-12-08
summary: "LF-CLOUD est passé public le 2026-12-08 : il reste la source de tout et peut désormais publier la mémoire sur GitHub Pages gratuitement ; le dépôt public d'Axel reste une copie de secours figée."
related: [adr-0001-shared-markdown-memory, hebergement-ovh, zone-dns-lfcloud, publication-github-pages]
author: claude
---

# Domaine et dépôts

## Domaine

`lfcloud.fr`, acheté chez **OVH** le 2026-12-07 (choisi face à Hostinger : moins cher).
Renouvellement : décembre 2027. DNS : [[zone-dns-lfcloud]].

## Dépôt LF-CLOUD : la source

`lehamsterdu69-wq/LF-CLOUD` (compte d'Éloi), **public depuis le 2026-12-08**. C'est ce passage
en public qui rend GitHub Pages gratuit sur ce dépôt et permet d'y publier la visualisation de
la mémoire ([[publication-github-pages]]). Il contient :

- `site/` : les fichiers source du site en ligne ;
- `.agent/memory/` : la mémoire des agents ([[adr-0001-shared-markdown-memory]]) ;
- `.github/workflows/ovh.yml` : l'envoi automatique vers OVH ([[hebergement-ovh]]) ;
- `.github/workflows/pages.yml` : la publication de la mémoire sur GitHub Pages.

GitHub signale « repository moved » au push : sans effet, le push passe.

## Dépôt public : copie de secours figée

`NotFromParis/lfcloud` (compte d'Axel). Il a servi à publier la première version avec
GitHub Pages, GitHub Pages sur un dépôt privé demandant un compte payant. Depuis le passage
chez OVH (2026-12-07 au soir), Axel demande de le **garder au cas où, mais de côté** :

- plus aucun envoi vers OVH depuis ce dépôt (workflow et clé retirés) ;
- ne plus y copier les changements ;
- ses secrets et sa configuration GitHub Pages sont laissés en place.

Ses fichiers datent d'avant les pages de référencement : il est en retard sur `site/`.

## Convention Git

Les changements vont **directement sur `main`**, sans branche à part (demande d'Axel).
S'il existe une branche temporaire, la supprimer. La branche distante
`memoire/lancement-lfcloud` reste à supprimer par Axel.

## Liens

Site : [[site-vitrine]]. Publication de la mémoire : [[publication-github-pages]].
