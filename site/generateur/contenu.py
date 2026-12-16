# Contenu des pages secondaires de lfcloud.fr.
# Modifier ici puis lancer : python3 site/generateur/pages.py
# Règle : uniquement des faits vrais. Pas de client, d'avis, de chiffre ni de label inventé.

SERVICES = [
    ("assistant-ia-entreprise", "IA sur mesure"),
    ("creation-site-internet-lyon", "Site internet"),
    ("audit-ia-lyon", "Conseil IA"),
    ("ia-locale-entreprise", "IA en local"),
    ("formation-ia-entreprise-lyon", "Formation IA"),
    ("ai-act-formation-ia-entreprise", "AI Act et formation"),
]
METIERS = [
    ("automatisation-ia-pme", "TPE et PME"),
    ("ia-cabinets-avocats-experts-comptables", "Cabinets"),
    ("ia-artisans-commercants", "Artisans et commerçants"),
]

PAGES = [
{
"slug": "audit-ia-lyon",
"court": "Conseil IA",
"titre": "Conseil et audit IA à Lyon pour les entreprises | LF Cloud",
"description": "Conseil IA à Lyon : nous étudions le travail de vos équipes et vous remettons un bilan de ce que l’IA peut apporter. Sans rien installer.",
"kicker": "Conseil et formation IA",
"h1": "Conseil IA à Lyon : un bilan clair, sans installation",
"intro": "Vous voulez savoir ce que l’IA changerait chez vous sans rien installer ? Nous étudions votre travail, nous vous conseillons, et vous décidez seul de la suite.",
"service": {"nom": "Conseil et audit en intelligence artificielle"},
"prix": ("À partir de", "150\u00a0€", "analyse 50\u00a0€ et bilan 100\u00a0€ ; 200\u00a0€ avec la formation de vos équipes (indicatif)"),
"sections": [
("Comment ça se passe", """<p>Après un premier entretien, vous nous montrez votre travail de deux façons :</p>
<ul>
<li><strong>À distance :</strong> vos équipes nous transmettent des comptes rendus en vidéo ou des textes détaillés sur ce que fait chaque service ou chaque employé.</li>
<li><strong>Sur place :</strong> nous venons quelques heures, nous regardons ce que chacun fait et nous prenons des notes.</li>
</ul>"""),
("Ce que contient le bilan", """<ul>
<li>Les tâches répétitives de chaque poste concerné.</li>
<li>Ce que l’IA peut prendre en charge, et ce qu’il vaut mieux laisser à un humain.</li>
<li>Les outils recommandés, avec leur coût.</li>
<li>Les quotas d’usage prévus par employé.</li>
<li>Ce que votre entreprise y gagnerait.</li>
</ul>
<p>Nous n’installons rien et il n’y a pas de devis : vous gardez le bilan et vous en faites ce que vous voulez.</p>"""),
("Former vos équipes", """<p>En option, nous présentons l’IA à vos employés : environ 50 € de plus, soit 200 € au total. <a href="/formation-ia-entreprise-lyon/">Voir la formation</a>.</p>"""),
("Les prix", """<p>L’analyse coûte environ 50 € et le bilan environ 100 € : le bilan va avec l’analyse, donc le conseil commence à 150 €. La formation de vos équipes, en option, ajoute environ 50 €. Ces prix sont indicatifs et changent peu avec la taille de l’entreprise. Il n’y a pas de devis en ligne.</p>"""),
],
"faq": [
("Faut-il déjà utiliser l’IA pour demander un conseil ?", "Non. Le bilan sert justement à savoir par où commencer."),
("Le conseil oblige-t-il à installer quelque chose ?", "Non. Vous recevez des recommandations et vous choisissez librement la suite."),
],
"voir": ["automatisation-ia-pme", "assistant-ia-entreprise", "formation-ia-entreprise-lyon"],
},
{
"slug": "assistant-ia-entreprise",
"court": "IA sur mesure",
"titre": "IA sur mesure pour votre entreprise à Lyon | LF Cloud",
"description": "Bilan de vos activités, proposition chiffrée, puis installation de l’IA adaptée à votre entreprise : environ 400\u00a0€ au total, le devis varie selon sa taille.",
"kicker": "Votre IA sur mesure",
"h1": "Une IA installée selon le travail de votre entreprise",
"intro": "Nous regardons d’abord ce que fait votre entreprise, nous vous disons ce que l’IA peut lui apporter, puis nous installons ce que vous avez validé. Il n’y a pas de formule toute faite.",
"service": {"nom": "IA sur mesure pour entreprise : bilan et installation"},
"prix": ("Prix final, environ", "400\u00a0€", "dont 100\u00a0€ de bilan ; le devis varie selon la taille de l’entreprise (indicatif)"),
"sections": [
("1. L’entretien et l’observation", """<p>Après un premier entretien, vous nous montrez votre travail de deux façons :</p>
<ul>
<li><strong>À distance :</strong> vos équipes nous transmettent des comptes rendus en vidéo ou des textes détaillés sur ce que fait chaque service ou chaque employé.</li>
<li><strong>Sur place :</strong> nous venons quelques heures, nous regardons ce que chacun fait et nous prenons des notes.</li>
</ul>"""),
("2. Le bilan préalable", """<p>Après analyse, nous vous présentons ce que vous pourriez améliorer : ce que l’IA peut prendre en charge, et ce que votre entreprise y gagnerait.</p>"""),
("3. Le devis", """<p>Chaque amélioration proposée est reprise avec son prix. Vous décidez ensuite.</p>"""),
("4. L’installation", """<p>Après votre accord, nous installons ce qui convient à votre entreprise. Par exemple :</p>
<ul>
<li>des comptes Claude pour la comptabilité ;</li>
<li>une IA en local pour la gestion de vos clients.</li>
</ul>
<p>Tout dépend de vous. Nous pouvons aussi assurer la maintenance du système.</p>"""),
("5. Le bilan final", """<p>Avec le dirigeant, nous passons en revue tout ce qui a été fait. La formation de vos employés vient ensuite, si vous la demandez.</p>"""),
("L’IA en local, en option", """<p>C’est possible, pour environ 800 € d’installation : il faut en plus acheter du matériel, l’installation demande plus de main-d’œuvre et la maintenance coûte davantage. Elle est aussi moins performante qu’une grande IA en ligne comme Claude. Elle se justifie surtout quand vos données doivent rester chez vous. <a href="/ia-locale-entreprise/">En savoir plus sur l’IA en local</a>.</p>"""),
("Les prix", """<p>L’entretien préalable est gratuit. Une installation revient à environ 400 € au total, bilan compris. Le bilan (environ 100 €) est validé avec vous avant l’observation. Le devis, lui, varie selon la taille de l’entreprise et ce que vous faites installer. La formation, si vous la demandez ensuite, coûte environ 50 € la séance. Les abonnements aux outils d’IA, pris à votre nom, et le matériel éventuel s’ajoutent. Il n’y a pas de devis en ligne.</p>"""),
],
"faq": [
("Mes données servent-elles à entraîner le modèle ?", "Cela dépend de l’éditeur et de l’offre choisie. C’est un des points que nous vérifions avant de vous recommander un abonnement."),
("Une IA peut-elle se tromper ?", "Oui. Nous organisons le travail pour qu’une personne relise tout ce qui sort de l’entreprise."),
],
"voir": ["ia-locale-entreprise", "formation-ia-entreprise-lyon", "audit-ia-lyon"],
},
{
"slug": "ia-locale-entreprise",
"court": "IA en local",
"titre": "IA locale en entreprise à Lyon : vos données chez vous",
"description": "Un modèle de langage sur vos propres machines : vos documents restent chez vous. Une option plus coûteuse qu’une IA en ligne.",
"kicker": "IA en local",
"h1": "L’IA en local : un modèle de langage sur vos propres machines",
"intro": "Au lieu d’envoyer vos textes à un service en ligne, le modèle tourne chez vous. Vos documents ne quittent pas l’entreprise.",
"service": {"nom": "Installation d’une IA en local (LLM sur site)"},
"prix": ("Installation, environ", "800\u00a0€", "matériel à acheter en plus ; maintenance plus coûteuse qu’en ligne (indicatif)"),
"sections": [
("Quand c’est le bon choix", """<ul>
<li>Vous traitez des données confidentielles : dossiers clients, santé, finances, secret professionnel.</li>
<li>Vous voulez savoir précisément où vont vos informations.</li>
<li>Vous préférez investir dans une machine plutôt que payer un abonnement par utilisateur.</li>
<li>L’outil doit continuer à fonctionner sans connexion internet.</li>
</ul>"""),
("Quand ce n’est pas le bon choix", """<p>L’IA en local coûte plus cher : environ 800 € d’installation, avec du matériel à acheter en plus, plus de main-d’œuvre à l’installation et une maintenance plus lourde. Elle est aussi moins performante qu’une grande IA en ligne comme Claude. Si vos données ne sont pas sensibles, un abonnement est souvent plus simple et moins cher. Nous vous le disons avant que vous dépensiez.</p>"""),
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
"prix": ("Environ", "50\u00a0€", "la séance, après une installation ; en option d’un conseil (dès 150\u00a0€), 200\u00a0€ au total (indicatif)"),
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
("La formation peut-elle se faire sans bilan ?", "Écrivez-nous en précisant les outils déjà utilisés : nous vous dirons si nous pouvons aider."),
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
"titre": "Création de site internet sur mesure à Lyon | LF Cloud",
"description": "Création ou refonte de site internet à Lyon : vous dites ce que vous voulez, nous le réalisons. Environ 100\u00a0€ plus la maintenance, à titre indicatif.",
"kicker": "Site internet",
"h1": "Un site internet clair pour votre commerce, à Lyon",
"intro": "Vos clients cherchent vos horaires, votre adresse et ce que vous faites. Un site simple et à jour répond à ces trois questions.",
"service": {"nom": "Création et refonte de sites internet"},
"prix": ("Environ", "100\u00a0€", "pour la création, plus la maintenance (indicatif)"),
"sections": [
("Comment ça se passe", """<p>Nous échangeons par téléphone ou par e-mail : vous nous dites ce que vous voulez sur votre site, et nous le réalisons.</p>"""),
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
("La maintenance", """<p>Une fois le site en ligne, nous pouvons l’entretenir et le tenir à jour. C’est une option, en plus du prix de création.</p>"""),
("Les prix", """<p>Environ 100 € pour la création, à titre indicatif, plus la maintenance si vous la souhaitez. Il n’y a pas de devis en ligne : tout se fait après un échange avec nous.</p>"""),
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
("Et ensuite", """<p>Nous étudions vos tâches pendant le bilan, puis nous mettons en place les outils retenus après votre accord et nous les présentons à vos équipes.</p>"""),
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
("Être trouvé par vos clients", """<p>Si vous n’avez pas encore de site, ou s’il date, nous pouvons aussi le créer ou le refaire pour environ 100 € hors maintenance.</p>"""),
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
("Que fait LF Cloud ?", "Trois offres sur mesure pour les entreprises : une IA adaptée à votre travail (bilan, installation, formation, maintenance), des sites internet, et du conseil et de la formation sur l’IA sans installation."),
("Où êtes-vous ?", "À Lyon. Le bilan peut se faire à distance, avec des comptes rendus en vidéo ou par écrit, ou lors d’une visite de quelques heures. Pour une adresse éloignée, écrivez-nous d’abord."),
("Combien coûte une prestation ?", "À titre indicatif : l’entretien préalable est gratuit. Une installation d’IA coûte environ 400\u00a0€ au total, bilan de 100\u00a0€ compris, et le devis varie selon la taille de l’entreprise ; une IA en local coûte environ 800\u00a0€ d’installation, matériel en plus. La formation après installation coûte environ 50\u00a0€ la séance. Le conseil commence à 150\u00a0€ (analyse 50\u00a0€ et bilan 100\u00a0€), et 200\u00a0€ avec la formation des équipes. Un site internet coûte environ 100\u00a0€, plus la maintenance."),
("Peut-on obtenir un devis en ligne ?", "Non. Le devis se fait uniquement après un échange avec nous."),
("Installez-vous quelque chose sans mon accord ?", "Non. Nous vous remettons un bilan préalable puis un devis, et nous n’installons qu’après votre accord."),
("Qui paie l’abonnement à l’outil d’IA ?", "L’abonnement est souscrit à votre nom et réglé directement à son éditeur."),
("Mes données restent-elles confidentielles ?", "Cela dépend de la solution. En local, vos documents restent sur vos machines. En ligne, nous vérifions les conditions de l’éditeur avant de recommander une offre."),
("Faut-il acheter du matériel ?", "Pas pour un service en ligne. Pour une IA en local, oui : le matériel s’ajoute à l’installation (environ 800 €), et la maintenance coûte aussi plus cher."),
("La formation est-elle finançable par un OPCO ?", "Non. C’est une prise en main interne, sans certification Qualiopi."),
("Qui sera mon interlocuteur ?", "Les deux associés : Axel pour la direction générale et l’administratif, Éloi pour la technique et le produit."),
("Êtes-vous liés à un éditeur d’IA ?", "Non. LF Cloud n’est affiliée ni à Anthropic, éditeur de Claude, ni aux éditeurs des autres outils cités."),
],
"voir": ["audit-ia-lyon", "ia-locale-entreprise", "automatisation-ia-pme"],
},
{
"slug": "a-propos",
"court": "À propos",
"titre": "À propos de nous | LF Cloud",
"description": "Qui est derrière LF Cloud : Axel Legroux et Éloi Forgeot d’Arc, à Lyon, ensemble sur chaque projet.",
"kicker": "LF Cloud",
"h1": "À propos de nous",
"intro": "Nous sommes deux lycéens lyonnais passionnés d’intelligence artificielle, âgés de 16 ans tous les deux. Ambitieux, nous suivons ensemble chaque projet et chaque entreprise, un par un.",
"equipe": [
("eloi", "Éloi Forgeot d’Arc", "Direction technique et produit", ["Expert IA", "Technique", "Hardware", "Produit"]),
("axel", "Axel Legroux", "Direction générale et administrative", ["Gestion", "Communication", "Administratif", "Produit"]),
],
"sections": [],
"faq": [],
"apres": ["chiffres"],
"voir": [],
},
{
"slug": "services",
"court": "Services",
"titre": "Services IA et sites internet pour les entreprises à Lyon | LF Cloud",
"description": "IA sur mesure, site internet, conseil et formation : les services de LF Cloud pour les entreprises à Lyon, avec leurs prix indicatifs.",
"kicker": "Nos services",
"h1": "Nos services pour les entreprises à Lyon",
"intro": "Trois offres sur mesure : une IA adaptée à votre travail, un site internet, ou du conseil et de la formation.",
"apres": ["offres", "besoins"],
"sections": [],
"faq": [],
"voir": [],
},
{
"slug": "methode",
"court": "Méthode",
"titre": "Notre méthode pour installer l’IA en entreprise | LF Cloud",
"description": "Entretien, bilan préalable, devis, installation, bilan final : comment LF Cloud met l’IA en place dans une entreprise à Lyon.",
"kicker": "Notre méthode",
"h1": "Comment nous travaillons avec vous",
"intro": "Nous regardons d’abord comment vous travaillez. Rien n’est installé avant votre accord.",
"avant": ["methode"],
"sections": [
("L’observation, à distance ou sur place", """<ul>
<li><strong>À distance :</strong> vos équipes nous transmettent des comptes rendus en vidéo ou des textes détaillés sur ce que fait chaque service ou chaque employé.</li>
<li><strong>Sur place :</strong> nous venons quelques heures, nous regardons ce que chacun fait et nous prenons des notes.</li>
</ul>"""),
("Ce que vous validez avant l’installation", """<p>Le bilan préalable dit ce que vous pourriez améliorer, le devis combien cela coûte. Vous décidez ensuite, sans obligation d’installer.</p>
<p>Vous voulez seulement le bilan, sans installation ? C’est notre <a href="/audit-ia-lyon/">offre de conseil</a>.</p>"""),
],
"faq": [],
"voir": ["audit-ia-lyon", "formation-ia-entreprise-lyon", "faq"],
},
{
"slug": "contact",
"court": "Contact",
"titre": "Contacter LF Cloud, prestataire IA à Lyon",
"description": "Écrivez à Axel et Éloi, de LF Cloud, à Lyon : WhatsApp, téléphone, formulaire et adresses e-mail.",
"kicker": "Contact",
"h1": "Écrivez-nous",
"intro": "",
"sans_entete": True,
"apres": ["formulaire"],
"sections": [],
"faq": [],
"voir": [],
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
<p>Contact : <a href="mailto:axel.legroux@lfcloud.fr">axel.legroux@lfcloud.fr</a> et <a href="mailto:eloi.forgeotdarc@lfcloud.fr">eloi.forgeotdarc@lfcloud.fr</a>.</p>
<p>Téléphone : <a href="tel:+33482534425">04&nbsp;82&nbsp;53&nbsp;44&nbsp;25</a>.</p>"""),
("Hébergeur", """<p>OVH SAS, société au capital de 50&nbsp;000&nbsp;000&nbsp;€, RCS Lille Métropole 424 761 419 00045.<br>2 rue Kellermann, 59100 Roubaix, France. Téléphone : 1007.</p>"""),
("Données personnelles", """<p>Le formulaire de contact recueille votre nom, votre e-mail, votre message et, si vous les donnez, le nom de votre entreprise et votre téléphone. Ces informations sont envoyées par e-mail aux personnes cochées et servent uniquement à vous répondre. Elles ne sont ni vendues ni transmises à des tiers à des fins commerciales.</p>
<p>Si vous nous écrivez sur WhatsApp, vos messages passent par ce service, édité par Meta, selon sa propre politique de confidentialité. Vous pouvez toujours préférer l’e-mail, le formulaire ou le téléphone.</p>
<p>Elles sont conservées le temps de traiter votre demande, et au plus trois ans après le dernier échange. Comme tout hébergeur, OVH tient des journaux techniques (dont l’adresse IP) pour la sécurité du service.</p>
<p>Vous pouvez demander l’accès, la correction ou la suppression de vos données, ou vous opposer à leur utilisation, en écrivant aux adresses ci-dessus. Vous pouvez aussi saisir la <a href="https://www.cnil.fr" rel="noopener">CNIL</a>.</p>"""),
("Cookies", """<p>Ce site ne dépose aucun cookie publicitaire ni outil de mesure d’audience. Le formulaire de contact utilise un seul cookie technique de session, créé quand l’image de vérification anti-robot s’affiche, uniquement pour vérifier votre réponse. Il disparaît à la fermeture du navigateur et ne sert à aucun suivi ; il ne demande donc pas votre consentement.</p>"""),
("Crédits", """<p>Photos de Lyon sur Unsplash : <a href="https://unsplash.com/fr/photos/h-aFVa7lWMM">Meg von Haartman</a>, <a href="https://unsplash.com/fr/photos/lACDVl97BMQ">Valentina Paurevic</a> et <a href="https://unsplash.com/fr/photos/VC6G1P8_6vA">Thomas K</a>.</p>"""),
],
"faq": [],
"voir": [],
},
]
