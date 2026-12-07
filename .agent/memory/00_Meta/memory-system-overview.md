---
title: Vue d'ensemble de la mémoire du projet
type: meta
status: stable
tags: [memoire, agents, conventions]
created: 2026-12-05
updated: 2026-12-05
summary: Une mémoire unique, versionnée dans Git, que tous les agents IA lisent et alimentent.
related: [memory-taxonomy, memory-tooling]
---

# Vue d'ensemble de la mémoire du projet

La mémoire du projet est un ensemble de notes Markdown versionnées dans `.agent/memory/`.
Elle sert de contexte partagé à **tous** les agents IA (Claude, Cursor, Codex, Buffy…)
et aux humains qui travaillent sur LF-CLOUD.

## Principes

1. **Une seule source de vérité.** Pas de mémoire parallèle dans un outil propriétaire :
   tout ce qui doit survivre à une conversation vit dans `.agent/memory/`, donc dans Git.
2. **Des notes atomiques.** Une note = une idée, une décision, une fonctionnalité ou un
   piège. Si une note couvre deux sujets, elle devient deux notes reliées.
3. **Des mentions explicites.** On cite une note avec `[[identifiant]]` ; le lien est
   vérifié automatiquement par l'outillage (voir [[memory-tooling]]).
4. **Lisible sans outil.** Un `cat`, un `grep` ou l'éditeur suffisent. Aucun format binaire,
   aucune base de données, aucun service à lancer.
5. **Le code reste la vérité.** La mémoire explique le *pourquoi* et le contexte ; en cas de
   doute sur le comportement réel, vérifier le code, puis corriger la note.

## Ce que la mémoire contient

- les décisions techniques et leurs raisons (voir [[memory-taxonomy]]) ;
- le comportement attendu des fonctionnalités ;
- les conventions et procédures, dont [[note-conventions]] et [[agent-workflow]] ;
- les pièges rencontrés et les solutions.

## Ce qu'elle ne contient pas

- des secrets, jetons ou identifiants ;
- des transcriptions de conversations ou des journaux de commandes ;
- des copies massives de code : pointer vers le fichier concerné.

## Entrées

| Fichier | Rôle |
| --- | --- |
| `.agent/memory/INDEX.md` | Index généré de toutes les notes (à lire en premier) |
| `.agent/memory/README.md` | Contrat du système de mémoire |
| `.agent/memory/SCHEMA.md` | Format exact d'une note |
| `.agent/memory/05_Dev_Notes` | Pièges et procédures |
| `npm --prefix .agent run dev` | Interface de visualisation du réseau |

## État actuel

Le socle est en place, mais la mémoire est volontairement presque vide : seules les notes
qui documentent le système existent. Les notes de projet s'ajoutent au fil de l'eau, avec
`npm --prefix .agent run memory:new` (voir [[agent-workflow]]).
