const PERS=(()=>{const FAM=[
 {n:"Leadership",c:"#fc8902",d:"Prendre l'initiative, viser des résultats, entraîner les autres."},
 {n:"Relation aux autres",c:"#26c2b7",d:"Faire confiance, aider, coopérer, rester humble."},
 {n:"Créativité",c:"#7a6ff0",d:"Imaginer, apprendre, accueillir la nouveauté."},
 {n:"Rigueur",c:"#2f80ed",d:"Organiser, tenir ses engagements, aller au bout, réfléchir avant d'agir."},
 {n:"Équilibre",c:"#e0457b",d:"Garder son calme, maîtriser ses réactions, tenir sous la pression."}
];
// t = [peu mobilisé, mobilisable, naturel], {P} = prénom
const T=[
 {id:"aff",f:0,n:"Affirmation de soi",d:"Prendre la main et orienter les décisions",
  t:["{P} laisse volontiers les autres prendre la direction et exprime ses avis avec retenue.","{P} sait prendre la main quand la situation l'exige, sans en faire un besoin permanent.","{P} prend naturellement la direction des opérations et donne son avis sans détour."],
  tal:"Prend l'initiative et assume la direction d'un projet.",vh:"Peut imposer ses vues et laisser peu de place aux autres.",vl:"Peut s'effacer au moment où il faudrait trancher."},
 {id:"amb",f:0,n:"Ambition",d:"Se fixer des objectifs élevés",
  t:["{P} vise un niveau d'exigence raisonnable ; la performance n'est pas son moteur principal.","{P} se fixe des objectifs ambitieux quand l'enjeu le justifie.","{P} se fixe des objectifs élevés et fait plus que ce qu'on attend."],
  tal:"Va au-delà de ce qui est demandé pour atteindre ses objectifs.",vh:"Peut mettre une pression excessive sur soi et sur les autres.",vl:"Peut manquer d'élan face à des objectifs exigeants."},
 {id:"ene",f:0,n:"Énergie",d:"Soutenir un rythme d'activité élevé",
  t:["{P} préfère un rythme posé et prend le temps de faire les choses.","{P} sait accélérer lors des pics d'activité puis revenir à un rythme plus calme.","{P} déborde d'activité et mène plusieurs choses de front."],
  tal:"Mène de nombreuses actions de front avec dynamisme.",vh:"Peut se disperser et imposer un rythme difficile à suivre.",vl:"Peut paraître en retrait quand le rythme s'accélère."},
 {id:"soc",f:0,n:"Sociabilité",d:"Aller spontanément vers les autres",
  t:["{P} apprécie les échanges en petit comité et se ressource au calme.","{P} est à l'aise en groupe comme en solo, selon les moments.","{P} va spontanément vers les autres et s'épanouit dans les environnements animés."],
  tal:"Crée facilement le contact et développe son réseau.",vh:"Peut mal vivre un travail solitaire et prolongé.",vl:"Peut négliger le réseau et les relations informelles."},
 {id:"con",f:1,n:"Confiance",d:"Prêter de bonnes intentions aux autres",
  t:["{P} accorde sa confiance progressivement, après avoir vérifié les intentions de chacun.","{P} fait confiance a priori tout en restant attentif aux signaux d'alerte.","{P} part du principe que les autres sont de bonne foi."],
  tal:"Accorde sa confiance et délègue facilement.",vh:"Peut manquer de vigilance face à des interlocuteurs mal intentionnés.",vl:"Peut freiner la délégation par excès de méfiance."},
 {id:"bie",f:1,n:"Bienveillance",d:"Être attentif aux besoins des autres",
  t:["{P} reste centré sur les objectifs et laisse à chacun la responsabilité de ses difficultés.","{P} prête attention aux autres lorsque la situation le demande.","{P} aime rendre service et se rend disponible pour les autres."],
  tal:"Se montre attentif aux besoins des autres et les soutient.",vh:"Peut s'oublier et avoir du mal à dire non.",vl:"Peut donner une impression de distance face aux difficultés des autres."},
 {id:"coo",f:1,n:"Coopération",d:"Rechercher l'entente plutôt que l'affrontement",
  t:["{P} n'hésite pas à entrer en confrontation quand cela lui paraît utile.","{P} recherche l'entente sans fuir les désaccords nécessaires.","{P} privilégie l'harmonie et cherche toujours le compromis."],
  tal:"Désamorce les tensions et cherche le compromis.",vh:"Peut éviter des désaccords qu'il faudrait traiter.",vl:"Peut créer des tensions par des échanges trop directs."},
 {id:"mod",f:1,n:"Modestie",d:"Rester discret sur ses réussites",
  t:["{P} a une haute opinion de ses capacités et le fait savoir.","{P} sait valoriser son travail sans se mettre en avant à l'excès.","{P} reste discret sur ses réussites et laisse volontiers la lumière aux autres."],
  tal:"Met en avant le collectif plutôt que sa propre personne.",vh:"Peut sous-estimer sa contribution et manquer de visibilité.",vl:"Peut agacer en occupant trop de place."},
 {id:"ima",f:2,n:"Imagination",d:"Produire des idées et des scénarios",
  t:["{P} préfère le concret et les idées éprouvées.","{P} sait imaginer des pistes nouvelles tout en restant ancré dans le réel.","{P} a l'esprit fertile et imagine facilement des solutions originales."],
  tal:"Imagine des idées et des scénarios originaux.",vh:"Peut se perdre dans les idées au détriment de la mise en œuvre.",vl:"Peut avoir du mal à sortir des sentiers battus."},
 {id:"cur",f:2,n:"Curiosité intellectuelle",d:"Aimer comprendre et manier les idées abstraites",
  t:["{P} s'intéresse avant tout aux sujets qui ont une utilité pratique immédiate.","{P} aime apprendre lorsque le sujet lui est utile.","{P} aime comprendre en profondeur et manier des idées abstraites."],
  tal:"Analyse les sujets complexes et prend de la hauteur.",vh:"Peut complexifier ce qui gagnerait à rester simple.",vl:"Peut négliger la prise de recul et l'analyse."},
 {id:"cha",f:2,n:"Goût du changement",d:"Rechercher la nouveauté et la variété",
  t:["{P} apprécie la stabilité et les méthodes qui ont fait leurs preuves.","{P} accepte le changement quand il est expliqué et justifié.","{P} aime la nouveauté et la variété, et teste volontiers d'autres façons de faire."],
  tal:"Accueille la nouveauté et fait évoluer les pratiques.",vh:"Peut changer de cap trop souvent.",vl:"Peut résister au changement."},
 {id:"est",f:2,n:"Sensibilité esthétique",d:"Être sensible à la beauté et à la forme",
  t:["{P} privilégie le fond et l'efficacité à la forme.","{P} est sensible à la qualité de la forme quand elle sert le propos.","{P} est très sensible à la beauté et au soin de la forme."],
  tal:"Soigne la forme et la qualité de présentation.",vh:"Peut passer trop de temps sur la forme.",vl:"Peut sous-estimer l'impact de la présentation."},
 {id:"org",f:3,n:"Organisation",d:"Structurer son travail et son environnement",
  t:["{P} s'accommode d'un certain désordre et travaille de façon souple.","{P} s'organise quand l'enjeu l'impose, sans rigidité.","{P} aime l'ordre et structure son travail avec méthode."],
  tal:"Structure son travail et garde une vision claire des priorités.",vh:"Peut devenir rigide face à l'imprévu.",vl:"Peut perdre des informations ou oublier des étapes."},
 {id:"fia",f:3,n:"Fiabilité",d:"Tenir ses engagements et respecter les règles",
  t:["{P} prend des libertés avec les règles quand elles lui semblent inutiles.","{P} respecte ses engagements tout en gardant une marge d'interprétation.","{P} tient parole et respecte scrupuleusement les règles."],
  tal:"Tient ses engagements : on peut compter sur sa parole.",vh:"Peut appliquer les règles à la lettre, même quand il faudrait s'adapter.",vl:"Peut décevoir par des engagements non tenus."},
 {id:"per",f:3,n:"Persévérance",d:"Se mettre au travail et aller jusqu'au bout",
  t:["{P} avance par à-coups, selon son envie du moment.","{P} mène ses tâches à terme, même si une échéance l'aide parfois à s'y mettre.","{P} se met rapidement au travail et va au bout de ce qui est engagé."],
  tal:"Va au bout de ce qui est engagé malgré les obstacles.",vh:"Peut s'acharner sur une tâche qu'il faudrait abandonner.",vl:"Peut procrastiner et laisser des projets inachevés."},
 {id:"pru",f:3,n:"Prudence",d:"Réfléchir avant d'agir",
  t:["{P} décide vite et préfère agir puis ajuster.","{P} pèse ses décisions importantes sans s'interdire d'agir vite.","{P} réfléchit longuement avant d'agir et évite les décisions hâtives."],
  tal:"Pèse les risques avant de s'engager.",vh:"Peut tarder à décider par crainte de se tromper.",vl:"Peut prendre des décisions hâtives."},
 {id:"ser",f:4,n:"Sérénité",d:"Aborder les situations sans inquiétude",
  t:["{P} est sensible aux incertitudes et anticipe ce qui pourrait mal tourner.","{P} garde la plupart du temps son calme, même si certaines situations l'inquiètent.","{P} aborde les situations avec calme ; peu de choses l'inquiètent."],
  tal:"Garde son calme face à l'incertitude.",vh:"Peut minimiser des risques réels.",vl:"Peut s'inquiéter au point de freiner l'action."},
 {id:"mai",f:4,n:"Maîtrise de soi",d:"Garder son sang-froid dans les échanges tendus",
  t:["{P} réagit vivement et ses émotions se voient.","{P} garde généralement son sang-froid, même si certaines situations l'agacent.","{P} reste maître de ses réactions, même dans les échanges tendus."],
  tal:"Garde son sang-froid dans les échanges difficiles.",vh:"Peut paraître détaché et difficile à lire.",vl:"Peut s'emporter et tendre les relations."},
 {id:"ass",f:4,n:"Assurance",d:"Être à l'aise dans les situations exposées",
  t:["{P} est plus à l'aise dans les contextes familiers ; s'exposer lui demande un effort.","{P} est à l'aise dans la plupart des situations, avec parfois un peu de gêne face à l'inconnu.","{P} est à l'aise face à l'inconnu et aux interlocuteurs impressionnants."],
  tal:"S'expose avec aisance, même face à des interlocuteurs exigeants.",vh:"Peut surestimer sa capacité à gérer l'inconnu.",vl:"Peut éviter les situations où il faudrait s'exposer."},
 {id:"res",f:4,n:"Résistance à la pression",d:"Rester efficace quand la charge monte",
  t:["{P} est affecté par la pression et a besoin de soutien dans les périodes difficiles.","{P} fait face à la pression habituelle ; les situations extrêmes lui demandent plus d'énergie.","{P} reste efficace sous la pression et fait face quand les choses se compliquent."],
  tal:"Reste efficace quand la pression monte.",vh:"Peut sous-estimer la charge qui pèse sur les autres.",vl:"Peut perdre ses moyens lors des pics d'activité."}
];
const THEMES=[
 {n:"Premières impressions",q:"Quel effet {P} produit-{il} sur les personnes qui {le} rencontrent pour la première fois ?",ids:["soc","ass","aff","con","mod","coo"]},
 {n:"Façon de travailler",q:"Comment {P} aborde-t-{il} son activité, et sur quoi se concentre-t-{il} en priorité ?",ids:["org","pru","per","amb","ene","fia","ima","cur","cha"]},
 {n:"Gestion des émotions",q:"Comment {P} vit-{il} et gère-t-{il} ses émotions, seul et face aux autres ?",ids:["ser","mai","res","bie"]}
];
// roue de style : angle mesuré depuis « rythme affirmé », dans le sens des aiguilles d'une montre vers « orientation personnes »
const STY=[
 {n:"Pionnier",k:["Direct","Décidé","Rapide"],p:"{P} avance vite, tranche sans détour et aime ouvrir de nouvelles voies. Sa priorité est le résultat ; les échanges sont brefs et orientés vers l'action. Il lui faut veiller à embarquer les autres dans son sillage."},
 {n:"Animateur",k:["Enthousiaste","Persuasif","Entraînant"],p:"{P} entraîne les autres par son énergie et sa conviction. Le contact est facile et l'enthousiasme communicatif. L'attention aux détails et au suivi peut passer au second plan."},
 {n:"Fédérateur",k:["Chaleureux","Ouvert","Rassembleur"],p:"{P} crée du lien, met les personnes en relation et fait vivre le collectif. La qualité des relations compte autant que les objectifs. Il lui faut parfois oser trancher quand le consensus tarde."},
 {n:"Médiateur",k:["À l'écoute","Patient","Conciliant"],p:"{P} écoute, apaise et cherche ce qui rapproche. Son calme rassure et facilite la coopération. Le changement brutal et le conflit ouvert lui coûtent davantage."},
 {n:"Pilier",k:["Stable","Fiable","Posé"],p:"{P} apporte de la constance et de la sérénité. On sait sur quoi compter avec {lui}. Les situations très mouvantes lui demandent plus d'efforts d'adaptation."},
 {n:"Analyste",k:["Rigoureux","Prudent","Précis"],p:"{P} examine les faits, mesure les risques et vise la justesse. Ses analyses sont fiables et argumentées. Le besoin de certitude peut ralentir certaines décisions."},
 {n:"Organisateur",k:["Méthodique","Structuré","Concret"],p:"{P} met de l'ordre, planifie et sécurise l'exécution. Son approche est concrète et orientée vers la qualité. Il lui faut parfois laisser de la place à l'improvisation."},
 {n:"Bâtisseur",k:["Exigeant","Déterminé","Efficace"],p:"{P} conjugue ambition et méthode pour construire des résultats solides. Exigeant envers {lui}-même comme envers les autres, {il} fixe le cap et s'y tient. La dimension relationnelle mérite parfois plus d'attention."},
 {n:"Polyvalent",k:["Adaptable","Nuancé","Souple"],p:"{P} ne montre pas de style dominant : {il} ajuste son comportement aux situations, tantôt moteur, tantôt en soutien. Cette souplesse est un atout, à condition de savoir quand prendre position."}
];
const TALROWS=["Entraîner","Coopérer","Concevoir","Réaliser","Tenir"];
const TAL=[
 {r:0,n:"Convaincre",ids:["aff","soc"]},{r:0,n:"Diriger",ids:["aff","amb","ass"]},{r:0,n:"Créer du lien",ids:["soc","bie","con"]},
 {r:1,n:"Écouter et soutenir",ids:["bie","coo"]},{r:1,n:"Travailler en équipe",ids:["coo","con","mod"]},{r:1,n:"Communiquer avec tact",ids:["mai","coo","bie"]},
 {r:2,n:"Imaginer",ids:["ima","cha"]},{r:2,n:"Analyser",ids:["cur","pru"]},{r:2,n:"Anticiper",ids:["pru","org"]},
 {r:3,n:"Entreprendre",ids:["ene","amb","cha"]},{r:3,n:"Organiser",ids:["org","fia"]},{r:3,n:"Finaliser",ids:["per","fia","amb"]},
 {r:4,n:"Garder son calme",ids:["ser","mai"]},{r:4,n:"Résister à la pression",ids:["res","ene"]},{r:4,n:"Rebondir",ids:["res","ass","ser"]}
];
const TLV=[["Signature",8.5,"#fc8902"],["Affirmé",7,"#ffb45c"],["Disponible",5,"#26c2b7"],["En devenir",3.5,"#8fd9d3"],["Peu présent",0,"#d3d9dd"]];
// facteurs de risque : [id, signe] ; un signe -1 inverse le score (11 - s)
const RISK=[
 {n:"Manque d'assurance",ids:[["ass",-1],["ser",-1]],d:"Doute de ses capacités, hésite à s'exposer."},
 {n:"Rigidité face à l'imprévu",ids:[["org",1],["cha",-1],["pru",1]],d:"Supporte mal que les plans changent."},
 {n:"Tendance à imposer ses vues",ids:[["aff",1],["coo",-1],["mod",-1]],d:"Peut passer en force et laisser peu de place aux autres."},
 {n:"Distance émotionnelle",ids:[["bie",-1],["soc",-1],["mai",1]],d:"Peut paraître froid ou difficile à approcher."},
 {n:"Procrastination",ids:[["per",-1],["amb",-1]],d:"Repousse les tâches et peine à s'y mettre."},
 {n:"Inquiétude",ids:[["ser",-1],["res",-1]],d:"Anticipe le pire et se laisse gagner par le stress."},
 {n:"Impulsivité",ids:[["pru",-1],["mai",-1]],d:"Réagit ou décide sous le coup de l'émotion."},
 {n:"Dispersion",ids:[["cha",1],["ene",1],["org",-1]],d:"Lance beaucoup de choses sans toujours les terminer."}
];
// comportements clés : x et y = traits ; q = [x+y+, x+y-, x-y+, x-y-] ; chaque case : nom, portrait, comprendre (3), à l'excès ou sous stress (3)
const CC=[
 {n:"Entrer en relation",s:"Contact",x:"soc",y:"bie",xl:"Va vers les autres",yl:"S'implique dans la relation",q:[
  ["Chaleureux","{P} va facilement vers les autres et s'investit sincèrement dans la relation.",["Crée rapidement un climat de confiance.","S'intéresse à la personne autant qu'au sujet.","Entretient ses relations dans la durée."],["Peut s'engager dans trop de relations à la fois.","Peut prendre à cœur les difficultés des autres.","Peut avoir du mal à garder ses distances."]],
  ["Réseauteur","{P} multiplie les contacts avec aisance tout en gardant une certaine distance.",["Noue facilement des contacts nouveaux.","Reste centré sur les objectifs de l'échange.","Sait passer d'un interlocuteur à l'autre."],["Peut donner une impression de relation superficielle.","Peut délaisser les relations qui ne servent plus.","Peut paraître pressé dans l'échange."]],
  ["Attentionné","{P} prend son temps pour aller vers les autres, mais s'implique profondément une fois la relation créée.",["Privilégie quelques relations de qualité.","Écoute avec attention.","Se montre fidèle et disponible pour ses proches."],["Peut attendre que les autres fassent le premier pas.","Peut se sentir mal à l'aise dans les grands groupes.","Peut se replier sur un cercle restreint."]],
  ["Réservé","{P} reste en retrait dans les premiers échanges et garde une distance professionnelle.",["Laisse l'autre s'exprimer en premier.","Sépare vie professionnelle et affect.","Reste factuel dans la relation."],["Peut paraître distant ou peu accessible.","Peut tarder à créer le contact.","Peut passer à côté d'opportunités de réseau."]]]},
 {n:"Collaborer",s:"Management",x:"aff",y:"coo",xl:"Prend l'ascendant",yl:"Recherche l'entente",q:[
  ["Leader fédérateur","{P} donne le cap tout en veillant à préserver l'entente dans l'équipe.",["Prend les décisions en associant les autres.","Désamorce les tensions avant qu'elles ne s'installent.","Assume son rôle sans écraser."],["Peut retarder une décision impopulaire.","Peut éviter de recadrer pour préserver le climat.","Peut s'épuiser à concilier les points de vue."]],
  ["Leader directif","{P} prend l'ascendant et assume la confrontation quand {il} le juge utile.",["Tranche vite et clairement.","Dit les choses sans détour.","Avance même en cas de désaccord."],["Peut imposer ses choix sans écoute suffisante.","Peut durcir le ton sous la pression.","Peut créer des tensions dans l'équipe."]],
  ["Coéquipier","{P} préfère contribuer au collectif plutôt que le diriger, dans un esprit d'entente.",["Soutient les décisions du groupe.","Facilite la coopération entre les personnes.","S'adapte au fonctionnement de l'équipe."],["Peut taire son désaccord.","Peut se ranger trop vite à l'avis des autres.","Peut manquer de poids dans les décisions."]],
  ["Indépendant","{P} préfère avancer à sa façon, sans diriger ni chercher le consensus à tout prix.",["Travaille en autonomie sur ses sujets.","Exprime franchement ses désaccords.","Défend son périmètre."],["Peut s'isoler de l'équipe.","Peut entrer en conflit sans le chercher.","Peut paraître peu impliqué dans le collectif."]]]},
 {n:"Convaincre",s:"Persuasion",x:"aff",y:"soc",xl:"S'affirme",yl:"Va vers les autres",q:[
  ["Persuasif","{P} s'affirme et va au contact pour rallier les autres à ses idées.",["Argumente avec énergie et conviction.","Sait captiver un auditoire.","Mobilise son réseau pour faire avancer ses idées."],["Peut monopoliser la parole.","Peut chercher à convaincre à tout prix.","Peut écouter moins les objections."]],
  ["Argumentateur","{P} défend ses positions avec fermeté, surtout sur le fond et en petit comité.",["Construit des arguments solides.","Tient sa position face à la contradiction.","Préfère les échanges ciblés aux grandes audiences."],["Peut paraître tranchant.","Peut négliger la dimension relationnelle.","Peut camper sur ses positions."]],
  ["Influence douce","{P} convainc par la relation plutôt que par l'affrontement.",["Crée un climat favorable avant d'argumenter.","Adapte son discours à l'interlocuteur.","Préfère suggérer qu'imposer."],["Peut renoncer à défendre son point de vue.","Peut diluer son message pour ne pas déplaire.","Peut manquer d'impact face à des interlocuteurs fermes."]],
  ["Discret","{P} laisse les faits parler pour {lui} plutôt que de chercher à persuader.",["S'appuie sur des preuves et des résultats.","Évite la surenchère verbale.","Intervient quand on le sollicite."],["Peut manquer de visibilité.","Peut voir ses idées reprises par d'autres.","Peut renoncer face à des interlocuteurs insistants."]]]},
 {n:"Se remettre en question",s:"Introspection",x:"mod",y:"cur",xl:"Reste humble",yl:"S'ouvre aux idées",q:[
  ["Ouvert à la critique","{P} accueille les remarques avec humilité et aime confronter ses idées.",["Demande volontiers un retour sur son travail.","Fait évoluer ses idées au contact des autres.","Reconnaît ses erreurs."],["Peut douter trop facilement de ses choix.","Peut se laisser influencer.","Peut relancer sans fin la réflexion."]],
  ["Pragmatique humble","{P} accepte les retours concrets mais s'intéresse peu aux débats d'idées.",["Corrige rapidement ce qui ne fonctionne pas.","Préfère les conseils pratiques.","Reste modeste sur ses réussites."],["Peut négliger la prise de recul.","Peut éviter les remises en cause de fond.","Peut accepter des critiques sans les discuter."]],
  ["Sûr de ses idées","{P} aime débattre, mais avec une forte confiance dans ses propres analyses.",["Défend ses idées avec des arguments construits.","Aime les échanges intellectuels.","Fait progresser le débat."],["Peut avoir du mal à admettre qu'{il} a tort.","Peut chercher à avoir le dernier mot.","Peut minimiser les critiques."]],
  ["Convaincu","{P} est sûr de sa façon de faire et remet rarement en cause ses pratiques.",["Agit avec assurance.","Ne se laisse pas déstabiliser par les critiques.","Garde le cap fixé."],["Peut ignorer des signaux d'alerte.","Peut répéter les mêmes erreurs.","Peut fermer la discussion."]]]},
 {n:"S'investir",s:"Engagement",x:"amb",y:"per",xl:"Vise haut",yl:"Va au bout",q:[
  ["Très engagé","{P} vise haut et se donne les moyens d'y arriver.",["Fait plus que ce qu'on lui demande.","Tient ses objectifs dans la durée.","Montre l'exemple par son implication."],["Peut s'oublier dans le travail.","Peut attendre le même niveau des autres.","Peut avoir du mal à lever le pied."]],
  ["Ambitieux par élans","{P} se fixe des objectifs élevés, avec une régularité variable.",["S'enthousiasme pour les projets ambitieux.","Donne beaucoup dans les moments clés.","Aime les défis nouveaux."],["Peut annoncer plus qu'{il} ne tient.","Peut se lasser en cours de route.","Peut laisser des projets inachevés."]],
  ["Régulier","{P} avance avec constance sur des objectifs raisonnables.",["Tient ses engagements au quotidien.","Travaille de façon régulière.","Mène les tâches jusqu'au bout."],["Peut se contenter de l'acquis.","Peut manquer d'ambition dans les objectifs.","Peut hésiter à viser plus haut."]],
  ["Équilibré","{P} préserve un équilibre et ne fait pas du travail sa priorité absolue.",["Garde de la distance avec la pression.","Préserve son énergie.","Relativise les enjeux."],["Peut manquer d'implication.","Peut repousser les tâches peu motivantes.","Peut décevoir les attentes élevées."]]]},
 {n:"Gérer son activité",s:"Priorités",x:"ene",y:"org",xl:"Soutient un rythme élevé",yl:"Structure son activité",q:[
  ["Efficace","{P} mène de nombreuses actions de front sans perdre le fil.",["Planifie et tient un rythme soutenu.","Hiérarchise rapidement les priorités.","Abat un volume de travail important."],["Peut se surcharger.","Peut tout vouloir contrôler.","Peut imposer son rythme aux autres."]],
  ["Multitâche","{P} déborde d'activité et passe volontiers d'un sujet à l'autre.",["Réagit vite aux urgences.","Gère plusieurs dossiers en parallèle.","Apporte du mouvement."],["Peut se disperser.","Peut oublier des étapes.","Peut laisser des dossiers en suspens."]],
  ["Méthodique","{P} préfère traiter les sujets un par un, avec ordre et application.",["Organise soigneusement son travail.","Avance pas à pas.","Livre un travail soigné."],["Peut être ralenti par l'urgence.","Peut mal vivre les changements de priorité.","Peut paraître lent."]],
  ["Au fil de l'eau","{P} gère son activité de façon souple, selon les besoins du moment.",["S'adapte aux demandes.","Garde de la marge pour l'imprévu.","Évite la sur-organisation."],["Peut manquer d'anticipation.","Peut se laisser déborder.","Peut perdre en visibilité sur ses priorités."]]]},
 {n:"Méthode de travail",s:"Méthode",x:"org",y:"pru",xl:"S'organise",yl:"Réfléchit avant d'agir",q:[
  ["Rigoureux","{P} planifie, vérifie et sécurise chaque étape.",["Anticipe les risques.","Respecte les procédures.","Livre un travail fiable."],["Peut devenir perfectionniste.","Peut ralentir pour tout vérifier.","Peut supporter mal l'imprévu."]],
  ["Organisé et réactif","{P} structure son travail et n'hésite pas à agir vite.",["Met en place des méthodes efficaces.","Décide rapidement dans un cadre clair.","Fait avancer les dossiers."],["Peut aller trop vite sur les détails.","Peut négliger certains risques.","Peut s'agacer des lenteurs."]],
  ["Réfléchi","{P} prend le temps d'analyser, sans formaliser beaucoup son organisation.",["Pèse ses choix.","Évite les décisions hâtives.","Garde de la souplesse dans sa façon de faire."],["Peut perdre du temps faute de méthode.","Peut hésiter longtemps.","Peut oublier certaines étapes."]],
  ["Intuitif","{P} avance à l'intuition et ajuste en chemin.",["Agit vite.","Improvise avec aisance.","S'adapte aux situations nouvelles."],["Peut commettre des erreurs d'inattention.","Peut négliger la préparation.","Peut décider trop vite."]]]},
 {n:"Innover",s:"Créativité",x:"ima",y:"cha",xl:"Imagine",yl:"Aime la nouveauté",q:[
  ["Innovant","{P} imagine des idées nouvelles et aime les mettre à l'épreuve.",["Propose des solutions originales.","Expérimente volontiers.","Pousse au renouvellement."],["Peut changer d'idée trop souvent.","Peut négliger l'existant.","Peut lasser par son besoin de nouveauté."]],
  ["Créatif dans la continuité","{P} a des idées, au service de l'amélioration de ce qui existe.",["Améliore les pratiques en place.","Propose des idées réalistes.","Respecte ce qui fonctionne."],["Peut hésiter devant une vraie rupture.","Peut limiter ses idées à l'existant.","Peut garder ses idées pour {lui}."]],
  ["Explorateur","{P} aime la nouveauté et l'expérimentation, plus que la production d'idées.",["Teste volontiers de nouveaux outils.","S'adapte aux évolutions.","Adopte vite les bonnes idées des autres."],["Peut suivre les modes.","Peut manquer d'idées propres.","Peut se disperser."]],
  ["Pragmatique","{P} privilégie les solutions éprouvées et concrètes.",["Applique ce qui a fait ses preuves.","Sécurise la mise en œuvre.","Évite les risques inutiles."],["Peut résister à l'innovation.","Peut manquer d'idées nouvelles.","Peut freiner les projets novateurs."]]]},
 {n:"S'adapter au changement",s:"Adaptabilité",x:"cha",y:"res",xl:"Aime la nouveauté",yl:"Résiste à la pression",q:[
  ["Agile","{P} accueille le changement avec intérêt et sang-froid.",["Rebondit vite.","Aide les autres à traverser le changement.","Voit les opportunités plutôt que les risques."],["Peut sous-estimer les difficultés des autres.","Peut changer trop vite.","Peut minimiser les risques."]],
  ["Enthousiaste fragile","{P} aime la nouveauté mais vit intensément les périodes d'incertitude.",["S'enthousiasme pour les projets nouveaux.","Est ouvert aux évolutions.","Apporte de l'élan."],["Peut s'épuiser dans les transitions longues.","Peut transmettre son stress.","Peut perdre ses repères."]],
  ["Stable et solide","{P} préfère la continuité mais reste solide quand le changement s'impose.",["Garde son calme dans les réorganisations.","Apporte de la stabilité à l'équipe.","Prend le temps de comprendre le changement."],["Peut tarder à adhérer.","Peut défendre l'existant.","Peut paraître réticent."]],
  ["Attaché aux repères","{P} a besoin de stabilité et vit le changement comme une épreuve.",["Préserve les pratiques qui fonctionnent.","Signale les risques du changement.","S'appuie sur ses habitudes."],["Peut résister fortement.","Peut se sentir déstabilisé.","Peut avoir besoin d'un accompagnement rapproché."]]]},
 {n:"Faire face au stress",s:"Résilience",x:"res",y:"ser",xl:"Résiste à la pression",yl:"Reste serein",q:[
  ["Imperturbable","{P} reste calme et efficace, même dans les situations les plus tendues.",["Garde la tête froide dans l'urgence.","Rassure son entourage.","Prend du recul rapidement."],["Peut sous-estimer les signaux de fatigue.","Peut paraître détaché face aux difficultés.","Peut minimiser le stress des autres."]],
  ["Efficace sous tension","{P} reste efficace dans l'urgence, mais l'inquiétude est présente en arrière-plan.",["Agit vite quand il le faut.","Anticipe les problèmes.","Se mobilise dans les crises."],["Peut ruminer après coup.","Peut s'user dans la durée.","Peut sur-préparer."]],
  ["Calme hors pression","{P} est serein au quotidien, mais les pics de charge le déstabilisent.",["Aborde les situations avec calme.","Garde une bonne humeur constante.","Relativise les petits problèmes."],["Peut perdre ses moyens dans l'urgence.","Peut tarder à réagir face à la crise.","Peut avoir besoin d'aide dans les rushs."]],
  ["Sensible au stress","{P} ressent fortement la pression et l'incertitude.",["Est vigilant aux risques.","Prépare soigneusement les échéances.","Signale tôt les difficultés."],["Peut se laisser submerger.","Peut transmettre son stress.","Peut avoir besoin de soutien régulier."]]]},
 {n:"Gérer ses émotions",s:"Autorégulation",x:"mai",y:"bie",xl:"Maîtrise ses réactions",yl:"Est sensible aux autres",q:[
  ["Empathie maîtrisée","{P} perçoit les émotions des autres sans se laisser déborder par les siennes.",["Accueille les émotions des autres avec calme.","Reste posé dans les échanges difficiles.","Apaise les tensions."],["Peut taire ses propres ressentis.","Peut porter les émotions des autres.","Peut paraître trop contrôlé."]],
  ["Contrôle et distance","{P} maîtrise ses émotions et reste centré sur les faits.",["Garde son sang-froid.","Prend des décisions rationnelles.","Ne se laisse pas affecter."],["Peut paraître froid.","Peut sous-estimer l'impact émotionnel des décisions.","Peut être difficile à lire."]],
  ["Sensibilité vive","{P} ressent fortement les choses, pour {lui} comme pour les autres.",["Montre une empathie sincère.","Réagit avec authenticité.","Perçoit vite les tensions."],["Peut se laisser envahir par les émotions.","Peut réagir à chaud.","Peut prendre les choses personnellement."]],
  ["Spontané","{P} exprime directement ce qu'{il} ressent et va à l'essentiel.",["Dit ce qu'{il} pense.","Évacue vite ses tensions.","Reste authentique."],["Peut blesser par des réactions vives.","Peut s'emporter.","Peut négliger le ressenti des autres."]]]},
 {n:"Prendre des risques",s:"Anticipation",x:"cha",y:"pru",xl:"Recherche la nouveauté",yl:"Réfléchit avant d'agir",q:[
  ["Audace calculée","{P} ose la nouveauté après avoir pesé les risques.",["Prend des risques mesurés.","Prépare ses initiatives.","Ose sortir du cadre quand cela en vaut la peine."],["Peut hésiter au dernier moment.","Peut trop analyser avant d'agir.","Peut rater des fenêtres d'opportunité."]],
  ["Audacieux","{P} se lance volontiers dans l'inconnu, sans trop calculer.",["Saisit les opportunités.","Agit vite.","Ose là où d'autres hésitent."],["Peut prendre des risques inconsidérés.","Peut décider sous le coup de l'enthousiasme.","Peut négliger les conséquences."]],
  ["Prudent","{P} privilégie la sécurité et réfléchit longuement avant de s'engager.",["Anticipe les risques.","Choisit les options éprouvées.","Protège l'organisation des erreurs."],["Peut freiner les initiatives.","Peut manquer d'audace.","Peut décider trop tard."]],
  ["Réactif","{P} préfère l'existant mais agit vite quand il faut décider.",["Décide sans tergiverser.","S'appuie sur son expérience.","Avance avec pragmatisme."],["Peut reproduire les mêmes choix.","Peut sous-estimer les risques nouveaux.","Peut décider sans analyse suffisante."]]]}
];

return {FAM,T,THEMES,CC,TAL,TALROWS,TLV,STY}})();
const MOTI=(()=>{const FAM=[
 {n:"Ce qui l'attire",q:"Quelles activités lui donnent de l'énergie ?",c:"#fc8902"},
 {n:"Sa façon de travailler",q:"Dans quel fonctionnement donne-t-{il} le meilleur ?",c:"#26c2b7"},
 {n:"Le cadre qui lui convient",q:"Quelles conditions entretiennent son engagement ?",c:"#2f80ed"},
 {n:"Ce qui donne du sens",q:"Pourquoi s'investit-{il} ?",c:"#7a6ff0"}
];
/* 20 leviers : 5 affirmations chacun (premiere personne), textes du rapport a la troisieme personne */
const T=[
 {id:"def",f:0,n:"Défi",d:"Relever des objectifs difficiles",
  it:["Avoir des objectifs ambitieux à atteindre","Me voir confier une mission que personne n'a encore réussie","Sortir de ma zone de confort","Résoudre un problème réputé difficile","Repousser mes limites"],
  t:["Les défis pour le défi ne motivent pas {P} : des objectifs clairs et atteignables lui conviennent mieux.","Un défi stimule {P} de temps en temps, à condition qu'il ait du sens.","{P} a besoin de défis : un objectif difficile {le} met en mouvement et la routine l'ennuie vite."],
  al:"Risque de lassitude dans un poste sans enjeu ni progression.",q:"Racontez un objectif difficile que vous avez atteint. Qu'est-ce qui vous a fait tenir ?",
  ok:"Les dossiers difficiles, les objectifs ambitieux",ko:"Les tâches sans enjeu, répétées à l'identique"},
 {id:"cre",f:0,n:"Création",d:"Inventer, concevoir, innover",
  it:["Imaginer des solutions nouvelles","Concevoir quelque chose qui n'existait pas","Avoir la liberté d'expérimenter","Améliorer les façons de faire existantes","Proposer des idées originales"],
  t:["{P} est à l'aise pour appliquer des solutions qui ont fait leurs preuves.","{P} apprécie de pouvoir proposer des idées, sans en faire une nécessité.","Créer, concevoir et innover donnent de l'énergie à {P} ; un cadre trop figé l'éteint."],
  al:"Risque de décrochage dans un poste d'exécution pure.",q:"Quelle idée avez-vous proposée et mise en œuvre ? Qu'est-ce que cela a changé ?",
  ok:"La conception de nouveaux outils ou services",ko:"L'application stricte de procédures sans marge d'amélioration"},
 {id:"apr",f:0,n:"Apprentissage",d:"Développer ses compétences",
  it:["Apprendre quelque chose de nouveau chaque semaine","Devenir une référence dans mon domaine","Suivre des formations","Comprendre en profondeur les sujets que je traite","Découvrir un nouveau métier"],
  t:["{P} privilégie l'application de ce qu'{il} sait déjà plutôt que l'apprentissage permanent.","{P} aime progresser quand l'occasion se présente.","Apprendre et monter en expertise motivent fortement {P} ; {il} a besoin de sentir qu'{il} progresse."],
  al:"Risque de départ quand il n'y a plus rien à apprendre.",q:"Qu'avez-vous appris de plus utile ces douze derniers mois, et comment ?",
  ok:"Les sujets nouveaux, les formations, la montée en expertise",ko:"Les missions qu'{il} maîtrise déjà par cœur"},
 {id:"var",f:0,n:"Variété",d:"Changer de sujets et d'interlocuteurs",
  it:["Passer d'un sujet à un autre dans la même journée","Ne jamais avoir deux journées identiques","Me déplacer et changer d'environnement","Travailler sur des projets très différents","Rencontrer des interlocuteurs variés"],
  t:["{P} apprécie la continuité et la possibilité d'approfondir un même sujet.","Un peu de diversité convient à {P}, sans dispersion.","La diversité stimule {P} ; la répétition {le} démotive."],
  al:"Risque de lassitude rapide dans un poste répétitif.",q:"Décrivez une journée de travail idéale. Combien de sujets différents y traitez-vous ?",
  ok:"Les missions transverses et les projets variés",ko:"Les tâches identiques d'un jour sur l'autre"},
 {id:"res",f:0,n:"Concret",d:"Voir le résultat tangible de son travail",
  it:["Voir rapidement le résultat de ce que je fais","Produire quelque chose de concret et visible","Mesurer précisément ce que j'ai accompli","Travailler sur des sujets pratiques plutôt que théoriques","Terminer une tâche et passer à la suivante"],
  t:["{P} accepte bien les projets au long cours dont les résultats tardent à se voir.","{P} aime voir des résultats, sans en avoir besoin en permanence.","{P} a besoin de voir le fruit de son travail, vite et concrètement."],
  al:"Risque de démotivation sur des projets longs et abstraits.",q:"Dans votre dernier poste, comment saviez-vous que vous aviez fait du bon travail ?",
  ok:"Les livrables tangibles aux résultats visibles",ko:"Les réflexions longues sans aboutissement concret"},
 {id:"rel",f:0,n:"Contact humain",d:"Être en relation avec les autres",
  it:["Être en contact avec le public","Rencontrer de nouvelles personnes","Écouter et conseiller","Passer une grande partie de ma journée à échanger","Accueillir et orienter les gens"],
  t:["{P} est à l'aise dans un travail centré sur les dossiers plus que sur les échanges.","{P} apprécie le contact, en alternance avec des temps plus calmes.","Le contact humain nourrit {P} : échanger, écouter et conseiller lui donnent de l'énergie."],
  al:"Risque d'isolement et de démotivation dans un poste sans contact.",q:"Racontez un échange avec un usager ou un client qui vous a marqué.",
  ok:"L'accueil, le conseil, les rendez-vous",ko:"Les longues périodes de travail seul face à un écran"},
 {id:"ana",f:0,n:"Analyse",d:"Comprendre et résoudre des problèmes complexes",
  it:["Analyser des données pour comprendre une situation","Démêler un problème compliqué","Prendre le temps de réfléchir avant d'agir","Travailler sur des sujets intellectuellement exigeants","Trouver la cause d'un dysfonctionnement"],
  t:["{P} préfère l'action et les sujets simples à l'analyse approfondie.","{P} aime analyser quand le sujet le demande.","Comprendre, analyser et résoudre des problèmes complexes motivent fortement {P}."],
  al:"Risque d'ennui dans un poste sans réflexion de fond.",q:"Quel problème complexe avez-vous résolu ? Quelle a été votre démarche ?",
  ok:"Les diagnostics, les études, les problèmes à démêler",ko:"Les tâches mécaniques sans réflexion"},
 {id:"aut",f:1,n:"Autonomie",d:"Organiser son travail librement",
  it:["Organiser mon travail comme je l'entends","Prendre des décisions sans demander d'autorisation","Choisir mes méthodes","Qu'on juge mes résultats plutôt que ma manière de faire","Gérer mon emploi du temps"],
  t:["{P} apprécie un cadre, des consignes claires et une validation régulière.","{P} aime disposer de marges de manœuvre, dans un cadre défini.","{P} a besoin de liberté pour organiser son travail ; le contrôle rapproché lui pèse."],
  al:"Risque de tension avec un management très contrôlant.",q:"Quelle marge de liberté aviez-vous dans votre dernier poste ? Qu'en avez-vous fait ?",
  ok:"Des missions confiées de bout en bout",ko:"Un suivi pas à pas et des validations multiples"},
 {id:"col",f:1,n:"Coopération",d:"Travailler en équipe",
  it:["Travailler en équipe au quotidien","Construire des solutions à plusieurs","Partager les réussites avec mon équipe","Pouvoir compter sur des collègues","Prendre des décisions collectivement"],
  t:["{P} est à l'aise pour travailler seul la majeure partie du temps.","{P} aime alterner travail personnel et temps collectifs.","Le travail d'équipe porte {P} : {il} donne le meilleur avec et pour les autres."],
  al:"Risque de démotivation dans un poste solitaire.",q:"Parlez-moi d'une réussite collective. Quel a été votre rôle ?",
  ok:"Les projets d'équipe et les groupes de travail",ko:"Les missions isolées sans échange avec l'équipe"},
 {id:"act",f:1,n:"Rythme soutenu",d:"Travailler vite, dans le mouvement",
  it:["Gérer plusieurs urgences à la fois","Travailler à un rythme soutenu","Réagir vite à l'imprévu","Avoir des délais courts","Être toujours en mouvement"],
  t:["{P} préfère un rythme régulier, qui laisse le temps de bien faire.","Les coups de feu stimulent {P} s'ils restent ponctuels.","L'action, la vitesse et l'urgence donnent de l'énergie à {P}."],
  al:"Risque d'ennui dans un environnement trop calme.",q:"Racontez une période de rush. Comment l'avez-vous vécue ?",
  ok:"Les situations urgentes et les délais serrés",ko:"Les dossiers au long cours sans échéance"},
 {id:"str",f:2,n:"Structure",d:"Un cadre clair et organisé",
  it:["Avoir des procédures claires","Savoir précisément ce qu'on attend de moi","Planifier mon travail à l'avance","Travailler dans une organisation bien rodée","Avoir des priorités définies"],
  t:["{P} est à l'aise dans le flou et l'improvisation.","Un cadre clair aide {P}, sans devoir tout formaliser.","{P} a besoin de repères clairs, de procédures et d'objectifs précis."],
  al:"Risque de démotivation dans une organisation floue ou changeante.",q:"Comment réagissez-vous quand les consignes sont floues ? Donnez un exemple.",
  ok:"Les missions bien cadrées, avec des étapes claires",ko:"Les situations floues où tout reste à définir"},
 {id:"sec",f:2,n:"Stabilité",d:"De la visibilité sur l'avenir",
  it:["Avoir un emploi stable","Pouvoir me projeter à long terme dans mon organisation","Travailler dans une structure solide","Éviter les prises de risque professionnelles","Connaître mon évolution à l'avance"],
  t:["L'incertitude ne freine pas {P} ; {il} peut prendre des risques pour un projet qui lui plaît.","La stabilité compte pour {P}, sans être un critère déterminant.","{P} a besoin de stabilité et de visibilité sur l'avenir pour s'engager."],
  al:"Risque d'inquiétude dans un contexte incertain ou précaire.",q:"Entre deux offres, qu'est-ce qui ferait pencher votre choix ?",
  ok:"Les missions pérennes, inscrites dans la durée",ko:"Les contextes instables ou les missions sans lendemain"},
 {id:"rec",f:2,n:"Reconnaissance",d:"Voir son travail valorisé",
  it:["Recevoir des félicitations pour mon travail","Que mes contributions soient visibles","Avoir des retours réguliers de mon responsable","Qu'on reconnaisse mon expertise","Présenter mon travail devant les autres"],
  t:["{P} trouve sa satisfaction dans le travail lui-même, sans besoin de retours fréquents.","Un retour de temps en temps fait plaisir à {P} et l'aide.","La reconnaissance est un carburant pour {P} : {il} a besoin de retours réguliers et sincères."],
  al:"Risque de démotivation si son travail passe inaperçu.",q:"Quel retour sur votre travail vous a le plus marqué, et pourquoi ?",
  ok:"Les missions visibles, présentées à la hiérarchie",ko:"Le travail de l'ombre sans retour"},
 {id:"gai",f:2,n:"Rémunération",d:"Être bien payé",
  it:["Avoir un salaire élevé","Une rémunération liée à mes résultats","Voir mes revenus progresser","Avoir des avantages matériels","Être payé à la hauteur de mes efforts"],
  t:["La rémunération n'est pas le premier moteur de {P}, tant qu'elle reste juste.","La rémunération compte pour {P}, à côté d'autres critères.","La rémunération et sa progression sont un moteur important de l'engagement de {P}."],
  al:"Risque de départ pour une meilleure offre financière.",q:"Comment votre rémunération idéale serait-elle construite ?",
  ok:"Les objectifs liés à une part variable",ko:"Les efforts supplémentaires sans contrepartie"},
 {id:"equ",f:2,n:"Équilibre de vie",d:"Préserver sa vie personnelle",
  it:["Avoir des horaires compatibles avec ma vie personnelle","Pouvoir télétravailler","Ne pas emporter de travail chez moi","Avoir du temps pour mes proches et mes loisirs","Pouvoir adapter mes horaires"],
  t:["{P} accepte volontiers que le travail déborde quand le projet le justifie.","{P} tient à préserver sa vie personnelle, avec de la souplesse.","L'équilibre entre vie professionnelle et vie personnelle est une condition d'engagement pour {P}."],
  al:"Risque d'usure avec des horaires extensibles.",q:"Qu'est-ce qui, dans l'organisation du travail, vous permet de durer ?",
  ok:"Une charge prévisible et des horaires tenus",ko:"Les astreintes et les soirées imprévues"},
 {id:"uti",f:3,n:"Utilité",d:"Être utile aux autres et à la société",
  it:["Rendre service aux autres","Me sentir utile à la société","Améliorer la vie des gens","Travailler pour l'intérêt général","Aider les personnes en difficulté"],
  t:["{P} trouve du sens dans la réussite de ses missions, sans chercher forcément un impact social.","L'utilité de son travail compte pour {P}, sans être son moteur principal.","{P} a besoin de sentir que son travail est utile aux autres ou à la société."],
  al:"Risque de perte de sens dans un poste dont l'utilité ne lui apparaît pas.",q:"Pour qui votre travail est-il utile ? Comment le savez-vous ?",
  ok:"Les missions au service direct des usagers",ko:"Les tâches dont personne ne voit l'utilité"},
 {id:"eth",f:3,n:"Valeurs",d:"Agir en accord avec ses principes",
  it:["Que mon employeur partage mes valeurs","Agir en accord avec mes principes","Travailler pour une organisation responsable","Être fier de ce que fait mon organisation","Respecter l'environnement dans mon travail"],
  t:["{P} dissocie assez facilement ses convictions personnelles et son travail.","{P} tient à un minimum d'accord entre ses valeurs et son travail.","L'accord entre ses valeurs et celles de son organisation est non négociable pour {P}."],
  al:"Risque de désengagement en cas de conflit de valeurs.",q:"Avez-vous déjà vécu un désaccord de valeurs au travail ? Qu'avez-vous fait ?",
  ok:"Les projets responsables et porteurs de valeurs",ko:"Les demandes en contradiction avec ses principes"},
 {id:"rei",f:3,n:"Performance",d:"Viser l'excellence et gagner",
  it:["Viser l'excellence dans ce que je fais","Me comparer aux meilleurs","Gagner face à la concurrence","Dépasser mes objectifs","Faire partie des plus performants"],
  t:["La compétition et le classement importent peu à {P}.","Réussir compte pour {P}, sans esprit de compétition marqué.","Réussir, gagner et viser l'excellence motivent fortement {P}."],
  al:"Risque de démotivation sans objectif à battre.",q:"Quelle est la réussite professionnelle qui compte le plus pour vous ?",
  ok:"Les objectifs chiffrés et les classements",ko:"Les missions sans indicateur de réussite"},
 {id:"inf",f:3,n:"Influence",d:"Peser sur les décisions",
  it:["Diriger une équipe","Peser sur les décisions importantes","Avoir des responsabilités élevées","Convaincre et entraîner les autres","Faire évoluer mon organisation"],
  t:["{P} préfère contribuer par son expertise plutôt que par une position hiérarchique.","Prendre des responsabilités intéresse {P} quand le projet en vaut la peine.","Responsabilités et pouvoir de décision motivent fortement {P}."],
  al:"Risque de démotivation sans perspective de responsabilité.",q:"Quelle décision importante avez-vous portée ? Comment avez-vous emmené les autres ?",
  ok:"Le pilotage de projets et la prise de décision",ko:"Les rôles sans aucune marge de décision"},
 {id:"app",f:3,n:"Appartenance",d:"Faire partie d'un collectif soudé",
  it:["Me sentir membre d'une communauté","Travailler dans une bonne ambiance","Contribuer à un projet plus grand que moi","Rester fidèle à une organisation dans la durée","Partager des moments conviviaux avec mes collègues"],
  t:["{P} s'engage dans des missions plus que dans une organisation.","{P} apprécie de se sentir partie prenante d'un projet commun.","{P} a besoin de se sentir membre d'un collectif chaleureux et de porter un projet commun."],
  al:"Risque de désengagement dans un climat froid ou si le projet collectif devient flou.",q:"Qu'est-ce qui vous attache à une organisation ?",
  ok:"Les projets fédérateurs et les temps collectifs",ko:"Les environnements froids et anonymes"}
];
/* 9 activites en 3 poles */
const POLES=[{n:"Réfléchir",c:"#7a6ff0",d:"Comprendre, concevoir, anticiper"},{n:"Agir",c:"#fc8902",d:"Produire, organiser, entreprendre"},{n:"Interagir",c:"#26c2b7",d:"Accompagner, convaincre, coopérer"}];
const ACT=[
 {n:"Analyser",p:0,ids:["ana","apr"],d:"Étudier, diagnostiquer, comprendre en profondeur."},
 {n:"Concevoir",p:0,ids:["cre","var"],d:"Imaginer, inventer, créer des solutions."},
 {n:"Planifier",p:0,ids:["str","ana"],d:"Anticiper, organiser les étapes, prévoir."},
 {n:"Produire",p:1,ids:["res","act"],d:"Réaliser, livrer, obtenir des résultats tangibles."},
 {n:"Organiser",p:1,ids:["str","sec"],d:"Structurer, fiabiliser, faire fonctionner."},
 {n:"Entreprendre",p:1,ids:["def","aut","rei"],d:"Lancer, prendre des initiatives, relever des défis."},
 {n:"Accompagner",p:2,ids:["rel","uti"],d:"Écouter, conseiller, aider à progresser."},
 {n:"Convaincre",p:2,ids:["inf","rel","rei"],d:"Négocier, influencer, entraîner."},
 {n:"Coopérer",p:2,ids:["col","app"],d:"Construire à plusieurs, fédérer."}
];
/* 6 styles de management attendus */
const MGR=[
 {n:"Délégatif",ids:[["aut",1],["inf",1],["str",-1]],d:"Fixe le cap et les résultats attendus, puis laisse de la latitude sur la manière.",x:["Confier des missions entières","Faire des points espacés, centrés sur les résultats","Laisser choisir les méthodes"]},
 {n:"Cadrant",ids:[["str",1],["sec",1]],d:"Donne des objectifs précis, des priorités claires et de la visibilité.",x:["Clarifier les attentes et les priorités","Annoncer les changements à l'avance","Fournir des procédures et des repères"]},
 {n:"Participatif",ids:[["col",1],["app",1]],d:"Associe aux décisions et fait vivre le collectif.",x:["Associer aux décisions","Organiser des temps d'équipe","Valoriser les réussites collectives"]},
 {n:"Formateur",ids:[["apr",1],["rec",1]],d:"Donne des retours réguliers et des occasions d'apprendre.",x:["Faire des retours fréquents et précis","Proposer des formations","Fixer des objectifs de progression"]},
 {n:"Stimulant",ids:[["def",1],["rei",1],["gai",1]],d:"Fixe des objectifs ambitieux, mesure et célèbre les victoires.",x:["Fixer des objectifs exigeants","Mesurer et partager les résultats","Récompenser la performance"]},
 {n:"Inspirant",ids:[["uti",1],["eth",1]],d:"Explique le pourquoi et relie chaque mission à son impact.",x:["Expliquer le sens des décisions","Montrer l'impact du travail","Incarner des valeurs claires"]}
];
/* 6 poles de culture d'entreprise */
const CUL=[
 {n:"Souplesse",ids:["aut","var","cre"],d:"Une organisation agile, qui laisse place à l'initiative et à l'expérimentation."},
 {n:"Coopération",ids:["col","app"],d:"Une culture d'équipe, où l'on construit et décide ensemble."},
 {n:"Performance",ids:["rei","res","gai"],d:"Une culture du résultat, où l'on mesure et récompense l'atteinte des objectifs."},
 {n:"Bienveillance",ids:["rel","equ","uti"],d:"Une culture attentive aux personnes, à leur équilibre et à leur bien-être."},
 {n:"Méthode",ids:["str","sec"],d:"Une organisation structurée, stable, aux règles claires."},
 {n:"Émulation",ids:["def","inf","act"],d:"Un environnement exigeant et rapide, qui pousse à se dépasser."}
];

return {FAM,T,ACT,MGR,CUL,POLES}})();
const FEM0={"directif":"directive","fédérateur":"fédératrice","Fédérateur":"Fédératrice","Leader":"Leader","centré":"centrée","discret":"discrète","affecté":"affectée","détaché":"détachée","froid":"froide","tranchant":"tranchante","réticent":"réticente","pressé":"pressée","contrôlé":"contrôlée","distant":"distante","impliqué":"impliquée","lent":"lente","déstabilisé":"déstabilisée","Exigeant":"Exigeante","seul":"seule",
 "Pionnier":"Pionnière","Animateur":"Animatrice","Fédérateur":"Fédératrice","Médiateur":"Médiatrice","Organisateur":"Organisatrice","Bâtisseur":"Bâtisseuse","Polyvalent":"Polyvalente",
 "Décidé":"Décidée","Persuasif":"Persuasive","Entraînant":"Entraînante","Chaleureux":"Chaleureuse","Ouvert":"Ouverte","Rassembleur":"Rassembleuse","Patient":"Patiente","Conciliant":"Conciliante","Posé":"Posée","Rigoureux":"Rigoureuse","Prudent":"Prudente","Précis":"Précise","Structuré":"Structurée","Concret":"Concrète","Déterminé":"Déterminée","Nuancé":"Nuancée",
 "Réseauteur":"Réseauteuse","Attentionné":"Attentionnée","Réservé":"Réservée","Coéquipier":"Coéquipière","Indépendant":"Indépendante","Argumentateur":"Argumentatrice","Discret":"Discrète","Convaincu":"Convaincue","Sûr":"Sûre","Ouvert":"Ouverte","engagé":"engagée","Ambitieux":"Ambitieuse","Régulier":"Régulière","Équilibré":"Équilibrée","Organisé":"Organisée","réactif":"réactive","Réfléchi":"Réfléchie","Intuitif":"Intuitive","Innovant":"Innovante","Créatif":"Créative","Explorateur":"Exploratrice","Attaché":"Attachée","Audacieux":"Audacieuse","Réactif":"Réactive","Spontané":"Spontanée"};

