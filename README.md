# LF-CLOUD

Mémoire partagée des agents IA du projet : des notes Markdown versionnées, reliées par des
mentions `[[identifiant]]`, et une carte interactive du réseau.

Tout le dispositif — mémoire, outillage, interface — vit dans [`.agent/`](.agent/).
La racine ne garde que les points d'entrée vers la mémoire.

## Démarrage

```bash
npm --prefix .agent install   # une fois
npm --prefix .agent run dev   # indexe puis ouvre http://localhost:3000
```

## Commandes

```bash
npm --prefix .agent run memory:check   # valide la mémoire
npm --prefix .agent run memory:index   # régénère INDEX.md et le graphe
npm --prefix .agent run build          # typecheck + build statique
npm --prefix .agent run memory:new -- --title "Titre" --type note --category 99_Inbox
```

Depuis `.agent/`, les mêmes commandes s'écrivent sans `--prefix .agent`.

## Entrées

- [`AGENTS.md`](AGENTS.md) — protocole commun à tous les agents ;
- [`.agent/README.md`](.agent/README.md) — présentation du dispositif ;
- [`.agent/memory/INDEX.md`](.agent/memory/INDEX.md) — catalogue des notes ;
- [`.agent/memory/README.md`](.agent/memory/README.md) — contrat de la mémoire ;
- [`.agent/memory/SCHEMA.md`](.agent/memory/SCHEMA.md) — format d'une note.
