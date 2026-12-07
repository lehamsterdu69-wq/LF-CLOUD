---
title: "Domaine, dépôts et hébergement"
type: decision
status: active
tags: [domaine, github, hebergement]
created: 2026-12-07
updated: 2026-12-07
summary: "Domaine chez OVH, dépôt privé pour la mémoire, dépôt public séparé proposé pour le site."
related: [adr-0001-shared-markdown-memory, site-vitrine]
author: claude
---

# Domaine, dépôts et hébergement

## Décidé

- Domaine `lfcloud.fr` **chez OVH** (choisi face à Hostinger : moins cher).
- E-mail : offre Zimbra Starter d'OVH, 2 boîtes (une par associé, les deux utilisées).
  `contact@lfcloud.fr` n'est pas une boîte : c'est une redirection vers les deux (créée le
  2026-12-07, réception pas encore testée). C'est l'adresse affichée sur le site.
- Le dépôt `LF-CLOUD` (compte d'Éloi) reste **privé** et porte la mémoire, voir
  [[adr-0001-shared-markdown-memory]].

## Convention Git

Sur `LF-CLOUD`, les changements vont **directement sur `main`**, sans branche à part
(demande d'Axel). S'il existe une branche temporaire, la supprimer après fusion.

## Proposé, pas encore validé

- Un dépôt **public** `lfcloud` uniquement pour le site, publié avec GitHub Pages, car
  GitHub Pages gratuit demande un dépôt public. Ce dépôt n'existait pas au 2026-12-07.
- DNS d'OVH à pointer vers GitHub Pages.

## Limite

GitHub Pages ne sert que des pages statiques. Voir [[site-vitrine]].
