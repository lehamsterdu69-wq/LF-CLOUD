---
title: Conventions d'écriture d'une note
type: meta
status: stable
tags: [memoire, conventions, format]
created: 2026-12-05
updated: 2026-12-05
summary: Nommage, métadonnées, taille et ton des notes de mémoire.
related: [memory-system-overview, memory-taxonomy]
---

# Conventions d'écriture d'une note

Le format complet et les champs optionnels sont dans `.agent/memory/SCHEMA.md`. Cette note résume
les règles qui font la différence entre une mémoire utile et un cimetière de fichiers.

## Nommage

- Un fichier = une note, dans une catégorie : `.agent/memory/<Catégorie>/<identifiant>.md`.
- L'identifiant est le nom du fichier sans `.md` : `kebab-case`, sans accents,
  60 caractères recommandés, unique dans toute la mémoire.
- On ne renomme pas un identifiant à la légère : les mentions `[[identifiant]]` casseraient.
  En cas de renommage, mettre à jour les mentions et lancer `npm --prefix .agent run memory:check`.

## Métadonnées

Toutes les notes commencent par un bloc YAML :

```yaml
---
title: Titre lisible
type: note
status: draft
tags: [sujet, sous-sujet]
created: 2026-12-05
updated: 2026-12-05
related: []
---
```

Champs requis : `title`, `type`, `status`, `created`, `updated`. `updated` doit être mis à
jour à chaque modification de fond. `summary` (une ligne) est optionnel mais très utile :
il alimente l'index et l'interface.

## Corps

- Commencer par un `# Titre` identique au champ `title`.
- Structurer avec des titres `##` courts : Contexte, Décision, Conséquences, Liens…
- Écrire au présent, expliquer le **pourquoi**, pas seulement le **quoi**.
- Viser 20 à 120 lignes. Au-delà de 200, l'indexeur signale la note : la découper.
- Une note par sujet. Une note qui grossit devient une note « hub » avec des sous-notes.

## Mentions

- Citer une autre note avec `[[identifiant]]`, éventuellement `[[identifiant|libellé]]`
  ou `[[identifiant#Section]]`.
- Les mentions dans le code inline et les blocs clôturés (``` ou ~~~) sont ignorées : on
  peut documenter la syntaxe sans créer de faux liens.
- `related` dans le frontmatter déclare une parenté forte ; les mentions du corps racontent
  la relation. Les deux alimentent le même réseau.

## Ce qu'on évite

- Les secrets et données personnelles.
- Les transcripts de chat, les journaux de commandes bruts.
- Les doublons : chercher avant d'écrire (`rg --hidden -i "mot" .agent/memory/`).
- Les notes périmées laissées en `stable` : les passer en `deprecated` ou les déplacer
  dans `04_Archive`.

Voir aussi [[memory-taxonomy]] et [[agent-workflow]].
