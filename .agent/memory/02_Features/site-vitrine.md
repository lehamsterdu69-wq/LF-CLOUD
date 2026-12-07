---
title: "Site vitrine et identité"
type: feature
status: draft
tags: [site, logo, marque]
created: 2026-12-07
updated: 2026-12-07
summary: "Contenu du site en aperçu, couleurs, logo et projet de cartes de visite."
related: [offre-et-tarifs, domaine-et-depots]
author: claude
---

# Site vitrine et identité

## Comportement attendu

Une page unique en français : bandeau sombre, services et tarifs en cartes, méthode en
4 étapes, contact avec un profil par associé (titre affiché « Co-PDG », non officiel).
Chaque fiche a un téléphone et un bouton vers le formulaire (destinataires : Axel, Éloi ou
les deux ; tout arrive sur `contact@lfcloud.fr`). Un clic sur l'adresse la copie.

`site/contact.php` envoie le formulaire : il faut un hébergement avec PHP. Sans PHP, le
formulaire propose un e-mail prérempli. Envoi réel pas encore testé.

Direction voulue par Axel : style proche de <https://thecodingmachine.com> aux couleurs du
logo, animations au défilement **par bloc** (pas élément par élément), peu de gras.
Police Open Sans hébergée dans `site/assets/`, aucune requête externe.
Pied de page : entreprise en cours de création, aucune affiliation avec Anthropic.

## État

Aperçu privé (compte Claude d'Axel) :
<https://claude.ai/artifact/5HfvoE5q5NHAhuY5KoehoV>. 
Code du site : dossier `site/` à la racine du dépôt (HTML, CSS, JS, sans build). Pas encore en ligne.

## À régler avant mise en ligne

- Page « mentions légales » absente.
- Prix des assistants IA et de la formation non fixés : le site affiche « Nous consulter ».

## Identité

- Logo existant : lettres « LF » bleu nuit entourées d'orbites bleues.
- Couleurs du site : texte `#031b4e`, accent `#0054e0`, fond blanc.
- Chaque associé a un portrait dessiné, prévu pour les cartes de visite.

## Cartes de visite (à faire)

Une par associé : portrait, nom, numéro personnel, numéro d'entreprise commun. Les numéros
ne sont pas notés ici (donnée personnelle).

## Liens

Prix affichés : [[offre-et-tarifs]]. Mise en ligne : [[domaine-et-depots]].

## Fond animé du bandeau (2026-12-07)

- Composant AeroShards (React Bits, licence MIT + Commons Clause) demandé par Axel, aux
  couleurs du logo : bleu nuit, bleu du cercle (#0066f0), blanc.
- Source dans `site/aero/`, compilé en `site/aero.js` (`npm run build` dans ce dossier,
  Preact à la place de React). Copier `aero.js` et la licence vers le dépôt public.
- Garder `vgpu` en **0.3.1** : la 0.6.0 refuse les shaders du composant.
- Sans WebGPU, le fond reste le dégradé fixe. Poussé sur le dépôt public le 2026-12-07.

## Mise en page « blocs » (2026-12-07)

- Axel aime la structure de celev-conseil.com (s'en inspirer, ne pas copier) : grands blocs
  arrondis, bandeau, cartes produits avec visuel et caractéristiques, fiches associés avec
  portrait (nos dessins), liste des besoins. Palette LF Cloud conservée.
- **Pas de mot en couleur dans les gros titres** : « ça fait IA ».
- Les fiches associés affichent l'adresse e-mail personnelle `@lfcloud.fr` et le téléphone.
- Contact par les adresses **personnelles** uniquement (fiches, formulaire selon les cases, lien
  direct) : Axel ne veut pas de `contact@lfcloud.fr` sur le site. La redirection existe encore.

## Retours du 2026-12-07 au soir

- Les deux portraits dessinés restent sur fond blanc (pas de teinte bleue).
- Sur fond sombre, utiliser `site/assets/logo-sombre.webp` (lettres blanches), sans cercle ni cadre blanc.
- Sur GitHub Pages (pas de PHP), « Envoyer » ouvre la messagerie du visiteur ; l'envoi direct reste à mettre en place.
- `site/404.html` : page d'erreur aux couleurs LF Cloud, retour à l'accueil après 6 s ;
  `site/.htaccess` la déclare pour un hébergement OVH.
