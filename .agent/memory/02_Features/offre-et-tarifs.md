---
title: "Offre et tarifs"
type: feature
status: draft
tags: [offre, prix, services]
created: 2026-12-07
updated: 2026-12-09
summary: "Déroulé des 3 offres et prix indicatifs au 2026-12-09 : installation environ 400 €, conseil dès 150 €, site 100 € + maintenance."
related: [lfcloud-vue-ensemble, clients-cibles, referencement-seo]
author: claude
---

# Offre et tarifs

Prix redéfinis par Axel le **2026-12-09** (section « Prix indicatifs »). Ils remplacent ceux du
2026-12-08 (bilan 100 € puis installation variable, conseil + formation 200 €, site 100 à 200 €)
et ceux du 2026-12-07 (étude 400 à 600 €, IA en local à partir de 1 000 €), à ne plus afficher.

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

Fixés par Axel le 2026-12-09, avec la consigne d'afficher en gros le prix final :

| Prestation | Prix affiché |
| --- | --- |
| Entretien préalable | gratuit |
| Installation IA | environ 400 € au total, dont 100 € de bilan ; le devis varie selon l'entreprise |
| Formation après installation, sur demande | environ 50 € la séance |
| Conseil | à partir de 150 € : analyse 50 € + bilan 100 € (le bilan va avec l'analyse) |
| Conseil + formation IA de l'équipe, en option | 200 € au total (150 € + option à 50 €) |
| Site internet | environ 100 € + maintenance (prix de la maintenance non fixé) |
| IA en local | environ 800 € d'installation, matériel à acheter en plus (remplace « plus cher », 2026-12-09) |

Le conseil dès 150 € est affiché sur l'accueil et sur sa page. « Option à 50 € » a été lue comme la
formation de l'équipe (150 + 50 = 200 €, comme avant) : à reconfirmer avec Axel si doute.

Logique : bilan, conseil et site demandent à peu près le même travail quelle que soit
l'entreprise ; seule l'installation dépend de sa taille.

Règles : tous les prix sont « à titre indicatif » et peuvent beaucoup varier ; **aucun devis
sur le site**, seulement après contact. Le site précise que les abonnements aux outils d'IA et
le matériel s'ajoutent. Pas de prix dans les données structurées.

## Points ouverts

- Prix de la maintenance.

Les abonnements à des outils d'IA sont à souscrire au nom des clients ou d'un adulte
responsable, selon les conditions de chaque éditeur. Voir [[cadre-juridique]].

Changer un prix = mettre à jour `site/generateur/blocs/offres.html` et `contenu.py` (et `methode.html`),
puis générer ([[referencement-seo]]). Le gros chiffre vient de `.price b` et `.tarif b` dans `style.css`.
