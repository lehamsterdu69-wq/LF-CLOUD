---
title: "Pièges du site (cache, fond animé, dossiers, tests)"
type: dev-note
status: active
tags: [site, debug, cache, webgpu]
created: 2026-12-07
updated: 2026-12-07
summary: "Problèmes rencontrés en construisant et publiant le site, avec la solution de chacun."
related: [site-vitrine, hebergement-ovh, publication-github-pages]
author: claude
---

# Pièges du site

## L'ancien style reste affiché après publication

**Cause** : `style.css` et `main.js` sont gardés en cache par le navigateur.
**Solution** : augmenter le `?v=` dans les liens ([[site-vitrine]]).

## Le fond animé ne s'affiche plus

**Cause** : `vgpu` 0.6.0 refuse les shaders du composant AeroShards.
**Solution** : rester en `vgpu` **0.3.1**.

## `/assets/` affiche la liste des fichiers

**Cause** : l'hébergement OVH liste un dossier sans page d'accueil.
**Solution** : `Options -Indexes` dans `.htaccess` (le dossier répond alors 403, les fichiers
restent accessibles).

## Page ajoutée sans formulaire : erreur JavaScript

`main.js` est commun à toutes les pages : il sort tôt s'il n'y a pas de formulaire.

## Lien « manquant » vers la licence React Bits

Un contrôle local signale `/LICENSE-react-bits.md` absent de `site/` : normal, le workflow le
copie à la racine web au moment de l'envoi.

## Publication GitHub Pages en retard (2026-12-07)

Un incident côté GitHub a bloqué des publications ; il a suffi de relancer. Ne concerne plus
le site depuis le passage chez OVH.

## Le workflow « Publier la mémoire » échoue à chaque push

**Symptôme** : `Get Pages site failed` sur `pages.yml`.
**Cause** : GitHub Pages n'est pas activé sur le dépôt privé ([[publication-github-pages]]).
**État** : non modifié, à décider par Éloi. Sans effet sur le site.

## Tester le site avant que le certificat soit prêt

Depuis un poste Windows, sans dépendre du DNS local :

```
curl.exe -I --resolve lfcloud.fr:80:51.91.236.255 http://lfcloud.fr/
```

Le conteneur des agents n'a pas accès au site (réseau limité à GitHub et aux registres).

## Contrôle avant publication

Ouvrir les pages avec Playwright en largeur mobile : aucun débordement horizontal, aucune
erreur de console, un seul `h1`.

## Liens

[[hebergement-ovh]], [[site-vitrine]].