/* postes types : p = traits cles (h = eleve attendu, l = bas attendu), m = leviers que le poste offre, r = niveau de raisonnement attendu */
const JOBS=[
 {n:"Agent d'accueil en mairie",d:"Accueille, informe et oriente le public, au guichet et au téléphone.",
  p:{soc:"h",bie:"h",mai:"h",res:"h",fia:"h",coo:"h",ser:"h"},m:["rel","uti","str","sec","app"],r:4},
 {n:"Commercial en TPE",d:"Prospecte, conseille et fidélise une clientèle de professionnels.",
  p:{aff:"h",soc:"h",amb:"h",ene:"h",ass:"h",res:"h",per:"h"},m:["rei","gai","def","rel","aut"],r:5},
 {n:"Assistant administratif",d:"Gère les dossiers, le courrier, les plannings et le suivi administratif.",
  p:{org:"h",fia:"h",pru:"h",coo:"h",mai:"h",per:"h"},m:["str","sec","res","col","equ"],r:5},
 {n:"Chef d'équipe technique",d:"Organise et encadre une équipe de terrain, garantit la qualité et la sécurité.",
  p:{aff:"h",org:"h",res:"h",fia:"h",ene:"h",coo:"h",mai:"h"},m:["inf","res","col","act","app"],r:5},
 {n:"Consultant formateur",d:"Conçoit et anime des formations, accompagne des clients dans leurs projets.",
  p:{soc:"h",cur:"h",ima:"h",aff:"h",ass:"h",cha:"h",bie:"h"},m:["rel","apr","var","aut","uti"],r:7}
];
/* questions d'entretien par comportement cle : question, indices rassurants, signaux d'alerte */
const QCC={
 "Entrer en relation":["Racontez votre première journée dans votre dernier poste. Comment avez-vous pris contact avec l'équipe et les interlocuteurs ?",["Va vers les autres de sa propre initiative","Cite des personnes précises et ce qu'il en a appris","S'adapte au style de chacun"],["Attend que les autres viennent à lui","Reste vague sur les relations nouées","Décrit les échanges comme une contrainte"]],
 "Collaborer":["Parlez-moi d'un désaccord avec un collègue sur la façon de faire. Comment l'avez-vous réglé ?",["Écoute le point de vue de l'autre","Cherche une solution commune","Sait aussi défendre sa position avec des arguments"],["Impose sa vision sans discussion","Évite le sujet ou cède systématiquement","Rejette la faute sur l'autre"]],
 "Convaincre":["Racontez une situation où vous avez dû faire changer d'avis quelqu'un de réticent.",["Prépare ses arguments","Part des besoins de l'interlocuteur","Obtient un résultat concret"],["Insiste sans écouter","Renonce dès la première objection","Ne sait pas citer d'exemple"]],
 "Se remettre en question":["Quelle critique sur votre travail vous a le plus fait progresser ? Qu'avez-vous changé ensuite ?",["Reconnaît une erreur précise","Décrit un changement concret de pratique","Sollicite des retours"],["Minimise ou conteste la critique","Ne cite aucune erreur","Attribue les difficultés au contexte uniquement"]],
 "S'investir":["Quel objectif difficile avez-vous atteint récemment ? Qu'avez-vous fait quand c'est devenu compliqué ?",["Se fixe des objectifs exigeants","Persévère face aux obstacles","Mesure ses résultats"],["Abandonne au premier obstacle","Objectifs flous ou imposés uniquement","Ne parle que des efforts, pas des résultats"]],
 "Gérer son activité":["Décrivez une semaine chargée. Comment avez-vous organisé vos priorités ?",["Planifie et hiérarchise","Tient les délais","Ajuste son planning face aux imprévus"],["Subit les urgences","Oublie des tâches ou des échéances","Aucune méthode identifiable"]],
 "Méthode de travail":["Racontez un dossier où une erreur aurait coûté cher. Comment vous y êtes-vous pris ?",["Vérifie avant de livrer","Anticipe les risques","Suit une méthode claire"],["Avance sans vérifier","Découvre les problèmes trop tard","Se perd dans les détails sans conclure"]],
 "Innover":["Quelle amélioration avez-vous proposée dans votre dernier poste ? Comment l'avez-vous fait adopter ?",["Propose des idées concrètes","Les teste et les fait aboutir","Associe les autres au changement"],["Aucune proposition","Idées sans mise en œuvre","Change pour changer, sans raison"]],
 "S'adapter au changement":["Parlez-moi d'un changement important imposé dans votre travail. Comment l'avez-vous vécu ?",["Comprend les raisons du changement","S'adapte rapidement","Aide les autres à s'adapter"],["Résiste ou critique sans proposer","Met longtemps à retrouver ses repères","Décrit le changement uniquement comme subi"]],
 "Faire face au stress":["Racontez une période de forte pression. Qu'est-ce qui vous a aidé à tenir ?",["Garde son efficacité","Identifie ses ressources","Prend du recul après coup"],["Perd ses moyens","Reporte la pression sur les autres","Aucune stratégie identifiable"]],
 "Gérer ses émotions":["Racontez un échange tendu avec un usager ou un client. Comment avez-vous réagi ?",["Reste calme et courtois","Comprend l'émotion de l'autre","Ramène l'échange vers une solution"],["S'emporte ou se ferme","Prend la situation pour lui","Garde du ressentiment longtemps"]],
 "Prendre des risques":["Quelle décision risquée avez-vous prise ? Comment avez-vous évalué le risque ?",["Pèse le pour et le contre","Ose décider quand c'est utile","Assume les conséquences"],["Décide sur un coup de tête","Refuse toute prise de risque","N'assume pas le résultat"]]
};
