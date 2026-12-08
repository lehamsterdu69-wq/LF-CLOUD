---
title: "Site vitrine et identité"
type: feature
status: active
tags: [site, logo, marque, design]
created: 2026-12-07
updated: 2026-12-08
summary: "Structure du site en ligne sur lfcloud.fr, identité visuelle et préférences de design d'Axel."
related: [offre-et-tarifs, referencement-seo, hebergement-ovh, email-et-formulaire]
author: claude
---

# Site vitrine et identité

## Structure

Site statique en français, sans framework, dans `site/` :

- accueil `index.html` : bandeau sombre animé, 3 offres avec photo et tarifs, méthode en
  4 étapes, besoins et métiers, fiches des deux associés, formulaire ;
- 11 pages (services, métiers, AI Act, FAQ, mentions légales) générées par
  `python3 site/generateur/pages.py` à partir de `site/generateur/contenu.py`
  ([[referencement-seo]]). **Modifier `contenu.py`, pas le HTML généré** ;
- `404.html` (retour à l'accueil après 6 s), `contact.php`, `.htaccess`, `robots.txt`,
  `sitemap.xml`.

Quand `style.css` ou `main.js` change, augmenter le `?v=` (constantes en tête de `pages.py`
et liens de `index.html`) : le serveur les garde un mois en cache.

## Identité

- Logo : lettres « LF » bleu nuit entourées d'orbites bleues.
- Couleurs : texte `#031b4e`, accent `#0054e0`, bleu du cercle `#0066f0`, fond blanc.
- Sur fond sombre : `assets/logo-sombre.webp` (lettres blanches), sans cercle ni cadre blanc.
- Police Open Sans hébergée dans `assets/` : aucune requête externe, aucun cookie.
- Chaque associé a un portrait dessiné, toujours sur **fond blanc** (pas de teinte bleue).

## Préférences de design d'Axel

- Structure inspirée de celev-conseil.com (sans copier) : grands blocs arrondis, cartes
  avec visuel et caractéristiques, fiches associés avec portrait, liste des besoins.
- **Aucun mot en couleur dans les gros titres** : « ça fait IA ».
- Animations au défilement **par bloc**, pas élément par élément ; peu de gras.
- Écartés : le premier bandeau d'accueil, un bandeau contact trop gras, un bouton « copier
  l'adresse » jugé inutile.
- Contact par les adresses **personnelles** `@lfcloud.fr`, jamais `contact@`.

## Offres de l'accueil (demande d'Axel, 2026-12-08)

**3 tuiles seulement**, toutes « pour les entreprises », le sur-mesure mis en avant :

1. IA sur mesure : conception (assistants, automatisations, IA en local), formation, maintenance ;
2. site internet sur mesure : création ou refonte et maintenance ;
3. conseil et formation IA, sans mise en place.

Pas d'icônes ni de dessins « IA » sur les tuiles : des **photos**. Photos Unsplash (licence
Unsplash, usage commercial sans attribution), auto-hébergées dans `site/assets/offre-*.webp` ;
identifiants : `1753998941587-5befe71f4572`, `1651094856217-6f30970b1521`,
`1527689368864-3a821dbccc34`. Choisir des photos sans visage reconnaissable, pour qu'on ne les
prenne pas pour l'équipe.

Un clic n'importe où sur une tuile ouvre la page détaillée du service (demande d'Axel) :
`/assistant-ia-entreprise/`, `/creation-site-internet-lyon/`, `/audit-ia-lyon/`. Le bouton
« Voir le détail » est étendu à toute la carte : ne pas ajouter d'autre lien dans la tuile.

## Contenu à garder juste

- Titre « Co-PDG » affiché sur les fiches : non officiel ([[cadre-juridique]]).
- Pied de page : entreprise en cours de création, aucune affiliation avec Anthropic.
- Prix toujours présentés comme indicatifs, sans devis en ligne ([[offre-et-tarifs]]).
- **Aucun numéro de téléphone** sur le site : retirés à la demande d'Axel le 2026-12-08. Le
  contact passe par l'e-mail et le formulaire (le champ « Téléphone » du visiteur reste).

## Fond animé

Composant AeroShards (React Bits, licence MIT + Commons Clause), demandé par Axel. Source
dans `site/aero/`, compilé en `site/aero.js` (`npm run build` dans ce dossier, Preact à la
place de React). Sans WebGPU, le fond reste le dégradé fixe. Voir [[pieges-site-statique]].

## Cartes de visite (reporté)

Une par associé : portrait, nom, numéros. Un brouillon existe en maquette dans le compte
Claude d'Axel (Design `928280cb-48be-49b3-9cda-b2f260d830b6`).

## Liens

Prix : [[offre-et-tarifs]]. Mise en ligne : [[hebergement-ovh]]. Formulaire :
[[email-et-formulaire]].
