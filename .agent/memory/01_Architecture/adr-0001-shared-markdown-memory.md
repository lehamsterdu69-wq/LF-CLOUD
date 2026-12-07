---
title: "ADR 0001 — Une mémoire Markdown partagée plutôt qu'un outil propriétaire"
type: decision
status: stable
tags: [memoire, architecture, adr]
created: 2026-12-05
updated: 2026-12-05
summary: La mémoire du projet est un dossier de notes Markdown versionné, pas une base ni un SaaS.
related: [memory-system-overview, memory-taxonomy]
---

# ADR 0001 — Une mémoire Markdown partagée

## Contexte

Plusieurs agents IA et plusieurs humains travaillent sur LF-CLOUD. Chaque outil a ses
propres mécanismes de contexte (fichiers d'instructions, historiques de chat, mémoires
propriétaires), ce qui produit des vérités divergentes et des décisions perdues.

Il fallait un socle commun : lisible par tous les agents, versionné avec le code, sans
service à maintenir, et assez structuré pour être validé automatiquement.

## Décision

La mémoire du projet est un ensemble de fichiers Markdown dans `.agent/memory/`, versionnés dans
le dépôt Git, reliés par des mentions `[[identifiant]]`, et indexés par un petit outil Node
sans dépendance (voir [[memory-tooling]]).

Chaque note porte des métadonnées YAML (type, statut, tags, dates) ; chaque catégorie est un
dossier déclaré dans `.agent/memory.config.json` (voir [[memory-taxonomy]]).

## Alternatives envisagées

- **Base de données ou wiki interne** : recherche puissante, mais nécessite un service, une
  authentification et une synchronisation avec le dépôt ; les agents y accèdent mal.
- **Mémoire propriétaire d'un outil** : confortable pour un agent, mais enferme le contexte
  et exclut les autres outils.
- **Notes libres sans schéma** : zéro friction, mais liens cassés, doublons et index
  impossibles à maintenir.

## Conséquences

Positives :

- une seule source de vérité, revue et versionnée comme du code ;
- n'importe quel agent sait lire, chercher et écrire avec des outils standards ;
- le réseau est visualisable et les incohérences sont détectées automatiquement.

Négatives / à surveiller :

- la qualité dépend de la discipline d'écriture (voir [[note-conventions]]) ;
- les conflits Git sont possibles si deux agents écrivent la même note en parallèle ;
- pas d'édition collaborative en temps réel : Git reste le mécanisme de coordination.

## Suivi

Réévaluer si la mémoire dépasse quelques milliers de notes ou si la recherche plein texte
devient le point de friction principal.
