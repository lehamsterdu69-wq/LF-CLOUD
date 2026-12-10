---
title: "Téléphonie VoIP OVH"
type: decision
status: active
tags: ["telephonie", "ovh", "voip"]
created: 2026-12-08
updated: 2026-12-09
summary: "Un numéro en 04 qui doit sonner sur deux iPhones, via une ligne VoIP OVH Découverte et Softcall. Ligne active et numéro publié sur le site le 2026-12-08 ; Softcall coupe l'appel au décroché sur les deux appareils (2026-12-09), support OVH sollicité."
related: ["hebergement-ovh", "taches-lancement", "lfcloud-vue-ensemble"]
---

# Téléphonie VoIP OVH

## Contexte

Les associés veulent un seul numéro en 04 qui fait sonner leurs deux iPhones en même temps,
sans SIM et sans local, pour environ 2 à 3 € par mois. Les SMS ne sont pas prévus.

## Décision

Opérateur : OVHcloud. Première piste à essayer : **une seule ligne VoIP Découverte**
(0,99 € HT, 1,19 € TTC par mois, sans engagement) avec un numéro géographique (Lyon) et
l'application Softcall sur les deux iPhones. **Ligne commandée et active depuis le 2026-12-08** (livrée en quelques minutes). L'onglet
Softphone de la ligne annonce jusqu'à 3 appareils, configurés un par un avec un code à usage
unique. Un iPhone sur deux est
configuré. Réglages par défaut vérifiés : annuaire sur « Non », hors-forfait plafonné à
10 € HT (seule valeur proposée). **Testé le 2026-12-08** : le premier iPhone reçoit les appels même
application complètement fermée. Reste : le second iPhone, la double sonnerie, la messagerie.
**Problème intermittent le même soir** : en 5G pas de sonnerie ; en Wi-Fi ça sonne mais l'appel coupe
au décroché. Un appel a ensuite marché, sans cause identifiée : fiabilité à confirmer.
**2026-12-09** : le second appareil (un Android, pas un iPhone) est enregistré sur la ligne, donc deux
appareils. Même symptôme chez lui : l'appel coupe au décroché. Le journal d'appels OVH reste vide, il
ne sert pas au diagnostic. Décision à prendre : test à un seul appareil, sinon plan B. L'iPhone reste enregistré côté OVH. À essayer : données cellulaires, micro et
notifications autorisés pour Softcall, test sans Wi-Fi, puis compte supprimé et reconfiguré.
**2026-12-09, suite** : Axel refuse d'acheter une seconde ligne. Recherche : beaucoup d'avis Softcall
décrivent la même coupure au décroché (environ 2/5 sur l'App Store). Hors Softcall, une ligne ne
s'enregistre que sur un appareil ; la double sonnerie sur une seule ligne n'existe qu'en bêta réservée à
Softcall. Pistes comparées, non décidées : garder Softcall avec WhatsApp en contact principal et le
répondeur OVH ; un seul téléphone qui sonne avec une autre appli ; renvoi vers les 06 (facturé hors forfait,
environ 0,08 € HT la minute selon la communauté OVH, filtre de sortie à ouvrir ; deux mobiles en même temps
demandent une file d'appels, réservée aux numéros alias). Un numéro virtuel chez un autre fournisseur coûte
plutôt 15 à 19 € HT par mois, et changer de numéro obligerait à refaire WhatsApp Business et le site.
**Action décidée** : demander de l'aide au support OVH (Softcall est toujours fourni avec l'offre Découverte).
Ticket CS17342368 ouvert par Axel le 2026-12-09 à 13:28, état « Nouveau » (priorité Critique), sans réponse à 13:30.
**Test codecs** : réglage « Codecs » de la ligne (onglet Téléphone) passé de « g711, g729 » (automatiques :
non) à « g711 » seul. **Résultat (2026-12-09, 13:31)** : l'appel coupe toujours au décroché ; réglage remis à
« g711, g729 » (automatiques : non). Les codecs ne sont donc pas la cause ; la réponse du support est attendue.
**Répondeur depuis Softcall (2026-12-09, 17:2x)** : Axel n'arrivait plus à joindre la messagerie (appel du 123 depuis
Softcall) depuis l'activation du filtrage des appels sortants en liste blanche. Piste : la liste ne contenait que
« Répondeur » et +331 à +339 ; la doc OVH demande d'autoriser aussi « Services OVHcloud ». Avec son accord, ajout du
filtre « Services OVHcloud » (appels sortants, liste blanche) dans Appels > Filtrage ; il apparaît dans la
configuration actuelle. Résultat du nouvel essai : à confirmer par Axel (sinon vérifier le mot de passe d'accès au
répondeur, qu'il saisit lui-même, ou passer le sortant en « aucune liste active »).
**Confirmé (2026-12-09, 17:25)** : la messagerie (123) refonctionne depuis Softcall après l'ajout de « Services OVHcloud ».
**Réponse OVH au ticket CS17342368 (2026-12-09, 16:09, état « En attente d'infos »)** : le support parle d'erreurs
réseau dans l'historique des appels manqués et demande de supprimer les 2 appareils, d'en enregistrer un seul, puis
de refaire le test sur plusieurs appels entrants (guide Softcall d'OVH).
**2026-12-10, midi** : Axel a fait « Déconnecter tous vos appareils » (téléphone d'Éloi confisqué en classe, il sonnait
chez la prof) puis généré un code de configuration, à usage unique, envoyé à lui seul et jamais stocké ; seul l'iPhone
d'Axel doit être réenregistré, Éloi refera le sien plus tard avec un nouveau code. Le mot de passe SIP a changé.
**2026-12-10, 13:05** : réponse postée sur le ticket, avec l'accord d'Axel et dans ses mots : coupures aléatoires au
décroché surtout en Wi-Fi, environ 1 appel sur 3, sonnerie pas toujours sur les deux téléphones, mieux depuis un appel
réussi en 4G/5G ; test à un seul appareil annoncé. Le ticket est repassé à « Ouvert » ; résultat du test à renvoyer.
**Gestion des appareils Softcall** : onglet Softphone de la ligne (2 appareils : un Android, un iPhone). Pas de suppression
appareil par appareil : seulement « Déconnecter tous vos appareils » puis « Obtenir un code de configuration » (un appareil
à la fois, trois au maximum). Désactiver un seul téléphone passe donc par l'appli du téléphone concerné.

## Alternatives envisagées

- **Deux lignes + un numéro alias en file d'appels** (sonnerie simultanée) : environ 3,58 € TTC
  par mois, au-dessus du budget. À garder en secours.

## Reste à vérifier

- Double sonnerie : testée, elle fonctionne avec Softcall (deux appareils enregistrés).
- Coupure au décroché : **2026-12-09, 17:3x**, iPhone avec le Wi-Fi coupé (donc en 4G/5G), deux
  appareils toujours enregistrés : l'appel a sonné (Dynamic Island), il a décroché, Softcall s'est
  ouvert et la conversation a tenu. Les coupures étaient observées en Wi-Fi : piste réseau local
  (box, ALG SIP) à confirmer par plusieurs appels dans chaque mode avant de conclure.

## Conséquences

- Facturation mensuelle uniquement, renouvellement automatique : pas de paiement à l'année.
- Appels vers les fixes français inclus ; les mobiles sont facturés à la minute : fixer une
  limite hors-forfait basse.
- Une vérification d'identité du titulaire peut être demandée ; sans elle, la ligne est limitée
  à la réception.
- Refuser la publication dans les annuaires depuis l'espace client.

## Aucun hors-forfait (demandé le 2026-12-08)

- Filtrage des appels sortants en **liste blanche** : préfixes +331 à +335, +339 et répondeur.
  Les mobiles, l'international et les numéros spéciaux ne peuvent plus être appelés depuis la
  ligne ; la réception n'est pas filtrée. Urgences : passer par un téléphone normal (non testé).
- Pour annuler : ligne → Gestion des appels → Filtrage d'appels → appel sortant → « Aucune liste
  active ».
- Si les mobiles deviennent nécessaires : l'offre de la ligne propose des options (1 h, 3 h,
  illimité) ; prix à confirmer à l'écran.

## Menu « tapez 1, tapez 2 » (question du 2026-12-08, non décidé)

- Impossible sur la ligne seule : le SVI se configure sur un **numéro alias**.
- Pour garder le numéro publié : convertir la ligne en numéro alias, puis une ligne par associé
  (la ligne convertie ne fonctionne plus comme ligne). Environ 3,60 € TTC par mois au total
  (alias 1 € HT + 2 lignes Découverte).
- Avis donné : pas utile à deux tant que la double sonnerie suffit.

## Si Softcall est abandonné (piste du 2026-12-08, non décidée)

- L'app Téléphone d'Apple ne gère pas les comptes SIP : il faut une application.
- Candidate : Groundwire (environ 10 € une fois par iPhone), sonne application fermée mais garde
  les identifiants SIP sur les serveurs de l'éditeur (Acrobits).
- Hors Softcall, une ligne ne s'enregistre que sur un appareil : revenir aux deux lignes + alias.
- Le mot de passe SIP est choisi et saisi par un associé, jamais par un agent ni dans le dépôt.

## WhatsApp Business (2026-12-08, à la demande d'Axel)

- Compte ouvert sur le 04 ; le site invite d'abord à écrire sur WhatsApp (lien `wa.me`, sans logo).
- Les appels normaux ne passent pas par WhatsApp : la ligne OVH reste nécessaire (appels, et
  nouvelle vérification du numéro si l'application est réinstallée).
- Point ouvert : les conditions de l'application fixent des exigences sur le titulaire du compte
  ([[cadre-juridique]]).

## Liens

Notes liées : [[hebergement-ovh]], [[taches-lancement]], [[lfcloud-vue-ensemble]].
