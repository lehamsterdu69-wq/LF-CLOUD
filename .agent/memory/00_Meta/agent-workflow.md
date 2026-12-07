---
title: Workflow des agents IA
type: meta
status: stable
tags: [agents, workflow, memoire]
created: 2026-12-05
updated: 2026-12-05
summary: Le protocole en cinq temps que suit tout agent qui travaille sur le projet.
related: [memory-system-overview, note-conventions]
---

# Workflow des agents IA

Ce protocole s'applique à tout agent, quel que soit l'outil. Il est volontairement court :
la mémoire n'est utile que si elle est lue et écrite sans friction.

## 1. Lire avant d'agir

1. Lire `.agent/memory/INDEX.md` pour connaître les notes existantes.
2. Ouvrir les notes des catégories concernées par la tâche, en priorité
   `01_Architecture` et `02_Features`.
3. Chercher les mots-clés : `rg --hidden -i "paiement|stripe" .agent/memory/`.
4. Vérifier dans le code ce que la mémoire affirme : une note peut être en retard.

## 2. Écrire pendant le travail

Créer ou mettre à jour une note quand :

- une décision est prise (type `decision`) ;
- un comportement est clarifié (type `feature`) ;
- un piège coûte du temps (type `dev-note`) ;
- une convention change (type `meta`).

Ne pas écrire : ce qui est déjà dans la note, ce qui se lit directement dans le code,
ou une supposition non vérifiée.

## 3. Relier

- Ajouter au moins une mention `[[identifiant]]` vers une note existante.
- Mettre à jour `updated` et, si besoin, `related`.
- Ne jamais dupliquer une note : compléter l'existante.

## 4. Vérifier

```bash
npm --prefix .agent run memory:check
```

Zéro erreur attendue. Les avertissements (orpheline, note longue, date incohérente) sont à
traiter ou à justifier.

## 5. Mettre à jour l'index

`npm --prefix .agent run memory:index` régénère `.agent/memory/INDEX.md` et les données du graphe. C'est aussi ce
que fait `npm --prefix .agent run dev` au démarrage.

## Raccourcis

```bash
# Créer une note
npm --prefix .agent run memory:new -- --title "Titre" --type decision --category 01_Architecture

# Rechercher
rg --hidden -i "motif" .agent/memory/

# Visualiser le réseau
npm --prefix .agent run dev
```

Le détail des champs est dans [[note-conventions]] ; les commandes et règles de validation
sont dans [[memory-tooling]].
