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

- accueil `index.html` : bandeau avec une photo de Lyon (et deux autres plus bas), 3 offres avec photo et tarifs, méthode en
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
- Police **de l'appareil** (pile système, depuis la version apple-design) : aucune requête
  externe, aucun cookie. Les fichiers Open Sans restent dans `assets/`, non chargés.
- Chaque associé a un portrait dessiné, toujours sur **fond blanc** (pas de teinte bleue).

## Préférences de design d'Axel

- Structure inspirée de celev-conseil.com (sans copier) : grands blocs arrondis, cartes
  avec visuel et caractéristiques, fiches associés avec portrait, liste des besoins.
- **Aucun mot en couleur dans les gros titres** : « ça fait IA ».
- De **vraies photos de Lyon** plutôt que des modèles 3D ou des dessins IA : « plus vivant ».
- Animations au défilement **par bloc entier** (fond compris), pas élément par élément, et
  bien visibles ; peu de gras.
- Écartés : le premier bandeau d'accueil, un bandeau contact trop gras, un bouton « copier
  l'adresse » jugé inutile.
- Contact par les adresses **personnelles** `@lfcloud.fr`, jamais `contact@`.

## Version apple-design (validée par Axel et en ligne le 2026-12-08)

Application du skill `emilkowalski/skills` (apple-design) avec les photos, couleurs et boutons
du site. Tout est dans `main.js` et à la fin de `style.css` :

- barre en verre avec repère de section ; boutons qui réagissent à l'appui ;
- sur téléphone, les 3 offres sont un carrousel qu'on fait glisser ;
- « Nous contacter » (haut de page) ouvre un panneau : Axel, Éloi ou les deux. Depuis une page
  secondaire, il renvoie vers `/?pour=axel#ecrire` (case cochée à l'arrivée) ;
- chaque grand bloc avec `data-reveal` arrive en montant sur un ressort.

Pièges : un lien d'ancre doit tomber juste malgré les blocs décalés (le script remet la section
en place avant le saut) ; remettre `main` à l'échelle avant de sauter depuis le panneau.

## Lyon plus bas dans la page (choisi par Axel et en ligne le 2026-12-08)

Pour casser les aplats de couleur sans toucher aux portraits dessinés :

- bloc « Pourquoi nous choisir » : vue sur la Part-Dieu à la place du grand logo (`.lyon-nuit`,
  Valentina Paurevic, `lACDVl97BMQ`) ; en bas sur téléphone, à droite sur ordinateur ;
- au-dessus des deux fiches associés, qui mordent sur la photo : la Saône et une passerelle
  (`.vue`, Thomas K, `VC6G1P8_6vA`).

Fichiers `site/assets/lyon-{part-dieu,saone}-{1000,1800}.webp`, auteurs crédités dans les
mentions légales. Écartée : une grande photo seule « Basés à Lyon » avant la méthode.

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

## Photo du bandeau (choisie par Axel le 2026-12-08)

Quais de Saône, église Saint-Georges et Fourvière, par Meg von Haartman (licence Unsplash,
`unsplash.com/fr/photos/h-aFVa7lWMM`), créditée dans les mentions légales. Fichiers
`site/assets/lyon-fourviere-{1280,2000}.webp`. Voile bleu nuit en CSS (`.hero-bg::after`) ;
sous 760 px, la photo passe sous les boutons, en fondu.

Elle remplace le fond animé AeroShards : `site/aero/` et `site/aero.js` restent dans le dépôt
mais ne sont plus chargés. Autre photo proposée, non utilisée : `RpjOXvgB8TM` (matin à Fourvière).

## Cartes de visite (reporté)

Une par associé : portrait, nom, numéros. Un brouillon existe en maquette dans le compte
Claude d'Axel (Design `928280cb-48be-49b3-9cda-b2f260d830b6`).

## Liens

Prix : [[offre-et-tarifs]]. Mise en ligne : [[hebergement-ovh]]. Formulaire :
[[email-et-formulaire]].
