# Instructions pour les agents IA

Ce dépôt contient **une mémoire partagée unique** pour tous les agents et tous les humains :
le dossier `.agent/memory/`. Elle est versionnée avec le code. Le protocole complet est dans
[`.agent/memory/README.md`](.agent/memory/README.md), le format d'une note dans
[`.agent/memory/SCHEMA.md`](.agent/memory/SCHEMA.md).

Tout le dispositif — mémoire, outillage, interface — vit dans `.agent/` : la racine ne garde
que les points d'entrée. L'outillage s'exécute depuis la racine avec `npm --prefix .agent run <script>`.

## Avant toute tâche

Skills disponibles : [`.agent/skills/`](.agent/skills/) (sept frameworks marketing et vente).

1. Lire [`.agent/memory/INDEX.md`](.agent/memory/INDEX.md) : c'est le catalogue de toutes les notes.
2. Ouvrir les notes pertinentes (priorité à `01_Architecture` et `02_Features`, puis
   `05_Dev_Notes` et `03_Project_Mgmt`).
3. Chercher les mots-clés dans la mémoire : `rg --hidden -i "motif" .agent/memory/`.
4. Vérifier dans le code ce que la mémoire affirme : une note peut être en retard. Le code
   reste la source de vérité du comportement.

## Pendant le travail

Écrire ou mettre à jour une note quand une information durable apparaît :

- décision prise → type `decision` (contexte, alternatives, conséquences) ;
- comportement clarifié → type `feature` ;
- piège rencontré → type `dev-note` ;
- convention ou règle → type `meta` ;
- travail à faire → type `task`.

Ne pas écrire : ce qui est déjà dans une note, ce qui se lit dans le code, une supposition,
un transcript de conversation, un secret ou une donnée personnelle.

Créer une note :

```bash
npm --prefix .agent run memory:new -- --title "Titre clair" --type decision --category 01_Architecture \
  --tags sujet,contexte --summary "Résumé sur une ligne."
```

Règles d'écriture :

- identifier la note par son nom de fichier en kebab-case (unique dans toute la mémoire) ;
- relier la note à au moins une note existante avec `[[identifiant]]` ;
- mettre à jour `updated` à chaque modification de fond ;
- garder 20 à 120 lignes, une seule idée par note ;
- ne pas renommer un identifiant sans corriger toutes les mentions ;
- ne pas éditer `.agent/memory/INDEX.md` ni `.agent/public/graph.json` (générés).

## Après le travail

```bash
npm --prefix .agent run memory:check   # doit sortir sans erreur
npm --prefix .agent run memory:index   # régénère INDEX.md et les données du graphe
```

`npm --prefix .agent run dev` indexe puis ouvre l'interface de visualisation du réseau.

## Limites

- Ne pas créer une mémoire parallèle dans un outil propriétaire : tout ce qui doit survivre
  vient dans `.agent/memory/`.
- Ne pas modifier la taxonomie (`.agent/memory.config.json`) sans raison explicite.
- En cas de conflit sur une note, préserver le contenu existant et compléter ; ne pas
  réécrire une note d'un autre agent sans motif.
