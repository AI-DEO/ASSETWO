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
