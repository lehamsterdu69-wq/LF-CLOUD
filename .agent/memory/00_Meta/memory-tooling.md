---
title: Outillage de la mémoire
type: meta
status: stable
tags: [memoire, outillage, validation]
created: 2026-12-05
updated: 2026-12-07
summary: Commandes, fichiers générés et règles de validation du système de mémoire.
related: [memory-system-overview, graph-interface]
---

# Outillage de la mémoire

L'outillage tient en quelques scripts Node sans dépendance, dans `.agent/tools/memory/`.

## Commandes

| Commande | Effet |
| --- | --- |
| `npm --prefix .agent run memory:index` | Reconstruit `.agent/memory/INDEX.md` et `.agent/public/graph.json` |
| `npm --prefix .agent run memory:check` | Valide la mémoire sans écrire ; code de sortie 1 si erreur |
| `npm --prefix .agent run memory:new -- --title "…"` | Crée une note depuis un modèle |
| `npm --prefix .agent run dev` | Indexe puis lance l'interface de visualisation |

## Ce que vérifie `memory:check`

- frontmatter présent et parsable ;
- champs requis : `title`, `type`, `status`, `created`, `updated` ;
- identifiants uniques et en kebab-case ;
- mentions `[[…]]` et références `related` résolues (sinon : erreur, avec suggestion) ;
- sections citées via `[[note#Section]]` existantes ;
- `updated` postérieur à `created` ;
- notes orphelines, notes trop longues, corps vide.

Les erreurs bloquent une intégration sérieuse ; les avertissements sont affichés dans
l'index et dans le panneau « santé » de l'interface (voir [[graph-interface]]).

## Fichiers générés

Ne pas éditer à la main :

- `.agent/memory/INDEX.md` — index Markdown pour les agents ;
- `.agent/public/graph.json` — nœuds et liens consommés par l'interface.

Ils sont reconstruits à chaque `memory:index` et ignorés par Git pour le graphe.

## Ajouter une note

```bash
npm --prefix .agent run memory:new -- --title "Facturation Stripe" --type feature --category 02_Features \
  --tags paiement,stripe --summary "Ce que fait la facturation, et ses limites."
```

Le script choisit l'identifiant, remplit les dates, applique le modèle du type et vérifie
immédiatement la note créée. Le protocole complet est dans [[agent-workflow]].
