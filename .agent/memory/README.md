# Mémoire du projet — contrat

La mémoire de LF-CLOUD est un ensemble de notes Markdown versionnées dans ce dossier.
C'est **l'unique mémoire partagée** entre les agents IA (Claude, Codex, Cursor, Buffy…) et
les humains qui travaillent sur le projet.

Elle est volontairement simple : des fichiers, des liens explicites, quelques métadonnées,
et un outil de validation. Aucun service, aucune base de données, aucun format propriétaire.

## Pourquoi

Un agent repart de zéro à chaque conversation. Sans mémoire commune, les décisions sont
réexpliquées, contredites ou perdues, et chaque outil se construit sa propre vérité. Ici,
tout ce qui doit survivre à une conversation est écrit, daté, relié et versionné avec le
code.

## Règles fondatrices

1. **Une seule mémoire.** Ne pas dupliquer le contexte dans un outil qui enferme les
   données. Tout ce qui compte vient ici.
2. **Le code reste la vérité.** Une note explique le pourquoi et le contexte ; en cas de
   doute sur le comportement réel, vérifier le code, puis corriger la note.
3. **Des notes atomiques.** Une note = un sujet. Au-delà de 200 lignes, découper.
4. **Des liens explicites.** Une note cite les autres avec `[[identifiant]]`. Les liens sont
   vérifiés automatiquement.
5. **Pas de secrets.** Jamais de jetons, mots de passe, données personnelles ou extraits de
   `.env` dans la mémoire.
6. **Lisible sans outil.** Un éditeur, `cat` ou `rg` suffit à exploiter la mémoire.

## Structure

```text
.agent/memory/
├── INDEX.md              # index généré, point d'entrée des agents
├── README.md             # ce contrat
├── SCHEMA.md             # format exact d'une note
├── templates/            # modèles utilisés par `memory:new`
├── 00_Meta/              # le système de mémoire lui-même
├── 01_Architecture/      # décisions et vues d'ensemble techniques
├── 02_Features/          # comportement du produit
├── 03_Project_Mgmt/      # périmètre, jalons, priorités
├── 04_Archive/           # notes obsolètes conservées
├── 05_Dev_Notes/         # pièges, procédures, apprentissages
└── 99_Inbox/             # capture rapide à trier
```

Les catégories sont déclarées dans `.agent/memory.config.json` (identifiant, libellé, description,
couleur). Un dossier de catégorie peut contenir des sous-dossiers ; la catégorie reste le
premier niveau. Les identifiants de notes sont uniques dans **toute** la mémoire.

## Une note

Le format complet est décrit dans [SCHEMA.md](./SCHEMA.md). En résumé :

```markdown
---
title: Facturation Stripe
type: feature
status: active
tags: [paiement, stripe]
created: 2026-12-05
updated: 2026-12-05
summary: Ce que fait la facturation, et ses limites.
related: [adr-0001-shared-markdown-memory]
---

# Facturation Stripe

## Contexte

…

## Comportement attendu

…

## Liens

Voir [[api-publique-v1]] et [[limites-de-plan]].
```

Champs requis : `title`, `type`, `status`, `created`, `updated`.

## Mentions

| Syntaxe | Effet |
| --- | --- |
| `[[identifiant]]` | Mention simple |
| `[[identifiant\|libellé]]` | Mention avec un libellé affiché |
| `[[identifiant#Section]]` | Cible une section précise de la note |
| `related: [identifiant]` | Parenté déclarée dans le frontmatter |

- L'identifiant est le nom du fichier sans `.md`, en kebab-case, unique.
- Les mentions dans le code inline et les blocs clôturés (``` ou ~~~) sont ignorées, ce
  qui permet de documenter la syntaxe sans créer de faux liens.
- Une mention qui ne résout rien est une **erreur** de validation, avec une suggestion.
- Les mentions forment le réseau affiché par l'interface (voir `npm --prefix .agent run dev`).

## Types et statuts

Types : `note`, `meta`, `architecture`, `feature`, `decision`, `task`, `dev-note`, `archive`.
Statuts : `draft`, `active`, `stable`, `deprecated`, `archived`.

Un type décrit la nature du contenu ; un statut décrit sa fiabilité. Les couleurs de
l'interface viennent de `.agent/memory.config.json`, jamais des notes.

## Protocole pour les agents

Le protocole complet est la note [[agent-workflow]] ; les conventions d'écriture sont dans
[[note-conventions]]. Version courte :

1. Lire `.agent/memory/INDEX.md`, puis les notes des catégories concernées.
2. Chercher (`rg --hidden -i "motif" .agent/memory/`) avant d'écrire, pour ne pas dupliquer.
3. Créer ou mettre à jour une note si une décision, un comportement ou un piège durable
   apparaît. Toujours relier la note à au moins une note existante.
4. Lancer `npm --prefix .agent run memory:check` et corriger les erreurs.
5. Lancer `npm --prefix .agent run memory:index` (ou `npm --prefix .agent run dev`, qui le fait au démarrage).

## Commandes

| Commande | Effet |
| --- | --- |
| `npm --prefix .agent run memory:index` | Reconstruit `.agent/memory/INDEX.md` et `.agent/public/graph.json` |
| `npm --prefix .agent run memory:check` | Valide sans écrire ; sort en erreur s'il reste des erreurs |
| `npm --prefix .agent run memory:new -- --title "…"` | Crée une note depuis un modèle |
| `npm --prefix .agent run dev` | Indexe puis ouvre l'interface de visualisation |

Options de `memory:new` : `--type`, `--category`, `--status`, `--tags a,b`, `--summary`,
`--id`. Voir `npm --prefix .agent run memory:new -- --help`.

## Ce qui est généré

- `.agent/memory/INDEX.md` — catalogue lisible par les agents (ne pas éditer).
- `.agent/public/graph.json` — données de l'interface (ignoré par Git, reconstruit à la demande).

Les notes ne sont jamais réécrites par l'outillage : `memory:new` en crée une à partir d'un
modèle, puis c'est à vous (ou à un agent) de l'éditer.

## Ce que la mémoire n'est pas

- un journal de conversation ou un historique de commandes ;
- une documentation d'API exhaustive (le code et ses types restent la référence) ;
- un espace de stockage de fichiers, de secrets ou de données personnelles ;
- un substitut aux revues de code et aux tests.

## État actuel

Le socle est en place ; la mémoire ne contient pour l'instant que les notes qui documentent
son fonctionnement. Elle se remplira au fil des décisions et des chantiers, sans changement
d'outillage.
