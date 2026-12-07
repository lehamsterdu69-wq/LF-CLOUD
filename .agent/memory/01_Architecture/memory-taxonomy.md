---
title: Taxonomie de la mémoire
type: architecture
status: stable
tags: [memoire, categories, typologie]
created: 2026-12-05
updated: 2026-12-05
summary: Sept catégories (dossiers) et huit types de notes, avec des couleurs stables dans l'interface.
related: [memory-system-overview]
---

# Taxonomie de la mémoire

La mémoire est organisée par **dossiers** (catégories) et qualifiée par des **métadonnées**
(types, statuts, tags). Le dossier et le type répondent à deux questions différentes :
« où chercher ? » et « de quel genre de contenu s'agit-il ? ».

## Catégories

| Dossier | Contenu attendu |
| --- | --- |
| `00_Meta` | Le système de mémoire : conventions, outillage, gouvernance |
| `01_Architecture` | Décisions techniques, vue d'ensemble, contrats entre composants |
| `02_Features` | Comportement du produit, une note par fonctionnalité |
| `03_Project_Mgmt` | Périmètre, jalons, priorités, rituels |
| `04_Archive` | Notes obsolètes conservées pour l'historique |
| `05_Dev_Notes` | Pièges, procédures, apprentissages d'implémentation |
| `99_Inbox` | Capture rapide à trier |

Une catégorie = un dossier. On ne crée pas de catégorie sans l'ajouter à
`.agent/memory.config.json` : l'indexeur et l'interface lisent ce fichier (voir
[[memory-system-overview]]).

## Types

| Type | Usage |
| --- | --- |
| `note` | Fait durable, contexte, référence |
| `meta` | Règle ou fait concernant la mémoire elle-même |
| `architecture` | Choix structurant sur les composants |
| `feature` | Comportement visible par l'utilisateur |
| `decision` | Décision actée, alternatives et conséquences |
| `task` | Travail à faire, avec sa définition de fini |
| `dev-note` | Piège ou procédure d'implémentation |
| `archive` | Contenu historique |

## Statuts

`draft` → `active` → `stable`, puis `deprecated` ou `archived`. Une note `draft` peut être
incomplète ; une note `stable` ne doit plus changer sans nouvelle décision.

## Couleurs

Les couleurs sont déclarées dans `.agent/memory.config.json` et réutilisées telles quelles dans
l'interface : par type (par défaut) ou par catégorie. Elles ne sont jamais choisies dans une
note, ce qui garde le réseau lisible.
