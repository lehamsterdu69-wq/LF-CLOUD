---
title: Interface du réseau de mémoire
type: meta
status: stable
tags: [interface, graphe, visualisation]
created: 2026-12-05
updated: 2026-12-08
summary: Une vue force-directed des notes, groupées par catégorie et étiquetées par mot-clé.
related: [memory-tooling, memory-system-overview]
---

# Interface du réseau de mémoire

`npm --prefix .agent run dev` ouvre une interface sombre qui dessine la mémoire comme un graphe :
chaque note est un nœud, chaque mention `[[…]]` ou entrée `related` est une arête.

## Lecture du graphe

- Les nœuds se regroupent par **catégorie** : chaque groupe occupe une « île » elliptique, avec le
  nom de la catégorie au-dessus et la couleur de la catégorie.
- Chaque rond porte un **mot-clé** centré, et sa taille suit la longueur de ce mot-clé (plus un
  léger bonus selon le nombre de connexions).
- La couleur du rond suit le **type** de note par défaut, ou la **catégorie** via le sélecteur.
- Le titre complet apparaît au survol (infobulle) et dans le panneau de détail.
- Le panneau de gauche liste les catégories, leur nombre de notes et les types présents.
- Un clic sur un nœud ouvre son détail : métadonnées, extrait, liens sortants et entrants
  (mentions et références `related`).
- Survoler un nœud met en évidence son voisinage immédiat.

## Mot-clé d'un nœud

L'indexeur attribue à chaque note le premier tag encore libre **dans sa catégorie** ; si tous ses
tags sont déjà pris, il prend le premier mot significatif du titre. Le mot-clé est tronqué à
12 caractères à l'affichage. Il est stocké dans `graph.json` (champ `keyword`), jamais dans le
frontmatter : changer un mot-clé se fait en changeant les tags ou l'ordre des notes.

## Interactions

| Action | Effet |
| --- | --- |
| Molette | Zoom centré sur le curseur |
| Pincer avec deux doigts | Zoomer autour du milieu des doigts (mobile) |
| Glisser le fond | Déplacer la vue |
| Glisser à un doigt | Déplacer la vue (mobile) |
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
- Le graphe ne montre pas le contenu : les ronds portent un mot-clé, le titre complet passe par
  l'infobulle et le panneau de détail.
- Au-delà de quelques centaines de notes, il faudra probablement passer à un rendu canvas.
