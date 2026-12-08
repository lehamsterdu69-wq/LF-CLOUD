---
title: "Offre et tarifs"
type: feature
status: draft
tags: [offre, prix, services]
created: 2026-12-07
updated: 2026-12-08
summary: "Déroulé des 3 offres et prix indicatifs : bilan 100 €, conseil + formation 200 €, installation variable."
related: [lfcloud-vue-ensemble, clients-cibles, referencement-seo]
author: claude
---

# Offre et tarifs

Version donnée par Axel le **2026-12-08**. Elle remplace les montants du 2026-12-07
(étude 400 à 600 €, IA en local à partir de 1 000 €), à ne plus afficher.

## Prestation IA (cœur de l'activité)

Déroulé précisé par Axel le 2026-12-08 après-midi (il remplace l'ancien en 3 étapes) :

1. **Entretien préalable** quand le client nous contacte.
2. **Observation** : vidéos des équipes ou visite sur place.
3. **Analyse** entre associés (notes, discussion).
4. **Bilan préalable** : comment l'entreprise peut améliorer son activité.
5. **Devis** : les améliorations concrétisées, avec leur prix.
6. **Installation** (selon l'entreprise : comptes Claude, IA en local…).
7. **Bilan final** avec le dirigeant : tout ce qui a été fait.
8. **Formation** des employés, seulement si demandée.

Sur le site depuis le 2026-12-08, validé par Axel : **6 étapes** (l'analyse est fondue dans le
bilan préalable) et la formation en option. Bloc : `site/generateur/blocs/methode.html`.

L'**IA en local** est une option plus chère : matériel à acheter, main-d'œuvre et maintenance
plus coûteuses, et moins performante qu'une grande IA comme Claude. Le dire clairement.

## Site internet

Le client dit par téléphone ou e-mail ce qu'il veut ; on le réalise.

## Conseil seul

Même entretien, même observation et même bilan préalable, **sans installation et sans devis**.

## Prix indicatifs

Fixés par Axel le 2026-12-08 après-midi (ils remplacent les « environ 400 € ») :

| Prestation | Prix affiché |
| --- | --- |
| Entretien préalable | gratuit |
| Bilan préalable (avec installation ensuite) | environ 100 €, accepté avant l'observation, compris dans le total |
| Installation | variable selon la taille de l'entreprise |
| Formation après installation, sur demande | environ 50 € la séance |
| Conseil + formation, sans installation | environ 200 €, quelle que soit la taille |
| Site internet | environ 100 à 200 €, selon la demande |
| IA en local | aucun montant, « plus cher » |

Logique : bilan, conseil et site demandent à peu près le même travail quelle que soit
l'entreprise ; seule l'installation dépend de sa taille.

Règles : tous les prix sont « à titre indicatif » et peuvent beaucoup varier ; **aucun devis
sur le site**, seulement après contact. Le site précise que les abonnements aux outils d'IA et
le matériel s'ajoutent. Pas de prix dans les données structurées.

## Points ouverts

- Prix de la maintenance.

Les abonnements à des outils d'IA sont à souscrire au nom des clients ou d'un adulte
responsable, selon les conditions de chaque éditeur. Voir [[cadre-juridique]].

Changer un prix = mettre à jour `site/generateur/blocs/offres.html` et `contenu.py`, puis générer
([[referencement-seo]]).
