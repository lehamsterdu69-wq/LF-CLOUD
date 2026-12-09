# Le dispositif `.agent`

Tout ce qui fait vivre la mémoire du projet tient dans ce dossier : les notes, l'outillage
de validation et d'indexation, la taxonomie et l'interface qui dessine le réseau. La racine
du dépôt ne garde que les points d'entrée ([`AGENTS.md`](../AGENTS.md),
[`CLAUDE.md`](../CLAUDE.md), [`README.md`](../README.md)) et `.gitignore`.

## En bref

- **Une mémoire unique** pour tous les agents IA et tous les humains : des notes Markdown
  versionnées dans [`memory/`](memory/), reliées par des mentions `[[identifiant]]`.
- **Un outil de validation et d'indexation** sans dépendance ([`tools/memory/`](tools/memory/)),
  qui produit [`memory/INDEX.md`](memory/INDEX.md) et `public/graph.json`.
- **Une interface** ([`src/`](src/)) qui dessine la mémoire comme un réseau force-directed :
  catégories, types, mentions croisées, recherche et panneau de détail.
- **Des skills pour les agents** : sept frameworks marketing et vente, dans
  [`.agent/skills/`](skills/).

La mémoire est volontairement **peu remplie** pour l'instant : seules les notes qui
documentent le système existent. Le socle est prêt à recevoir les notes de projet.

## Contenu

```text
.agent/
├── README.md              # ce document
├── memory.config.json     # catégories, types, statuts, couleurs
├── memory/                # LA mémoire : notes Markdown versionnées
│   ├── INDEX.md           # index généré (point d'entrée des agents)
│   ├── README.md          # contrat de la mémoire
│   ├── SCHEMA.md          # format d'une note
│   ├── templates/         # modèles de notes
│   └── <Catégories>/      # les notes, par catégorie
├── tools/memory/          # indexeur, validateur, CLI de création
├── src/                   # interface React + d3-force
├── public/                # favicon + graph.json généré
├── index.html             # page de l'interface
├── vite.config.ts         # serveur de développement et build
├── tsconfig.json
├── package.json
└── package-lock.json
```

## Démarrage

Depuis la racine du dépôt :

```bash
npm --prefix .agent install
npm --prefix .agent run dev
```

Ou depuis ce dossier, sans le préfixe :

```bash
cd .agent
npm install
npm run dev
```

`npm run dev` régénère l'index puis lance l'interface sur <http://localhost:3000>.

## Commandes

| Depuis la racine | Depuis `.agent` | Effet |
| --- | --- | --- |
| `npm --prefix .agent run memory:check` | `npm run memory:check` | Valide la mémoire (code de sortie 1 en cas d'erreur) |
| `npm --prefix .agent run memory:index` | `npm run memory:index` | Régénère `memory/INDEX.md` et `public/graph.json` |
| `npm --prefix .agent run memory:new -- --title "…"` | `npm run memory:new -- --title "…"` | Crée une note depuis un modèle |
| `npm --prefix .agent run dev` | `npm run dev` | Indexe puis ouvre l'interface |
| `npm --prefix .agent run build` | `npm run build` | Vérifie les types et construit l'interface statique |

## Utiliser la mémoire

Créer une note :

```bash
npm --prefix .agent run memory:new -- --title "Facturation Stripe" --type feature \
  --category 02_Features --tags paiement,stripe \
  --summary "Ce que fait la facturation, et ses limites."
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
couleurs sont déclarés dans [`memory.config.json`](memory.config.json).

Pour tout agent : lire [`../AGENTS.md`](../AGENTS.md), le contrat complet dans
[`memory/README.md`](memory/README.md), et le format exact dans
[`memory/SCHEMA.md`](memory/SCHEMA.md).

## Publication

Le workflow [`.github/workflows/pages.yml`](../.github/workflows/pages.yml) construit le site à
chaque push sur `main` et le publie sur GitHub Pages :

<https://lehamsterdu69-wq.github.io/LF-CLOUD/>

Le build utilise une base relative (`base: './'` dans `vite.config.ts`), donc le site fonctionne
aussi bien à la racine que sous `/LF-CLOUD/`. Le graphe est régénéré par le `prebuild` : il n'est
pas versionné. Le dépôt étant public, Pages est gratuit : il suffit de l'activer une fois dans
**Settings → Pages → Source : GitHub Actions**. Un workflow ne peut pas le faire, le
`GITHUB_TOKEN` d'Actions ne pouvant pas créer un site Pages.

## L'interface

- réseau force-directed : taille des nœuds selon les connexions, clusters par catégorie ;
- panneau latéral : catégories avec leur nombre de notes, types présents, filtre au clic ;
- recherche plein texte (titre, identifiant, tags, résumé), coloration par type ou par
  catégorie ;
- survol : mise en évidence du voisinage ; clic : détail de la note, liens sortants et
  entrants ;
- zoom, déplacement, épinglage des nœuds, ajustement automatique de la vue ;
- panneau « santé » : erreurs, avertissements, notes orphelines.

## Fonctionnement

1. Les notes sont lues par `tools/memory/index.mjs` : frontmatter YAML, mentions `[[…]]`,
   liens `related`.
2. L'indexeur résout les liens, signale les incohérences (liens cassés, doublons, notes
   orphelines, dates, champs manquants), puis écrit `memory/INDEX.md` et
   `public/graph.json`.
3. L'interface ne lit jamais les fichiers Markdown : elle consomme le graphe généré.
4. `npm run dev` et `npm run build` régénèrent l'index automatiquement.

## Limites connues

- L'interface n'édite pas les notes : elles se modifient dans l'éditeur ou via les agents.
- Le rendu SVG reste confortable jusqu'à quelques centaines de notes ; au-delà, prévoir un
  rendu canvas.
- Pas d'authentification ni de base de données : la mémoire est le dépôt Git.
