<!-- Fichier généré par `npm --prefix .agent run memory:index`. Ne pas éditer à la main. -->

# Mémoire du projet — index

> Point d'entrée unique de la mémoire partagée. Une note = un fichier Markdown dans `.agent/memory/`,
> identifiable par son nom de fichier sans `.md` et citable avec `[[identifiant]]`.
>
> Conventions : [README.md](./README.md) · schéma : [SCHEMA.md](./SCHEMA.md) ·
> graphe : `npm --prefix .agent run dev` (interface de visualisation).
>
> 26 notes · 97 mentions · 68 référence(s) liée(s) · 102 liens uniques · 0 lien(s) cassé(s) · 0 orpheline(s)

## 00_Meta — Meta (5)

_Le système de mémoire lui-même : conventions, outillage, gouvernance._

| Note | Titre | Type | Statut | Mise à jour | Liens |
| --- | --- | --- | --- | --- | --- |
| [[note-conventions]] | Conventions d'écriture d'une note | Meta | Stable | 2026-12-05 | 5 |
| [[graph-interface]] | Interface du réseau de mémoire | Meta | Stable | 2026-12-08 | 4 |
| [[memory-tooling]] | Outillage de la mémoire | Meta | Stable | 2026-12-07 | 5 |
| [[memory-system-overview]] | Vue d'ensemble de la mémoire du projet | Meta | Stable | 2026-12-05 | 7 |
| [[agent-workflow]] | Workflow des agents IA | Meta | Stable | 2026-12-05 | 6 |

## 01_Architecture — Architecture (7)

_Décisions techniques, vue d'ensemble, contrats entre composants._

| Note | Titre | Type | Statut | Mise à jour | Liens |
| --- | --- | --- | --- | --- | --- |
| [[adr-0001-shared-markdown-memory]] | ADR 0001 — Une mémoire Markdown partagée plutôt qu'un outil propriétaire | Décision | Stable | 2026-12-05 | 5 |
| [[domaine-et-depots]] | Domaine et dépôts | Décision | Active | 2026-12-08 | 6 |
| [[hebergement-ovh]] | Hébergement OVH et envoi automatique | Décision | Active | 2026-12-07 | 11 |
| [[publication-github-pages]] | Publication de la visualisation sur GitHub Pages | Décision | Active | 2026-12-08 | 5 |
| [[memory-taxonomy]] | Taxonomie de la mémoire | Architecture | Stable | 2026-12-05 | 3 |
| [[telephonie-voip-ovh]] | Téléphonie VoIP OVH | Décision | Brouillon | 2026-12-08 | 3 |
| [[zone-dns-lfcloud]] | Zone DNS de lfcloud.fr | Architecture | Active | 2026-12-07 | 7 |

## 02_Features — Features (4)

_Une note par fonctionnalité : comportement attendu, règles, cas limites._

| Note | Titre | Type | Statut | Mise à jour | Liens |
| --- | --- | --- | --- | --- | --- |
| [[email-et-formulaire]] | E-mail professionnel et formulaire de contact | Feature | Active | 2026-12-07 | 5 |
| [[offre-et-tarifs]] | Offre et tarifs | Feature | Brouillon | 2026-12-08 | 7 |
| [[referencement-seo]] | Référencement Google (SEO) | Feature | Active | 2026-12-08 | 7 |
| [[site-vitrine]] | Site vitrine et identité | Feature | Active | 2026-12-08 | 10 |

## 03_Project_Mgmt — Project Mgmt (7)

_Périmètre, jalons, décisions d'organisation, priorités._

| Note | Titre | Type | Statut | Mise à jour | Liens |
| --- | --- | --- | --- | --- | --- |
| [[cadre-juridique]] | Cadre juridique | Note | Brouillon | 2026-12-07 | 5 |
| [[clients-cibles]] | Clients cibles | Note | Brouillon | 2026-12-07 | 4 |
| [[memory-lifecycle]] | Cycle de vie et triage de la mémoire | Tâche | Active | 2026-12-05 | 2 |
| [[equipe-et-roles]] | Équipe et rôles | Note | Active | 2026-12-08 | 4 |
| [[journal-2026-12-07]] | Journal du 2026-12-07 : lancement de lfcloud.fr | Note | Active | 2026-12-08 | 7 |
| [[lfcloud-vue-ensemble]] | LF Cloud, vue d'ensemble | Note | Active | 2026-12-07 | 16 |
| [[taches-lancement]] | Tâches de lancement | Tâche | Active | 2026-12-08 | 8 |

## 04_Archive — Archive (0)

_Notes obsolètes mais conservées pour l'histoire du projet._

_Aucune note pour le moment._

## 05_Dev_Notes — Dev Notes (3)

_Apprentissages terrain : pièges, commandes, procédures de debug._

| Note | Titre | Type | Statut | Mise à jour | Liens |
| --- | --- | --- | --- | --- | --- |
| [[agents-navigateur-et-permissions]] | Agents : navigateur, secrets et permissions | Dev note | Active | 2026-12-07 | 3 |
| [[pieges-site-statique]] | Pièges du site (cache, fond animé, dossiers, tests) | Dev note | Active | 2026-12-07 | 4 |
| [[pieges-ovh]] | Pièges OVH (commande, FTP, certificat, espace client) | Dev note | Active | 2026-12-08 | 5 |

## 99_Inbox — Inbox (0)

_Capture rapide à trier : brouillons, questions ouvertes, idées._

_Aucune note pour le moment._

## Notes les plus connectées

- [[lfcloud-vue-ensemble]] — 16 connexion(s) · Point d'entrée : ce que fait LF Cloud, où trouver chaque sujet et l'état actuel.
- [[hebergement-ovh]] — 11 connexion(s) · Le site est servi par l'hébergement OVH gratuit ; un push sur site/ dans le dépôt privé l'envoie en SFTP.
- [[site-vitrine]] — 10 connexion(s) · Structure du site en ligne sur lfcloud.fr, identité visuelle et préférences de design d'Axel.
- [[taches-lancement]] — 8 connexion(s) · Chantiers faits et ouverts avant le lancement.
- [[memory-system-overview]] — 7 connexion(s) · Une mémoire unique, versionnée dans Git, que tous les agents IA lisent et alimentent.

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

