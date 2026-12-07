# Schéma d'une note de mémoire

Ce document est la référence de format. Il est exclu de l'index (comme `README.md` et
`INDEX.md`) : ce ne sont pas des notes de mémoire.

## Emplacement et identifiant

```text
.agent/memory/<Catégorie>/<identifiant>.md
```

- `<Catégorie>` doit être un dossier déclaré dans `.agent/memory.config.json`.
- `<identifiant>` est le nom du fichier sans `.md` : `kebab-case`, sans accents, 60
  caractères recommandés (avertissement au-delà), unique dans toute la mémoire.
- Les sous-dossiers sont autorisés pour s'organiser ; la catégorie reste le premier niveau.
- Un fichier dont le nom commence par `_` ou `.` est ignoré, ainsi que `README.md`,
  `SCHEMA.md`, `INDEX.md` et le dossier `templates/`.

## Frontmatter

Bloc YAML en tête de fichier, délimité par deux lignes `---`.

| Champ | Requis | Type | Description |
| --- | --- | --- | --- |
| `title` | oui | texte | Titre lisible, idéalement identique au `# Titre` du corps |
| `type` | oui | énumération | `note`, `meta`, `architecture`, `feature`, `decision`, `task`, `dev-note`, `archive` |
| `status` | oui | énumération | `draft`, `active`, `stable`, `deprecated`, `archived` |
| `created` | oui | date `AAAA-MM-JJ` | Date de création |
| `updated` | oui | date `AAAA-MM-JJ` | Date de la dernière modification de fond |
| `tags` | non | liste de textes | Mots-clés libres, en minuscules par convention |
| `related` | non | liste d'identifiants | Parenté forte avec d'autres notes |
| `summary` | non | texte sur une ligne | Résumé affiché dans l'index et l'interface |
| `author` | non | texte | Auteur ou agent à l'origine de la note |

Le parseur YAML est volontairement minimal : scalaires, tableaux inline `[a, b]` et listes à
puces. Les valeurs contenant `:` ou `#` doivent être entre guillemets doubles.

### Exemple minimal

```yaml
---
title: Première note
type: note
status: draft
created: 2026-12-05
updated: 2026-12-05
---
```

### Exemple complet

```yaml
---
title: "ADR 0002 — Cache partagé entre workers"
type: decision
status: stable
tags: [architecture, cache, performance]
created: 2026-12-05
updated: 2026-12-05
summary: Un cache mémoire par isolate, avec une clé préfixée par environnement.
related: [adr-0001-shared-markdown-memory, graphe-de-dependances]
author: buffy
---
```

Le champ `author` est indicatif : il ne remplace pas l'historique Git.

## Corps

- Commencer par `# <title>`.
- Structurer avec des titres `##` courts : Contexte, Décision, Conséquences, Liens.
- Écrire au présent et expliquer le pourquoi, pas seulement le quoi.
- Citer les fichiers du dépôt par leur chemin, sans recopier de blocs de code volumineux.
- Viser 20 à 120 lignes, 200 maximum (l'indexeur avertit au-delà).

## Mentions

```markdown
Voir [[api-publique-v1]] pour le contrat.
Voir [[api-publique-v1|le contrat de l'API]] pour un libellé différent.
Voir [[api-publique-v1#Erreurs]] pour une section précise.
```

Dans le frontmatter :

```yaml
related: [api-publique-v1, adr-0002-cache-partage]
```

Règles :

- les mentions dans les blocs de code (``` ou ~~~) et dans le code inline ne sont pas
  interprétées ;
- une mention vers un identifiant inconnu est signalée comme **erreur** ;
- une mention vers une section inexistante est signalée comme **avertissement** ;
- une note qui se mentionne elle-même est signalée comme **avertissement** et ignorée ;
- `related` doit référencer des notes existantes.

## Validation

`npm --prefix .agent run memory:check` vérifie :

| Règle | Gravité |
| --- | --- |
| Frontmatter présent et parsable | erreur |
| `title`, `type`, `status`, `created`, `updated` présents | erreur |
| Dates valides (`AAAA-MM-JJ`) | erreur |
| Identifiant unique dans toute la mémoire | erreur |
| Mention ou `related` non résolu | erreur |
| Identifiant ou nom de fichier hors kebab-case | avertissement |
| Type ou statut inconnu | avertissement |
| `updated` antérieur à `created` | avertissement |
| Section citée inexistante | avertissement |
| Note sans aucun lien (hors `99_Inbox` et `04_Archive`) | avertissement |
| Corps presque vide | avertissement |
| Note de plus de 200 lignes | avertissement |

Les erreurs doivent être corrigées avant de considérer le travail terminé. Les
avertissements sont visibles dans `.agent/memory/INDEX.md` et dans le panneau « santé » de
l'interface.

## Modèles

`.agent/memory/templates/` contient les modèles utilisés par `npm --prefix .agent run memory:new` :

- `note.md` (modèle par défaut), `decision.md`, `feature.md`, `dev-note.md` ;
- les autres types retombent sur `note.md`.

Les variables disponibles dans un modèle : `{{title}}`, `{{title_yaml}}`, `{{type}}`,
`{{status}}`, `{{category}}`, `{{date}}`, `{{tags}}`, `{{tags_yaml}}`, `{{summary_yaml}}`.
Le dossier `templates/` est ignoré par l'indexeur.

## Fichiers générés

- `.agent/memory/INDEX.md` : catalogue de toutes les notes, régénéré par `npm --prefix .agent run memory:index`.
- `.agent/public/graph.json` : nœuds et liens consommés par l'interface.

Ne pas les éditer à la main.
