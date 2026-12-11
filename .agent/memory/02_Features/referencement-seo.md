---
title: "Référencement Google (SEO)"
type: feature
status: active
tags: [seo, google, search-console, lyon]
created: 2026-12-07
updated: 2026-12-11
summary: "Positionnement visé, pages et mots-clés, balisage technique et suivi dans Google Search Console."
related: [site-vitrine, clients-cibles, offre-et-tarifs, zone-dns-lfcloud]
author: claude
---

# Référencement Google (SEO)

## Positionnement

Beaucoup d'agences IA à Lyon visent des projets chers (certaines à partir de 10 000 €).
LF Cloud vise le créneau **abordable et de proximité** : TPE et PME, cabinets tenus au secret
professionnel (IA en local), artisans et commerçants.

## Pages et requêtes visées

| Page | Requête principale |
| --- | --- |
| `/` | prestataire IA Lyon entreprise |
| `/audit-ia-lyon/` | audit IA Lyon |
| `/assistant-ia-entreprise/` | assistant IA sur mesure entreprise |
| `/ia-locale-entreprise/` | IA locale, LLM sur site, confidentialité |
| `/formation-ia-entreprise-lyon/` | formation IA équipes Lyon |
| `/ai-act-formation-ia-entreprise/` | AI Act formation IA obligatoire entreprise |
| `/creation-site-internet-lyon/` | création site internet Lyon pas cher |
| `/automatisation-ia-pme/` | automatisation IA TPE PME |
| `/ia-cabinets-avocats-experts-comptables/` | IA cabinet avocat, expert-comptable |
| `/ia-artisans-commercants/` | IA artisan, commerçant |
| `/faq/` | questions fréquentes IA en entreprise |

Plus `/mentions-legales/`.

## Page AI Act : à tenir à jour

Elle repose sur l'article 4 tel que réécrit par le règlement (UE) 2026/1744 (en vigueur
depuis le 27 juillet 2026) et sur les questions-réponses de la Commission, vérifiés le
2026-12-07. Revoir la page si le texte change. Elle n'est ni un conseil juridique ni une
promesse de conformité.

## En place

- Titre et description uniques, un seul `h1` par page, adresse canonique, balises Open Graph
  et image de partage `assets/partage.png`.
- Données structurées JSON-LD : `Organization`, `WebSite`, `Service`, `BreadcrumbList`,
  `FAQPage`.
- `sitemap.xml` (12 adresses), `robots.txt`, compression et cache dans `.htaccess`, liens
  internes entre pages et pied de page.
- `llms.txt` à la racine (ajouté le 2026-12-11 à la demande d'Axel) : résumé du site pour les assistants d'IA,
  généré par `pages.py` à partir des titres et descriptions des pages, donc à jour avec les prix. Utilité non
  prouvée ; sans effet sur Google. Un mail de démarchage d'un annuaire (FirstIndexed) l'a signalé : ignoré, ni
  fiche revendiquée ni lien cliqué.

## Règles

- Uniquement des faits vrais : pas de clients, d'avis, de labels ou de chiffres inventés
  (pas de Qualiopi, pas de financement OPCO).
- Pas de pages quasi identiques par ville ou par métier : Google les traite comme du spam.
- Pas de numéro de téléphone sur le site ni dans les données structurées.

## Google Search Console

Propriété de type « Domaine » `lfcloud.fr`, **validée** le 2026-12-07 par un enregistrement
TXT ([[zone-dns-lfcloud]]), sur le compte Google d'Axel.

Le 2026-12-08 : `sitemap.xml` envoyé et lu (12 pages découvertes ; « Impossible de récupérer
le sitemap » s'affiche juste après l'envoi, puis disparaît seul). Indexation demandée pour `/`
et les 3 pages d'offres. Les autres pages passent par le plan du site. Vérifier dans quelques
jours le rapport « Pages ».

## Plus tard

- Fiche d'établissement Google : après immatriculation.
- Premiers vrais retours clients à publier, avec leur accord.
- Mettre `DATE` à jour dans `pages.py` quand le contenu change (dates du plan du site).

## Liens

Clients : [[clients-cibles]]. Prix repris sur les pages : [[offre-et-tarifs]].
