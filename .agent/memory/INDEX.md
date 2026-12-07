<!-- Fichier généré par `npm --prefix .agent run memory:index`. Ne pas éditer à la main. -->

# Mémoire du projet — index

> Point d'entrée unique de la mémoire partagée. Une note = un fichier Markdown dans `.agent/memory/`,
> identifiable par son nom de fichier sans `.md` et citable avec `[[identifiant]]`.
>
> Conventions : [README.md](./README.md) · schéma : [SCHEMA.md](./SCHEMA.md) ·
> graphe : `npm --prefix .agent run dev` (interface de visualisation).
>
> 17 notes · 44 mentions · 32 référence(s) liée(s) · 51 liens uniques · 0 lien(s) cassé(s) · 0 orpheline(s)

## 00_Meta — Meta (5)

_Le système de mémoire lui-même : conventions, outillage, gouvernance._

| Note | Titre | Type | Statut | Mise à jour | Liens |
| --- | --- | --- | --- | --- | --- |
| [[note-conventions]] | Conventions d'écriture d'une note | Meta | Stable | 2026-12-05 | 5 |
| [[graph-interface]] | Interface du réseau de mémoire | Meta | Stable | 2026-12-07 | 4 |
| [[memory-tooling]] | Outillage de la mémoire | Meta | Stable | 2026-12-07 | 5 |
| [[memory-system-overview]] | Vue d'ensemble de la mémoire du projet | Meta | Stable | 2026-12-05 | 7 |
| [[agent-workflow]] | Workflow des agents IA | Meta | Stable | 2026-12-05 | 5 |

## 01_Architecture — Architecture (4)

_Décisions techniques, vue d'ensemble, contrats entre composants._

| Note | Titre | Type | Statut | Mise à jour | Liens |
| --- | --- | --- | --- | --- | --- |
| [[adr-0001-shared-markdown-memory]] | ADR 0001 — Une mémoire Markdown partagée plutôt qu'un outil propriétaire | Décision | Stable | 2026-12-05 | 5 |
| [[domaine-et-depots]] | Domaine, dépôts et hébergement | Décision | Active | 2026-12-07 | 5 |
| [[publication-github-pages]] | Publication de la visualisation sur GitHub Pages | Décision | Active | 2026-12-07 | 3 |
| [[memory-taxonomy]] | Taxonomie de la mémoire | Architecture | Stable | 2026-12-05 | 3 |

## 02_Features — Features (2)

_Une note par fonctionnalité : comportement attendu, règles, cas limites._

| Note | Titre | Type | Statut | Mise à jour | Liens |
| --- | --- | --- | --- | --- | --- |
| [[offre-et-tarifs]] | Offre et tarifs | Feature | Brouillon | 2026-12-07 | 6 |
| [[site-vitrine]] | Site vitrine et identité | Feature | Brouillon | 2026-12-07 | 4 |

## 03_Project_Mgmt — Project Mgmt (6)

_Périmètre, jalons, décisions d'organisation, priorités._

| Note | Titre | Type | Statut | Mise à jour | Liens |
| --- | --- | --- | --- | --- | --- |
| [[cadre-juridique]] | Cadre juridique | Note | Brouillon | 2026-12-07 | 4 |
| [[clients-cibles]] | Clients cibles | Note | Brouillon | 2026-12-07 | 3 |
| [[memory-lifecycle]] | Cycle de vie et triage de la mémoire | Tâche | Active | 2026-12-05 | 2 |
| [[equipe-et-roles]] | Équipe et rôles | Note | Active | 2026-12-07 | 2 |
| [[lfcloud-vue-ensemble]] | LF Cloud, vue d'ensemble | Note | Active | 2026-12-07 | 8 |
| [[taches-lancement]] | Tâches de lancement | Tâche | Active | 2026-12-07 | 5 |

## 04_Archive — Archive (0)

_Notes obsolètes mais conservées pour l'histoire du projet._

_Aucune note pour le moment._

## 05_Dev_Notes — Dev Notes (0)

_Apprentissages terrain : pièges, commandes, procédures de debug._

_Aucune note pour le moment._

## 99_Inbox — Inbox (0)

_Capture rapide à trier : brouillons, questions ouvertes, idées._

_Aucune note pour le moment._

## Notes les plus connectées

- [[lfcloud-vue-ensemble]] — 8 connexion(s) · Point d'entrée : ce que fait LF Cloud et où trouver chaque sujet.
- [[memory-system-overview]] — 7 connexion(s) · Une mémoire unique, versionnée dans Git, que tous les agents IA lisent et alimentent.
- [[offre-et-tarifs]] — 6 connexion(s) · Parcours client et prix envisagés pour la prestation IA, l'IA locale et les sites.
- [[note-conventions]] — 5 connexion(s) · Nommage, métadonnées, taille et ton des notes de mémoire.
- [[memory-tooling]] — 5 connexion(s) · Commandes, fichiers générés et règles de validation du système de mémoire.

## Santé de la mémoire

- Aucun problème détecté.

## Ajouter une note

```bash
npm --prefix .agent run memory:new -- --title "Titre de la note" --type decision --category 01_Architecture
npm --prefix .agent run memory:index
```

Modèle minimal :

```markdown
---
title: Titre de la note
type: note
status: draft
created: 2026-01-31
updated: 2026-01-31
tags: [sujet]
related: []
---

Corps de la note, avec des mentions [[autre-note]].
```

_Ce fichier est régénéré à chaque `npm --prefix .agent run memory:index` ; toute édition manuelle sera perdue._

