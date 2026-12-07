---
title: "Agents : navigateur, secrets et permissions"
type: dev-note
status: active
tags: [agents, permissions, securite, navigateur]
created: 2026-12-07
updated: 2026-12-07
summary: "Comment un agent agit sur OVH, GitHub et Google, et ce qui reste réservé à un humain."
related: [agent-workflow, hebergement-ovh, pieges-ovh]
author: claude
---

# Agents : navigateur, secrets et permissions

## Accès disponibles (selon la session)

Le navigateur intégré de l'application Claude sur le PC d'Axel peut être connecté à OVH,
GitHub et Google Search Console. Cet accès dépend de la session et de l'accord d'Axel : ne
pas le supposer.

## Réservé à un humain

- Saisir un mot de passe, un jeton ou un numéro de carte.
- Valider un paiement.
- Ajouter les secrets du dépôt : le clic « Add secret » a été **refusé** à l'agent par le
  contrôle automatique. Ne pas contourner un refus.

**Contournement propre utilisé** : l'adresse du serveur, publique, est écrite dans le
workflow ; Axel n'a eu que les deux secrets à saisir lui-même.

## Données

- Aucun mot de passe, jeton, numéro de téléphone ou autre donnée personnelle en mémoire.
- Sur une bannière de cookies, refuser les cookies facultatifs.

## Habitudes attendues par Axel

- Réponses en français, tutoiement, courtes, avec la liste des outils utilisés à la fin.
- Donner de courtes nouvelles pendant un long travail.
- Changements directement sur `main`.

## Liens

Protocole mémoire : [[agent-workflow]]. Détails OVH : [[pieges-ovh]].
