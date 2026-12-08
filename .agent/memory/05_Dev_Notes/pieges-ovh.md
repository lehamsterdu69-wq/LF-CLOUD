---
title: "Pièges OVH (commande, FTP, certificat, espace client)"
type: dev-note
status: active
tags: [ovh, hebergement, debug]
created: 2026-12-07
updated: 2026-12-08
summary: "Ce qui a bloqué chez OVH le 2026-12-07 : bouton payer grisé, FTPS refusé, certificat lent, espace client difficile à lire."
related: [hebergement-ovh, zone-dns-lfcloud, agents-navigateur-et-permissions]
author: claude
---

# Pièges OVH

## Bouton « Payer » grisé sur une commande à 0 €

**Symptôme** : champs bancaires remplis et cases cochées, le bouton reste grisé ; la commande
de l'hébergement gratuit ne passe pas, à plusieurs reprises.

**Résultat** : la commande a fini par passer après plusieurs essais. La cause n'a pas été
identifiée.

**À retenir** : un agent ne saisit jamais de carte ni ne valide un paiement ; il prépare la
page et laisse l'humain payer.

## FTPS refusé

**Symptôme** : la connexion FTP chiffrée échoue avec l'hébergement gratuit.

**Solution** : SFTP, port 22, avec la clé du serveur épinglée ([[hebergement-ovh]]).

## `https://` en erreur juste après la bascule DNS

**Symptôme** : `curl` renvoie `SEC_E_WRONG_PRINCIPAL`, le navigateur affiche « non sécurisé ».

**Cause** : le certificat Let's Encrypt est encore « En création » (onglet SSL de
l'hébergement) ; le serveur présente un certificat d'un autre nom.

Le statut peut passer à « Actif » dans l'espace client alors que le serveur présente encore
son certificat générique `cluster129.hosting.ovh.net` : seul un test de `https://` fait foi.

**Au 2026-12-08, 07:54** : toujours pas servi après une nuit. Le menu du certificat ne propose
que « Désactiver SSL » (pas de régénération). La désactivation, demandée vers 07:41 avec
l'accord d'Axel, est confirmée à l'écran mais pas encore exécutée à 07:51 (aucune tâche visible).

**Ticket support** : CS17330806, ouvert le 2026-12-08 à 07:54 via `help.ovhcloud.com`
(Incident > Hébergement Web > problème d'option ou de fonctionnalité). Axel a choisi de rester
sur OVH plutôt que de revenir temporairement sur GitHub Pages.

**07:55** : la désactivation a fini par s'exécuter (environ 12 minutes après la demande) ;
réactivation Let's Encrypt demandée pour `lfcloud.fr` et `www.lfcloud.fr`. Résultat à
vérifier par un test de `https://`, puis à signaler sur le ticket si c'est résolu.

**Dans tous les cas** : n'ajouter la redirection vers HTTPS dans `.htaccess` qu'une fois le
certificat installé, puis vérifier qu'il n'y a pas de boucle.

## Espace client illisible pour un outil

Le contenu est dans un cadre intégré et des « shadow DOM » : lire le texte avec
`document.querySelector('iframe').contentDocument.body.innerText`. Pour l'éditeur textuel de
la zone DNS, retrouver la zone de saisie en parcourant les `shadowRoot`, écrire avec le
« setter » natif de `HTMLTextAreaElement`, puis envoyer les événements `input` et `change`.

## Adresses utiles (compte d'Axel)

- Certificat : `#/web-hosting/lfclouz.cluster129.hosting.ovh.net/ssl`
- Zone DNS : `#/web-domains/domain/lfcloud.fr/zone/modify-textual-record`
- Base : `https://manager.eu.ovhcloud.com/`

## Liens

[[zone-dns-lfcloud]], [[agents-navigateur-et-permissions]].
