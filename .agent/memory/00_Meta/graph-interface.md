---
title: Interface du réseau de mémoire
type: meta
status: stable
tags: [interface, graphe, visualisation]
created: 2026-12-05
updated: 2026-12-07
summary: Une vue force-directed des notes, de leurs catégories et de leurs mentions.
related: [memory-tooling, memory-system-overview]
---

# Interface du réseau de mémoire

`npm --prefix .agent run dev` ouvre une interface sombre qui dessine la mémoire comme un graphe :
chaque note est un nœud, chaque mention `[[…]]` ou entrée `related` est une arête.

## Lecture du graphe

- La taille d'un nœud reflète son nombre de connexions ; les hubs structurent la carte.
- La couleur suit le **type** de note par défaut, ou la **catégorie** via le sélecteur.
- Le panneau de gauche liste les catégories, leur nombre de notes et les types présents.
- Un clic sur un nœud ouvre son détail : métadonnées, extrait, liens sortants et entrants
  (mentions et références `related`).
- Survoler un nœud met en évidence son voisinage immédiat.

## Interactions

| Action | Effet |
| --- | --- |
| Molette | Zoom centré sur le curseur |
| Glisser le fond | Déplacer la vue |
| Glisser un nœud | Épingler le nœud à cet endroit |
| Double-clic | Centrer sur le nœud |
| `/` | Aller à la recherche |
| `Échap` | Effacer la sélection et la recherche |

Le bouton de réorganisation libère les nœuds épinglés et relance la simulation.

## Données

L'interface ne lit jamais les fichiers Markdown directement : elle consomme
`.agent/public/graph.json`, produit par l'indexeur (voir [[memory-tooling]]).

## Limites

- Pas d'édition depuis le navigateur : les notes se modifient dans l'éditeur ou via
  [[agent-workflow]].
- Le graphe ne montre pas le contenu, seulement les titres et les relations.
- Au-delà de quelques centaines de notes, il faudra probablement passer à un rendu canvas.
