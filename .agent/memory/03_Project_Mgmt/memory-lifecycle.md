---
title: Cycle de vie et triage de la mémoire
type: task
status: active
tags: [process, triage, archive]
created: 2026-12-05
updated: 2026-12-05
summary: Routine de tri de l'Inbox et de vieillissement des notes.
related: [memory-system-overview, note-conventions]
---

# Cycle de vie et triage de la mémoire

Une mémoire sans entretien devient un dépotoir. Cette note décrit la routine minimale.

## Cycle de vie

1. **Capture** — toute idée arrive dans `99_Inbox`, en `draft`, sans être parfaite.
2. **Triage** — la note rejoint une catégorie définitive, gagne ses liens et un statut.
3. **Maturation** — `active` pendant que le sujet bouge, `stable` quand il est fiable.
4. **Retrait** — `deprecated` puis déplacement dans `04_Archive` quand le sujet meurt.

## Routine

- À chaque session : vider l'Inbox ou laisser une note explicite sur ce qui reste à trier.
- Avant une décision structurante : vérifier qu'aucune note ne la contredit.
- À chaque fin de chantier : mettre à jour les notes touchées, pas seulement le code.
- Une fois par mois : lancer `npm --prefix .agent run memory:check`, traiter les orphelines, archiver les
  notes `deprecated`.

## Critères de fini

- [ ] `npm --prefix .agent run memory:check` sans erreur.
- [ ] Chaque note de l'Inbox a une catégorie ou une date de triage.
- [ ] Les hubs du graphe pointent vers des notes à jour.

Voir [[note-conventions]] pour le format et [[memory-system-overview]] pour les principes.
