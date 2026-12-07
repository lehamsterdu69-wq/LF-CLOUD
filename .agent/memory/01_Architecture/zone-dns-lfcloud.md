---
title: "Zone DNS de lfcloud.fr"
type: architecture
status: active
tags: [dns, ovh, mail, google]
created: 2026-12-07
updated: 2026-12-07
summary: "Enregistrements en place chez OVH, ce qui a changé le 2026-12-07 et ce qu'il ne faut pas toucher."
related: [hebergement-ovh, email-et-formulaire, referencement-seo]
author: claude
---

# Zone DNS de lfcloud.fr

## Web (changé le 2026-12-07 au soir)

| Nom | Type | Valeur actuelle | Avant |
| --- | --- | --- | --- |
| `@` | A | `51.91.236.255` | 4 A GitHub Pages (185.199.108 à 111.153) |
| `@` | AAAA | `2001:41d0:301::29` | aucun |
| `www` | A | `51.91.236.255` | CNAME `notfromparis.github.io.` |
| `www` | AAAA | `2001:41d0:301::29` | aucun |

## Mail : ne pas toucher

- MX : `1 mx0.mail.ovh.net`, `5 mx1`, `50 mx2`, `100 mx3`.
- SPF (TXT) : `v=spf1 include:mx.ovh.com ~all`.
- DKIM : `ovhmo-selector-1` et `ovhmo-selector-2`.
- `_autodiscover` (SRV) et `ftp` (CNAME).

Ces enregistrements ont été comparés avant et après la bascule : identiques.

## Google : ne pas supprimer

TXT sur `@` : `google-site-verification=KjvbveL15QALS2G-_78any-HSLURnQRqlszQEvd3Tk0`
(valeur publique). Le retirer fait perdre la propriété « Domaine » dans Search Console
([[referencement-seo]]).

## Où modifier

Espace client OVH, domaine `lfcloud.fr`, zone DNS, « Modifier en mode textuel »
(`#/web-domains/domain/lfcloud.fr/zone/modify-textual-record`). L'onglet historique permet de
revenir à une version précédente (version GitHub Pages : 7 déc., 19:22).

## Vérifier depuis un poste

```
nslookup -type=A lfcloud.fr 1.1.1.1
nslookup -type=MX lfcloud.fr 1.1.1.1
nslookup -type=TXT lfcloud.fr 1.1.1.1
```

## Liens

Hébergement : [[hebergement-ovh]]. E-mail : [[email-et-formulaire]].
