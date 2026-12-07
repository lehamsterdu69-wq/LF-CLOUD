# Contenu des pages secondaires de lfcloud.fr.
# Modifier ici puis lancer : python3 site/generateur/pages.py
# Règle : uniquement des faits vrais. Pas de client, d'avis, de chiffre ni de label inventé.

SERVICES = [
    ("audit-ia-lyon", "Audit IA"),
    ("assistant-ia-entreprise", "Assistants IA"),
    ("ia-locale-entreprise", "IA en local"),
    ("formation-ia-entreprise-lyon", "Formation IA"),
    ("ai-act-formation-ia-entreprise", "AI Act et formation"),
    ("creation-site-internet-lyon", "Site internet"),
]
METIERS = [
    ("automatisation-ia-pme", "TPE et PME"),
    ("ia-cabinets-avocats-experts-comptables", "Cabinets"),
    ("ia-artisans-commercants", "Artisans et commerçants"),
]

PAGES = [
{
"slug": "audit-ia-lyon",
"court": "Audit IA",
"titre": "Audit IA à Lyon : quoi automatiser ? | LF Cloud",
"description": "Audit IA pour TPE et PME à Lyon : étude de vos tâches, outils recommandés, coûts et liste de ce qui peut être automatisé. De 400 à 600 €.",
"kicker": "Audit et conseil IA",
"h1": "Audit IA à Lyon : savoir quoi automatiser avant de dépenser",
"intro": "Avant de prendre un abonnement ou d’acheter une machine, il faut savoir où l’IA vous fait vraiment gagner du temps. C’est le rôle de l’audit.",
"service": {"nom": "Audit et conseil en intelligence artificielle", "min": 400, "max": 600},
"prix": ("Étude détaillée", "400 à 600 €", "selon la quantité de travail"),
"sections": [
("Ce que contient l’étude", """<ul>
<li>Les tâches répétitives de chaque poste concerné.</li>
<li>Ce qui peut être automatisé, et ce qu’il vaut mieux laisser à un humain.</li>
<li>Les outils recommandés, avec leur coût.</li>
<li>Les quotas d’usage prévus par employé.</li>
<li>Les nouvelles missions des personnes dont le travail change.</li>
</ul>"""),
("Comment ça se passe", """<p>Nous commençons par une première rencontre dans votre entreprise : vous nous montrez comment vous travaillez et nous vous présentons des pistes. Si elles vous intéressent, nous préparons l’étude détaillée.</p>
<p>Vous décidez ensuite. Rien n’est installé tant que vous n’avez pas donné votre accord.</p>"""),
("Préparer le premier rendez-vous", """<p>Quatre informations suffisent pour que la rencontre soit utile :</p>
<ul>
<li>les tâches qui vous prennent le plus de temps chaque semaine ;</li>
<li>les logiciels que vous utilisez déjà ;</li>
<li>le type de données que vous manipulez, surtout si elles sont confidentielles ;</li>
<li>le nombre de personnes concernées.</li>
</ul>"""),
],
"faq": [
("Faut-il déjà utiliser l’IA pour demander un audit ?", "Non. L’audit sert justement à savoir par où commencer."),
("L’audit oblige-t-il à installer quelque chose ?", "Non. Vous recevez des propositions et vous choisissez librement la suite."),
],
"voir": ["automatisation-ia-pme", "assistant-ia-entreprise", "ia-locale-entreprise"],
},
{
"slug": "assistant-ia-entreprise",
"court": "Assistants IA",
"titre": "Assistant IA sur mesure pour entreprise à Lyon | LF Cloud",
"description": "Un assistant IA réglé pour votre métier : choix de l’abonnement, configuration et adaptation à vos équipes. LF Cloud, à Lyon.",
"kicker": "Assistants IA sur mesure",
"h1": "Un assistant IA réglé pour le travail de vos équipes",
"intro": "Un assistant comme Claude devient bien plus utile quand il connaît votre activité, vos documents types et votre façon d’écrire.",
"service": {"nom": "Configuration d’assistants IA sur mesure"},
"prix": ("Prix", "Nous consulter", "selon le nombre d’utilisateurs et les besoins"),
"sections": [
("Ce qu’il peut faire au quotidien", """<ul>
<li>Préparer une réponse à un client, que vous relisez avant envoi.</li>
<li>Résumer un long document ou un échange de messages.</li>
<li>Mettre au propre des notes de réunion.</li>
<li>Rédiger une première version de devis ou de proposition à partir de vos notes.</li>
<li>Répondre aux questions internes à partir de vos procédures.</li>
</ul>"""),
("Choisir le bon abonnement", """<p>Claude, ChatGPT, Mistral, Copilot : les offres se ressemblent en apparence. Nous les comparons sur ce qui compte pour vous : le coût par personne, le traitement de vos données et l’intégration avec vos logiciels.</p>
<p>L’abonnement est souscrit à votre nom : vous restez propriétaire de votre compte.</p>"""),
("Ce que nous faisons", """<ul>
<li>Le choix de l’abonnement.</li>
<li>La configuration de l’assistant.</li>
<li>L’adaptation à vos métiers.</li>
<li>La prise en main par vos équipes.</li>
</ul>
<p>Un assistant IA peut se tromper. Nous organisons le travail pour qu’une personne relise tout ce qui sort de l’entreprise.</p>"""),
],
"faq": [
("Mes données servent-elles à entraîner le modèle ?", "Cela dépend de l’éditeur et de l’offre choisie. C’est un des points que nous vérifions avant de vous recommander un abonnement."),
("Et si je ne veux rien envoyer sur internet ?", "Dans ce cas, regardez notre offre d’IA en local : le modèle tourne sur vos propres machines."),
],
"voir": ["ia-locale-entreprise", "formation-ia-entreprise-lyon", "audit-ia-lyon"],
},
{
"slug": "ia-locale-entreprise",
"court": "IA en local",
"titre": "IA locale en entreprise à Lyon : vos données chez vous",
"description": "Installation d’un modèle de langage sur vos propres machines : vos documents ne partent pas chez un éditeur. À partir de 1 000 € hors matériel.",
"kicker": "IA en local",
"h1": "L’IA en local : un modèle de langage sur vos propres machines",
"intro": "Au lieu d’envoyer vos textes à un service en ligne, le modèle tourne chez vous. Vos documents ne quittent pas l’entreprise.",
"service": {"nom": "Installation d’une IA en local (LLM sur site)", "min": 1000},
"prix": ("À partir de", "1 000 €", "matériel non compris"),
"sections": [
("Quand c’est le bon choix", """<ul>
<li>Vous traitez des données confidentielles : dossiers clients, santé, finances, secret professionnel.</li>
<li>Vous voulez savoir précisément où vont vos informations.</li>
<li>Vous préférez investir dans une machine plutôt que payer un abonnement par utilisateur.</li>
<li>L’outil doit continuer à fonctionner sans connexion internet.</li>
</ul>"""),
("Quand ce n’est pas le bon choix", """<p>Un modèle installé sur une machine de bureau reste en général moins performant que les meilleurs services en ligne. Il faut aussi acheter le matériel et l’entretenir. Si vos données ne sont pas sensibles, un abonnement est souvent plus simple et moins cher. Nous vous le disons avant que vous dépensiez.</p>"""),
("En local ou en ligne ?", """<div class="tableau"><table>
<thead><tr><th></th><th>IA en local</th><th>IA en ligne</th></tr></thead>
<tbody>
<tr><th>Vos données</th><td>restent sur vos machines</td><td>passent chez l’éditeur</td></tr>
<tr><th>Coût</th><td>installation et matériel au départ</td><td>abonnement régulier</td></tr>
<tr><th>Performance</th><td>liée à la machine</td><td>modèles les plus avancés</td></tr>
<tr><th>Entretien</th><td>à prévoir</td><td>géré par l’éditeur</td></tr>
</tbody></table></div>"""),
],
"faq": [
("Quel matériel faut-il ?", "Cela dépend du nombre d’utilisateurs et des tâches. Nous le précisons après avoir compris votre usage ; le matériel est payé en plus de l’installation."),
("Une IA locale rend-elle mon entreprise conforme au RGPD ?", "Elle évite de confier vos textes à un éditeur, mais elle ne remplace pas vos obligations : accès, sécurité et durée de conservation restent à organiser."),
],
"voir": ["ia-cabinets-avocats-experts-comptables", "assistant-ia-entreprise", "audit-ia-lyon"],
},
{
"slug": "formation-ia-entreprise-lyon",
"court": "Formation IA",
"titre": "Formation IA pour les équipes à Lyon | LF Cloud",
"description": "Initiation à l’IA pour vos employés à Lyon : prise en main des outils installés, bons réflexes et limites à connaître.",
"kicker": "Formation des équipes",
"h1": "Former vos employés à leurs nouveaux outils d’IA",
"intro": "Un outil que personne n’ose utiliser ne sert à rien. Nous présentons à vos équipes ce qu’il fait, comment lui parler et où s’arrêter.",
"service": {"nom": "Formation des équipes à l’intelligence artificielle"},
"prix": ("Prix", "Nous consulter", "selon le nombre de personnes"),
"sections": [
("Au programme", """<ul>
<li>Ce que l’IA sait faire, et ce qu’elle fait mal.</li>
<li>Écrire une demande claire pour obtenir un résultat utilisable.</li>
<li>Les informations à ne jamais copier dans un outil en ligne.</li>
<li>Vérifier une réponse avant de s’en servir.</li>
<li>Des exercices sur les tâches réelles de votre entreprise.</li>
</ul>"""),
("Pour qui", """<p>Pour vos employés, quel que soit leur niveau en informatique. La séance prend la forme d’une présentation devant l’équipe, appuyée sur les outils que vous avez choisis.</p>"""),
("Ce qu’il faut savoir", """<p>Il s’agit d’une prise en main interne, pas d’une formation certifiante : elle n’est pas certifiée Qualiopi et n’ouvre pas droit à un financement par votre OPCO.</p>"""),
],
"faq": [
("La formation peut-elle se faire sans audit ?", "Écrivez-nous en précisant les outils déjà utilisés : nous vous dirons si nous pouvons aider."),
],
"voir": ["ai-act-formation-ia-entreprise", "assistant-ia-entreprise", "audit-ia-lyon", "automatisation-ia-pme"],
},
{
"slug": "ai-act-formation-ia-entreprise",
"court": "AI Act et formation",
"titre": "AI Act : la formation à l’IA est-elle obligatoire ?",
"description": "Article 4 de l’AI Act, version de juillet 2026 : ce qu’une entreprise qui utilise l’IA doit faire pour ses équipes, et par où commencer.",
"kicker": "Règlement européen sur l’IA",
"h1": "AI Act : faut-il former ses salariés à l’IA ?",
"intro": "Si vos salariés utilisent un outil d’IA au travail, le règlement européen sur l’IA vous concerne. Voici ce qu’il demande, sans jargon.",
"sections": [
("Ce que dit l’article 4", """<p>Depuis le 2 février 2025, les entreprises qui fournissent ou utilisent des systèmes d’IA ont une obligation sur la « maîtrise de l’IA » de leur personnel. Le <a href="https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=OJ%3AL_202601744" rel="noopener">règlement (UE) 2026/1744</a> l’a réécrite en juillet 2026 : elles prennent des mesures pour favoriser le développement de cette maîtrise. Elles n’ont pas à garantir un niveau précis pour chaque personne.</p>"""),
("Une petite entreprise est-elle concernée ?", """<p>Oui, dès qu’elle utilise l’IA pour son travail. Dans ses <a href="https://digital-strategy.ec.europa.eu/fr/faqs/ai-literacy-questions-answers" rel="noopener">questions et réponses</a>, la Commission européenne prend l’exemple de salariés qui utilisent ChatGPT : ils doivent être informés des risques, comme les réponses fausses présentées avec assurance (les « hallucinations »).</p>"""),
("Faut-il un certificat ?", """<p>Non, d’après la même page de la Commission. Les mesures à prendre dépendent de votre activité, de vos outils et des connaissances de vos équipes. Vous pouvez tenir un registre interne des formations et des consignes données.</p>"""),
("Quatre actions pour commencer", """<ul>
<li>Lister les outils d’IA réellement utilisés, y compris à titre personnel pour le travail.</li>
<li>Écrire une règle simple : quelles données on peut leur confier, et lesquelles jamais.</li>
<li>Présenter à chaque équipe les usages et les limites qui la concernent.</li>
<li>Noter la date, les participants et le contenu.</li>
</ul>"""),
("Ce que nous pouvons faire", """<p>Nous préparons une présentation adaptée à vos métiers et à vos outils, devant vos employés. Ce n’est ni une certification ni un conseil juridique : pour un avis sur votre situation, consultez un juriste. Informations à jour en décembre 2026.</p>"""),
],
"faq": [
("Votre formation donne-t-elle un certificat ?", "Non. C’est une prise en main interne, sans certification Qualiopi."),
("Suffit-elle pour être en règle ?", "C’est une des mesures possibles, pas une attestation de conformité. D’autres obligations du règlement peuvent s’appliquer selon l’usage que vous faites de l’IA."),
],
"voir": ["formation-ia-entreprise-lyon", "audit-ia-lyon", "ia-locale-entreprise"],
},
{
"slug": "creation-site-internet-lyon",
"court": "Site internet",
"titre": "Création de site internet à Lyon dès 100 € | LF Cloud",
"description": "Création ou refonte de site internet à Lyon pour commerçants, artisans et indépendants. De 100 à 200 €, maintenance en option.",
"kicker": "Site internet",
"h1": "Un site internet clair pour votre commerce, à Lyon",
"intro": "Vos clients cherchent vos horaires, votre adresse et ce que vous faites. Un site simple et à jour répond à ces trois questions.",
"service": {"nom": "Création et refonte de sites internet", "min": 100, "max": 200},
"prix": ("Hors maintenance", "100 à 200 €", "maintenance en option"),
"sections": [
("Nouveau site ou remise à neuf", """<p>Nous créons votre premier site ou nous reprenons celui que vous avez : présentation plus claire, lecture confortable sur téléphone, informations à jour.</p>"""),
("Pour qui", """<ul>
<li>Fleuristes, boulangers, coiffeurs et autres commerces de quartier.</li>
<li>Artisans qui veulent montrer leurs réalisations.</li>
<li>Indépendants et petites structures qui démarrent.</li>
</ul>"""),
("Ce qu’il faut préparer", """<ul>
<li>Quelques photos de votre activité.</li>
<li>Vos horaires, votre adresse et vos moyens de contact.</li>
<li>La liste de vos produits ou services.</li>
<li>Un site que vous aimez bien, pour donner une direction.</li>
</ul>
<p>Le nom de domaine, l’hébergement et la maintenance se décident ensemble avant de commencer.</p>"""),
],
"faq": [
("Pouvez-vous reprendre un site existant ?", "Oui, la refonte fait partie du service."),
],
"voir": ["ia-artisans-commercants", "audit-ia-lyon", "assistant-ia-entreprise"],
},
{
"slug": "automatisation-ia-pme",
"court": "TPE et PME",
"titre": "Automatisation par l’IA pour TPE et PME à Lyon | LF Cloud",
"description": "E-mails, devis, comptes rendus, saisie, recherche dans les documents : exemples de tâches qu’une TPE ou PME peut automatiser avec l’IA.",
"kicker": "L’IA dans votre entreprise",
"h1": "Automatiser les tâches répétitives de votre entreprise",
"intro": "Le bon point de départ n’est pas l’outil, c’est la tâche qui revient chaque semaine et que personne n’aime faire.",
"service": {"nom": "Automatisation de tâches par l’intelligence artificielle"},
"sections": [
("Des exemples par tâche", """<h3>E-mails et demandes entrantes</h3>
<p>Trier les messages, repérer les urgences et préparer des réponses à valider.</p>
<h3>Devis et relances</h3>
<p>Partir de notes ou d’une demande client pour rédiger un devis, puis préparer la relance.</p>
<h3>Réunions et rendez-vous</h3>
<p>Transformer des notes en compte rendu avec les décisions et les prochaines actions.</p>
<h3>Factures et formulaires</h3>
<p>Extraire les informations utiles d’un document pour éviter la double saisie.</p>
<h3>Recherche dans vos documents</h3>
<p>Retrouver une procédure, un contrat ou une réponse déjà donnée sans fouiller dix dossiers.</p>"""),
("Comment choisir la première tâche", """<ul>
<li>Elle revient souvent.</li>
<li>Elle suit à peu près toujours les mêmes étapes.</li>
<li>Une erreur se voit et se corrige facilement.</li>
</ul>
<p>Les décisions qui engagent un client, un salarié ou de l’argent restent prises par une personne.</p>"""),
("Et ensuite", """<p>Nous étudions vos tâches pendant l’audit, puis nous mettons en place les outils retenus après votre accord et nous les présentons à vos équipes.</p>"""),
],
"faq": [
("L’automatisation remplace-t-elle des employés ?", "Notre étude indique pour chaque tâche automatisée les nouvelles missions des personnes concernées, pour que le temps gagné soit utilisé."),
],
"voir": ["audit-ia-lyon", "assistant-ia-entreprise", "formation-ia-entreprise-lyon"],
},
{
"slug": "ia-cabinets-avocats-experts-comptables",
"court": "Cabinets",
"titre": "IA pour cabinets d’avocats et d’expertise comptable à Lyon",
"description": "Avocats, experts-comptables, assurance : utiliser l’IA quand les dossiers sont confidentiels. IA en local ou en ligne, à Lyon.",
"kicker": "Cabinets et sociétés de services",
"h1": "L’IA dans un cabinet quand les dossiers sont confidentiels",
"intro": "Avocats, experts-comptables, courtiers en assurance : vos journées sont pleines de lecture et de rédaction, sur des informations que vous n’avez pas le droit de laisser circuler.",
"service": {"nom": "Intégration de l’IA dans les cabinets et sociétés de services"},
"sections": [
("Le point à régler en premier", """<p>Le secret professionnel s’applique quel que soit l’outil. Copier une pièce d’un dossier dans un service grand public n’est pas un geste anodin. Les instances de ces professions ont publié leurs propres recommandations sur l’IA : elles servent de base à notre étude.</p>"""),
("Deux voies possibles", """<h3>L’IA en local</h3>
<p>Le modèle est installé sur les machines du cabinet : les documents ne partent pas chez un éditeur.</p>
<h3>Un service en ligne bien choisi</h3>
<p>Avec une offre professionnelle, après avoir vérifié le lieu de traitement, la réutilisation des données et les engagements écrits de l’éditeur.</p>"""),
("Des usages concrets", """<ul>
<li>Résumer une pièce longue avant de la lire en détail.</li>
<li>Préparer un premier projet de courrier.</li>
<li>Retrouver une clause ou un précédent dans vos propres dossiers.</li>
<li>Mettre au propre un compte rendu de rendez-vous.</li>
</ul>
<p>Le professionnel relit et signe. Nous ne donnons pas de conseil juridique : la conformité de l’usage se valide selon les règles de votre profession.</p>"""),
],
"faq": [
("Pouvez-vous installer l’IA sans que les dossiers sortent du cabinet ?", "C’est le principe de l’IA en local : le modèle tourne sur vos machines. Le matériel nécessaire est précisé après étude."),
],
"voir": ["ia-locale-entreprise", "audit-ia-lyon", "formation-ia-entreprise-lyon"],
},
{
"slug": "ia-artisans-commercants",
"court": "Artisans et commerçants",
"titre": "IA pour artisans et commerçants à Lyon | LF Cloud",
"description": "Devis, messages clients, textes pour la boutique : comment un artisan ou un commerçant à Lyon peut gagner du temps avec l’IA.",
"kicker": "Artisans et commerçants",
"h1": "L’IA pour les artisans et commerçants : moins de papiers le soir",
"intro": "Quand la journée est finie à l’atelier ou en boutique, il reste souvent l’écrit. Une partie peut être préparée par un assistant IA.",
"service": {"nom": "Accompagnement IA des artisans et commerçants"},
"sections": [
("Ce qu’on peut lui confier", """<ul>
<li>Mettre en forme un devis à partir de quelques notes dictées sur le chantier.</li>
<li>Préparer la réponse à un message ou à un avis client.</li>
<li>Écrire le texte d’une affiche, d’une fiche produit ou d’une publication.</li>
<li>Transformer une liste en planning ou en rappel clair.</li>
</ul>"""),
("Commencer petit", """<p>Pas besoin de tout changer. On choisit une seule tâche, on l’essaie sur de vrais exemples, et on garde l’outil seulement s’il fait gagner du temps.</p>"""),
("Être trouvé par vos clients", """<p>Si vous n’avez pas encore de site, ou s’il date, nous pouvons aussi le créer ou le refaire pour 100 à 200 € hors maintenance.</p>"""),
],
"faq": [
("Faut-il être à l’aise avec l’informatique ?", "Non. Si vous savez envoyer un message sur votre téléphone, vous pouvez apprendre à utiliser un assistant."),
],
"voir": ["creation-site-internet-lyon", "assistant-ia-entreprise", "automatisation-ia-pme"],
},
{
"slug": "faq",
"court": "Questions fréquentes",
"titre": "Questions fréquentes sur l’IA en entreprise | LF Cloud",
"description": "Prix, confidentialité des données, matériel, formation, déroulement : les réponses de LF Cloud, prestataire IA à Lyon.",
"kicker": "Questions fréquentes",
"h1": "Les questions que l’on nous pose",
"intro": "Si la vôtre n’y est pas, écrivez-nous.",
"sections": [],
"faq": [
("Que fait LF Cloud ?", "Nous aidons les entreprises à utiliser l’IA : audit et conseil, assistants sur mesure, IA en local, formation des équipes. Nous créons aussi des sites internet."),
("Où êtes-vous ?", "Nous sommes à Lyon. La première rencontre se fait dans votre entreprise ; pour une adresse éloignée, écrivez-nous d’abord."),
("Combien coûte une prestation ?", "L’étude détaillée coûte de 400 à 600 €. L’installation d’une IA en local commence à 1 000 € hors matériel. Un site internet coûte de 100 à 200 € hors maintenance. Pour les assistants et la formation, consultez-nous."),
("Installez-vous quelque chose sans mon accord ?", "Non. Nous présentons des pistes, puis une étude, et nous n’installons qu’après votre accord."),
("Qui paie l’abonnement à l’outil d’IA ?", "L’abonnement est souscrit à votre nom et réglé directement à son éditeur."),
("Mes données restent-elles confidentielles ?", "Cela dépend de la solution. En local, vos documents restent sur vos machines. En ligne, nous vérifions les conditions de l’éditeur avant de recommander une offre."),
("Faut-il acheter du matériel ?", "Pas pour un service en ligne. Pour une IA en local, oui : le matériel s’ajoute au prix de l’installation."),
("La formation est-elle finançable par un OPCO ?", "Non. C’est une prise en main interne, sans certification Qualiopi."),
("Qui sera mon interlocuteur ?", "Les deux associés : Axel pour la relation client et l’organisation, Éloi pour la technique."),
("Êtes-vous liés à un éditeur d’IA ?", "Non. LF Cloud n’est affiliée ni à Anthropic, éditeur de Claude, ni aux éditeurs des autres outils cités."),
],
"voir": ["audit-ia-lyon", "ia-locale-entreprise", "automatisation-ia-pme"],
},
{
"slug": "mentions-legales",
"court": "Mentions légales",
"titre": "Mentions légales et données personnelles | LF Cloud",
"description": "Éditeur, hébergeur et traitement des données personnelles du site lfcloud.fr.",
"kicker": "Informations légales",
"h1": "Mentions légales et données personnelles",
"intro": "Qui édite ce site, où il est hébergé et ce que deviennent vos informations.",
"sections": [
("Éditeur", """<p>Site édité par Axel Legroux et Éloi Forgeot d’Arc, porteurs du projet LF Cloud, à Lyon. L’entreprise est en cours de création et n’est pas encore immatriculée.</p>
<p>Contact : <a href="mailto:axel.legroux@lfcloud.fr">axel.legroux@lfcloud.fr</a> et <a href="mailto:eloi.forgeotdarc@lfcloud.fr">eloi.forgeotdarc@lfcloud.fr</a>.</p>"""),
("Hébergeur", """<p>OVH SAS, société au capital de 50&nbsp;000&nbsp;000&nbsp;€, RCS Lille Métropole 424 761 419 00045.<br>2 rue Kellermann, 59100 Roubaix, France. Téléphone : 1007.</p>"""),
("Données personnelles", """<p>Le formulaire de contact recueille votre nom, votre e-mail, votre message et, si vous les donnez, le nom de votre entreprise et votre téléphone. Ces informations sont envoyées par e-mail aux personnes cochées et servent uniquement à vous répondre. Elles ne sont ni vendues ni transmises à des tiers à des fins commerciales.</p>
<p>Elles sont conservées le temps de traiter votre demande, et au plus trois ans après le dernier échange. Comme tout hébergeur, OVH tient des journaux techniques (dont l’adresse IP) pour la sécurité du service.</p>
<p>Vous pouvez demander l’accès, la correction ou la suppression de vos données, ou vous opposer à leur utilisation, en écrivant aux adresses ci-dessus. Vous pouvez aussi saisir la <a href="https://www.cnil.fr" rel="noopener">CNIL</a>.</p>"""),
("Cookies", """<p>Ce site ne dépose aucun cookie publicitaire ni outil de mesure d’audience.</p>"""),
("Crédits", """<p>Police Open Sans (<a href="/assets/open-sans-LICENSE.txt">licence</a>). Fond animé AeroShards de React Bits (<a href="/LICENSE-react-bits.md">licence</a>).</p>"""),
],
"faq": [],
"voir": [],
},
]
