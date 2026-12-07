# LF-CLOUD

Mémoire partagée du projet et carte interactive du réseau de notes.

## En bref

- **Une mémoire unique** pour tous les agents IA et tous les humains : des notes Markdown
  versionnées dans [`.agent/memory/`](.agent/memory/), reliées par des mentions `[[identifiant]]`.
- **Un outil de validation et d'indexation** sans dépendance
  ([`.agent/tools/memory/`](.agent/tools/memory/)), qui produit
  [`.agent/memory/INDEX.md`](.agent/memory/INDEX.md) et les données du graphe.
- **Une interface** ([`src/`](src/)) qui dessine la mémoire comme un réseau force-directed :
  catégories, types, mentions croisées, recherche et panneau de détail.

La mémoire est volontairement **peu remplie** pour l'instant : seules les notes qui
documentent le système existent. Le socle est prêt à recevoir les notes de projet.

## Démarrage

```bash
npm install
npm run dev
```

`npm run dev` régénère l'index puis lance l'interface sur <http://localhost:3000>.

```bash
npm run memory:check   # valide la mémoire (code de sortie 1 en cas d'erreur)
npm run memory:index   # régénère .agent/memory/INDEX.md et public/graph.json
npm run build          # vérifie les types et construit l'interface statique
```

## Utiliser la mémoire

Créer une note :

```bash
npm run memory:new -- --title "Facturation Stripe" --type feature --category 02_Features \
  --tags paiement,stripe --summary "Ce que fait la facturation, et ses limites."
```

Une note ressemble à ceci :

```markdown
---
title: Facturation Stripe
type: feature
status: active
tags: [paiement, stripe]
created: 2026-12-05
updated: 2026-12-05
summary: Ce que fait la facturation, et ses limites.
related: [api-publique-v1]
---

# Facturation Stripe

## Contexte

…

## Liens

Voir [[limites-de-plan]].
```

Les catégories sont des dossiers : `00_Meta`, `01_Architecture`, `02_Features`,
`03_Project_Mgmt`, `04_Archive`, `05_Dev_Notes`, `99_Inbox`. La taxonomie, les types et les
couleurs sont déclarés dans [`.agent/memory.config.json`](.agent/memory.config.json).

Pour tout agent : lire [`AGENTS.md`](AGENTS.md), le contrat complet dans
[`.agent/memory/README.md`](.agent/memory/README.md), et le format exact dans
[`.agent/memory/SCHEMA.md`](.agent/memory/SCHEMA.md).

## L'interface

- réseau force-directed : taille des nœuds selon les connexions, clusters par catégorie ;
- panneau latéral : catégories avec leur nombre de notes, types présents, filtre au clic ;
- recherche plein texte (titre, identifiant, tags, résumé), coloration par type ou par
  catégorie ;
- survol : mise en évidence du voisinage ; clic : détail de la note, liens sortants et
  entrants ;
- zoom, déplacement, épinglage des nœuds, ajustement automatique de la vue ;
- panneau « santé » : erreurs, avertissements, notes orphelines.

## Structure

```text
.
├── AGENTS.md                  # instructions pour tous les agents IA
├── CLAUDE.md                  # pointe vers AGENTS.md
├── .agent/
│   ├── memory.config.json     # catégories, types, statuts, couleurs
│   ├── memory/
│   │   ├── INDEX.md           # index généré (point d'entrée des agents)
│   │   ├── README.md          # contrat de la mémoire
│   │   ├── SCHEMA.md          # format d'une note
│   │   ├── templates/         # modèles de notes
│   │   └── <Catégories>/      # les notes, par catégorie
│   └── tools/memory/          # indexeur, validateur, CLI de création
├── src/                       # interface React + d3-force
└── public/graph.json          # données générées pour l'interface
```

## Fonctionnement

1. Les notes sont lues par `.agent/tools/memory/index.mjs` : frontmatter YAML, mentions `[[…]]`,
   liens `related`.
2. L'indexeur résout les liens, signale les incohérences (liens cassés, doublons, notes
   orphelines, dates, champs manquants), puis écrit `.agent/memory/INDEX.md` et
   `public/graph.json`.
3. L'interface ne lit jamais les fichiers Markdown : elle consomme le graphe généré.
4. `npm run dev` et `npm run build` régénèrent l'index automatiquement.

## Limites connues

- L'interface n'édite pas les notes : elles se modifient dans l'éditeur ou via les agents.
- Le rendu SVG reste confortable jusqu'à quelques centaines de notes ; au-delà, prévoir un
  rendu canvas.
- Pas d'authentification ni de base de données : la mémoire est le dépôt Git.
