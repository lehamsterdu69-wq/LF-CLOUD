---
title: Publication de la visualisation sur GitHub Pages
type: decision
status: active
tags: [publication, github-pages, interface]
created: 2026-12-07
updated: 2026-12-08
summary: Un workflow GitHub Actions construit l'interface et la publie sur GitHub Pages à chaque push sur main.
related: [graph-interface, memory-tooling]
---

# Publication de la visualisation sur GitHub Pages

## Contexte

L'interface ne vivait que sur un serveur de développement local (`npm run dev`, voir
[[graph-interface]]). Pour consulter la mémoire sans cloner le dépôt, il fallait une URL
publique, reconstruite à partir des notes versionnées.

## Décision

Un workflow GitHub Actions (`.github/workflows/pages.yml`) construit le site à chaque push sur
`main` et le déploie sur GitHub Pages :

<https://lehamsterdu69-wq.github.io/LF-CLOUD/>

- `npm --prefix .agent run build` régénère `memory/INDEX.md` et `public/graph.json` via le
  `prebuild`, puis produit `.agent/dist` (voir [[memory-tooling]]) ;
- l'artefact `.agent/dist` est publié avec `actions/deploy-pages` ;
- la base Vite est relative (`base: './'`) pour que le site fonctionne dans `/LF-CLOUD/` comme
  à la racine.

## Prérequis

Le dépôt `LF-CLOUD` est public depuis le 2026-12-08, donc Pages est gratuit (voir
[[domaine-et-depots]]). Il reste à activer Pages **une fois** :
**Settings → Pages → Source : GitHub Actions**.

Aucun workflow ne peut faire cette activation : créer un site Pages est une opération
d'administration, et le `GITHUB_TOKEN` d'Actions ne peut jamais recevoir `administration:write`.
`enablement: true` sur `actions/configure-pages` échoue donc avec
`Resource not accessible by integration`. Tant que le site n'existe pas, le run s'arrête à
l'étape « Configurer Pages » avec `Get Pages site failed … Not Found`.

Une fois Pages actif, relancer le workflow : *Re-run all jobs* sur le dernier run, ou
Actions → « Publier la mémoire » → *Run workflow*. Le `GITHUB_TOKEN` suffit alors pour déployer.

## Conséquences

- la mémoire publiée est toujours celle de `main` ; une branche n'est pas visible avant fusion ;
- le graphe n'est pas versionné : il est reconstruit à chaque déploiement ;
- le site est statique et sans authentification : il ne publie que ce que la mémoire contient,
  donc aucun secret ne doit y être écrit.

## Constat du 2026-12-07

Pages n'est pas activé sur le dépôt : le workflow échoue à chaque push (`Get Pages site
failed`). Rien n'a été modifié. Le site de l'entreprise n'en dépend pas : il est chez OVH
([[hebergement-ovh]]).

