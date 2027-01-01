/* Tout ce qui se règle dans la gestion, sans toucher aux calculs. Montants en euros pour la France ; le jeu les ramène au niveau de vie de chaque pays. */
const SAVOIRS = { gestion: 'Gestion', vente: 'Vente', technique: 'Technique', manuel: 'Travail manuel', soin: 'Soin', creation: 'Création', expression: 'Expression', droit: 'Droit', science: 'Sciences', cuisine: 'Cuisine', commandement: 'Commandement', ruse: 'Débrouille', sport: 'Sport' };
const NIVEAUX = ['Sans diplôme', 'Brevet', 'CAP ou bac', 'Bac +2', 'Bac +3', 'Bac +5', 'Doctorat'];

/* Carrières. sav = savoirs utiles, dom = domaines de diplôme acceptés (vide = tous), org = employeurs ({n} un nom, {v} la ville).
   Échelons : [intitulé, salaire net, savoir demandé, niveau de diplôme, mois d'expérience, stress] */
const CARRIERES = {
  vente: { n: 'Commerce', sav: ['vente', 'gestion'], dom: [], org: ['Maison {n}', 'Magasins {n}', 'Halles de {v}'], e: [['Vendeur', 1480, 0, 0, 0, 35], ['Chef de rayon', 1830, 25, 2, 12, 45], ['Responsable de magasin', 2550, 42, 2, 30, 55], ['Directeur régional', 4200, 60, 3, 48, 65], ['Directeur commercial', 7200, 78, 5, 60, 75]] },
  restauration: { n: 'Restauration', sav: ['cuisine', 'commandement'], dom: [], org: ['Chez {n}', 'Brasserie {n}', 'Table de {v}'], e: [['Commis de cuisine', 1470, 0, 0, 0, 48], ['Cuisinier', 1780, 24, 2, 10, 55], ['Second de cuisine', 2250, 42, 2, 24, 62], ['Chef de cuisine', 3100, 60, 2, 36, 70], ['Chef étoilé', 5800, 84, 2, 60, 80]] },
  boulangerie: { n: 'Boulangerie', sav: ['cuisine', 'manuel'], dom: [], org: ['Fournil {n}', 'Boulangerie {n}'], e: [['Aide-boulanger', 1450, 0, 0, 0, 42], ['Boulanger', 1750, 24, 2, 10, 46], ['Chef boulanger', 2350, 46, 2, 30, 52], ['Maître boulanger', 3100, 68, 2, 48, 52]] },
  batiment: { n: 'Bâtiment', sav: ['manuel', 'technique'], dom: [], org: ['{n} Construction', 'Ateliers {n}', 'Bâtisseurs de {v}'], e: [['Manœuvre', 1500, 0, 0, 0, 44], ['Ouvrier qualifié', 1850, 24, 2, 12, 44], ['Chef d’équipe', 2350, 42, 2, 24, 50], ['Chef de chantier', 3100, 58, 2, 36, 62], ['Conducteur de travaux', 4100, 72, 3, 48, 68]] },
  informatique: { n: 'Informatique', sav: ['technique', 'science'], dom: ['informatique', 'ingenierie', 'sciences'], libre: 1, org: ['{n} Logiciels', 'Studio {n}', '{n} Données'], e: [['Technicien support', 1750, 8, 2, 0, 40], ['Développeur', 2450, 30, 3, 6, 44], ['Développeur confirmé', 3500, 50, 3, 30, 50], ['Responsable technique', 4900, 68, 4, 42, 62], ['Directeur technique', 7900, 82, 5, 60, 72]] },
  soins: { n: 'Soins', sav: ['soin', 'expression'], dom: ['soins', 'medecine'], org: ['Hôpital de {v}', 'Clinique {n}'], e: [['Aide-soignant', 1650, 0, 0, 0, 54], ['Infirmier', 2250, 26, 4, 0, 60], ['Infirmier spécialisé', 2700, 48, 4, 36, 62], ['Cadre de santé', 3300, 64, 4, 48, 62], ['Directeur des soins', 4700, 80, 5, 60, 66]] },
  medecine: { n: 'Médecine', sav: ['soin', 'science'], dom: ['medecine'], org: ['Hôpital de {v}', 'CHU de {v}', 'Clinique {n}'], e: [['Jeune médecin', 3600, 30, 5, 0, 66], ['Médecin', 5600, 46, 5, 24, 62], ['Spécialiste', 7800, 64, 5, 48, 64], ['Chef de service', 9800, 78, 5, 60, 72], ['Professeur de médecine', 12500, 90, 6, 72, 70]] },
  enseignement: { n: 'Enseignement', sav: ['expression', 'science'], dom: [], org: ['Lycée {n}', 'Collège de {v}', 'École {n}'], e: [['Surveillant', 1350, 0, 2, 0, 38], ['Professeur', 2150, 28, 5, 0, 50], ['Professeur agrégé', 2950, 54, 5, 36, 50], ['Proviseur', 3900, 68, 5, 60, 62], ['Recteur', 6600, 84, 5, 72, 66]] },
  droit: { n: 'Droit', sav: ['droit', 'expression'], dom: ['droit'], org: ['Cabinet {n}', '{n} et associés'], e: [['Assistant juridique', 1800, 8, 3, 0, 42], ['Juriste', 2500, 28, 5, 6, 50], ['Avocat', 3900, 48, 5, 24, 62], ['Avocat associé', 8200, 68, 5, 54, 72], ['Grand avocat', 17000, 86, 5, 72, 76]] },
  finance: { n: 'Finance', sav: ['gestion', 'science'], dom: ['economie', 'commerce', 'sciences'], org: ['Banque {n}', '{n} Gestion', 'Crédit de {v}'], e: [['Guichetier', 1650, 6, 2, 0, 38], ['Conseiller bancaire', 2150, 24, 3, 10, 46], ['Analyste financier', 3600, 46, 5, 18, 62], ['Gérant de fonds', 6800, 66, 5, 42, 72], ['Directeur de banque', 14500, 84, 5, 72, 78]] },
  police: { n: 'Police', sav: ['commandement', 'droit'], dom: ['police', 'droit'], ecole: 1, casier: 1, org: ['Commissariat de {v}'], e: [['Gardien de la paix', 2150, 10, 2, 0, 58], ['Brigadier', 2550, 32, 2, 36, 60], ['Lieutenant', 3100, 48, 4, 24, 64], ['Commandant', 4000, 64, 4, 54, 66], ['Commissaire', 5400, 80, 5, 60, 72]] },
  armee: { n: 'Armée', sav: ['commandement', 'sport'], dom: [], casier: 1, org: ['Régiment de {v}'], e: [['Soldat', 1650, 0, 0, 0, 50], ['Sergent', 2050, 26, 2, 24, 54], ['Lieutenant', 2700, 44, 4, 24, 58], ['Capitaine', 3400, 60, 4, 42, 62], ['Colonel', 5600, 80, 5, 84, 70]] },
  journalisme: { n: 'Journalisme', sav: ['expression', 'creation'], dom: [], org: ['Le Courrier de {v}', 'Radio {n}', 'Éditions {n}'], e: [['Pigiste', 1350, 6, 2, 0, 46], ['Journaliste', 2250, 30, 4, 10, 54], ['Grand reporter', 3200, 54, 4, 36, 64], ['Rédacteur en chef', 4700, 70, 4, 48, 70], ['Directeur de la rédaction', 7800, 84, 5, 60, 72]] },
  industrie: { n: 'Industrie', sav: ['technique', 'manuel'], dom: ['ingenierie', 'sciences', 'informatique'], libre: 1, org: ['Usines {n}', '{n} Industries', 'Fonderie de {v}'], e: [['Opérateur', 1580, 0, 0, 0, 42], ['Technicien', 2000, 24, 2, 12, 44], ['Ingénieur', 3250, 42, 5, 0, 52], ['Chef de projet', 4400, 60, 5, 36, 62], ['Directeur d’usine', 7200, 78, 5, 60, 74]] },
  transport: { n: 'Transport', sav: ['manuel', 'gestion'], dom: [], permis: 1, org: ['Transports {n}', 'Messageries de {v}'], e: [['Livreur', 1480, 0, 0, 0, 46], ['Chauffeur', 1850, 18, 0, 10, 46], ['Répartiteur', 2150, 36, 2, 24, 50], ['Responsable logistique', 3200, 54, 3, 36, 58], ['Directeur logistique', 5100, 72, 4, 54, 66]] },
  agriculture: { n: 'Agriculture', sav: ['manuel', 'science'], dom: [], org: ['Ferme {n}', 'Domaine {n}'], e: [['Ouvrier agricole', 1480, 0, 0, 0, 40], ['Chef de culture', 1950, 28, 2, 18, 42], ['Régisseur', 2700, 50, 3, 36, 48], ['Directeur de domaine', 4000, 70, 4, 54, 54]] },
  administration: { n: 'Service public', sav: ['gestion', 'droit'], dom: [], org: ['Mairie de {v}', 'Préfecture de {v}'], e: [['Agent administratif', 1580, 0, 2, 0, 32], ['Rédacteur', 1950, 24, 3, 18, 34], ['Attaché', 2600, 42, 4, 24, 42], ['Directeur de service', 4100, 62, 5, 48, 54], ['Préfet', 7800, 84, 5, 84, 70]] },
  recherche: { n: 'Recherche', sav: ['science', 'technique'], dom: ['sciences', 'ingenierie', 'medecine', 'informatique'], org: ['Institut {n}', 'Université de {v}'], e: [['Assistant de recherche', 1900, 30, 5, 0, 38], ['Chercheur', 2850, 52, 6, 6, 44], ['Directeur de recherche', 4400, 72, 6, 54, 50], ['Sommité mondiale', 7000, 92, 6, 84, 54]] },
  spectacle: { n: 'Arts et spectacle', sav: ['creation', 'expression'], dom: [], org: ['Théâtre de {v}', 'Compagnie {n}', 'Productions {n}'], e: [['Intermittent', 1250, 6, 0, 0, 40], ['Artiste', 1900, 34, 0, 18, 46], ['Artiste reconnu', 3900, 58, 0, 36, 54], ['Tête d’affiche', 11000, 78, 0, 48, 64], ['Star internationale', 45000, 93, 0, 60, 74]], notoire: [0, 5, 25, 50, 78] },
  sport: { n: 'Sport professionnel', sav: ['sport', 'commandement'], dom: [], age: 37, org: ['{v} Olympique', 'Racing de {v}'], e: [['Espoir', 1300, 34, 0, 0, 44], ['Semi-professionnel', 2300, 52, 0, 12, 48], ['Professionnel', 7500, 70, 0, 18, 56], ['International', 32000, 85, 0, 30, 66], ['Légende', 110000, 95, 0, 48, 70]] },
  beaute: { n: 'Coiffure et beauté', sav: ['manuel', 'vente'], dom: [], org: ['Salon {n}', 'Institut {n}'], e: [['Assistant coiffeur', 1450, 0, 0, 0, 34], ['Coiffeur', 1720, 22, 2, 10, 38], ['Responsable de salon', 2250, 44, 2, 30, 46], ['Coiffeur de stars', 5200, 78, 2, 60, 54]] },
  communication: { n: 'Communication', sav: ['creation', 'vente'], dom: [], org: ['Agence {n}', '{n} Communication'], e: [['Assistant communication', 1750, 6, 3, 0, 42], ['Chargé de communication', 2250, 28, 4, 12, 48], ['Chef de produit', 3300, 48, 5, 30, 56], ['Directeur de la communication', 5900, 70, 5, 48, 66]] },
  securite: { n: 'Sécurité', sav: ['sport', 'ruse'], dom: [], casier: 1, org: ['{n} Sécurité'], e: [['Agent de sécurité', 1550, 0, 0, 0, 40], ['Chef d’équipe sécurité', 1950, 28, 2, 18, 46], ['Garde du corps', 3200, 52, 2, 30, 60], ['Directeur sûreté', 5000, 72, 4, 54, 62]] },
  architecture: { n: 'Architecture', sav: ['creation', 'technique'], dom: ['architecture'], org: ['Atelier {n}', 'Agence {n}'], e: [['Dessinateur', 1850, 10, 3, 0, 42], ['Architecte', 2900, 36, 5, 0, 54], ['Architecte associé', 5000, 62, 5, 48, 62], ['Architecte de renom', 11500, 86, 5, 72, 66]] },
};
/* une carrière entière se compte en dizaines d'années, pas en mois */
for (const c of Object.values(CARRIERES)) for (const e of c.e) e[4] = Math.round(e[4] * 1.6);
/* pour retrouver une carrière à partir d'un métier écrit à la main */
const MOTS = { boulangerie: /boulang|p[âa]tiss/i, restauration: /cuisin|restau|serveu|commis|chef de rang/i, medecine: /m[ée]decin|chirurg|docteur/i, soins: /infirm|soign|ambulanc|sage-femme/i, droit: /avocat|juriste|juridique|notaire|juge/i, informatique: /d[ée]velopp|informati|support|donn[ée]es|web/i, enseignement: /prof(?!.*m[ée]d)|enseign|surveill|instit|proviseur/i, finance: /banq|banc|compta|financ|trader|guichet/i, police: /polic|gendarm|gardien de la paix|brigadier|commissaire/i, armee: /soldat|milit|sergent|colonel/i, journalisme: /journal|report|r[ée]dact|pigist/i, batiment: /ma[çc]on|plomb|[ée]lectric|chantier|man[œo]euvre|peintre en|menuis|charpent|ouvrier qual/i, industrie: /op[ée]rateur|usine|m[ée]can|ing[ée]n|technicien/i, transport: /livr|chauff|routier|logist|taxi/i, agriculture: /agric|ferm|culture|vign|[ée]leveu/i, recherche: /cherch|scientif/i, spectacle: /artist|music|chant|com[ée]di|acteur|dans|intermit|rapp/i, sport: /foot|boxeu|sportif|athl|basket/i, beaute: /coiff|esth[ée]/i, communication: /communic|market|publicit|influenc/i, securite: /s[ée]curit|vigile|garde du/i, architecture: /archi|dessinat/i, administration: /admin|fonction|secr[ée]t|mairie|pr[ée]fet/i, vente: /vend|caiss|commerc|magasin|employ/i };
const carriereDe = t => Object.keys(MOTS).find(k => MOTS[k].test(t ?? ''));

/* Formations. de = niveau d'entrée, niv = niveau obtenu (0 = ne compte pas comme diplôme), h = heures par semaine, prix par an, sel = moyenne attendue à l'entrée */
const F = (n, dom, de, niv, mois, h, prix, sel, sav) => ({ n, dom, de, niv, mois, h, prix, sel, sav });
const FORMATIONS = {
  bac: F('Bac général', 'general', 0, 2, 24, 30, 0, 0, { expression: 12, science: 12 }),
  cap_cuisine: F('CAP cuisine', 'cuisine', 0, 2, 12, 28, 300, 0, { cuisine: 26 }),
  cap_boulanger: F('CAP boulanger', 'cuisine', 0, 2, 12, 28, 300, 0, { cuisine: 22, manuel: 10 }),
  cap_batiment: F('CAP du bâtiment', 'batiment', 0, 2, 12, 28, 300, 0, { manuel: 26, technique: 6 }),
  cap_coiffure: F('CAP coiffure', 'beaute', 0, 2, 12, 28, 600, 0, { manuel: 18, vente: 10 }),
  bp_agricole: F('Brevet agricole', 'agriculture', 0, 2, 12, 26, 200, 0, { manuel: 18, science: 8 }),
  bts_commerce: F('BTS commerce', 'commerce', 2, 3, 24, 28, 400, 9, { vente: 24, gestion: 12 }),
  bts_compta: F('BTS comptabilité', 'economie', 2, 3, 24, 28, 400, 10, { gestion: 28 }),
  bts_info: F('BTS informatique', 'informatique', 2, 3, 24, 28, 400, 10, { technique: 28 }),
  but_industrie: F('BUT génie industriel', 'ingenierie', 2, 4, 36, 30, 300, 11, { technique: 26, manuel: 8, science: 12 }),
  ifsi: F('École d’infirmiers', 'soins', 2, 4, 36, 33, 600, 11, { soin: 38, science: 8 }),
  lic_droit: F('Licence de droit', 'droit', 2, 4, 36, 25, 200, 9, { droit: 28, expression: 12 }),
  lic_eco: F('Licence d’économie', 'economie', 2, 4, 36, 24, 200, 9, { gestion: 24, science: 8 }),
  lic_lettres: F('Licence de lettres', 'lettres', 2, 4, 36, 20, 200, 8, { expression: 28, creation: 10 }),
  lic_sciences: F('Licence de sciences', 'sciences', 2, 4, 36, 28, 200, 10, { science: 30, technique: 8 }),
  lic_info: F('Licence d’informatique', 'informatique', 2, 4, 36, 28, 200, 11, { technique: 32, science: 12 }),
  staps: F('Licence de sport', 'sport', 2, 4, 36, 26, 200, 9, { sport: 28, soin: 8 }),
  master_droit: F('Master de droit et barreau', 'droit', 4, 5, 30, 32, 1500, 12, { droit: 32, expression: 12 }),
  master_finance: F('Master de finance', 'economie', 4, 5, 24, 32, 900, 13, { gestion: 30, science: 10 }),
  master_info: F('Master d’informatique', 'informatique', 4, 5, 24, 32, 300, 12, { technique: 30, science: 10 }),
  master_ens: F('Master d’enseignement', 'enseignement', 4, 5, 24, 30, 300, 11, { expression: 26, science: 10 }),
  master_sciences: F('Master de sciences', 'sciences', 4, 5, 24, 32, 300, 12, { science: 32 }),
  ecole_ing: F('École d’ingénieurs', 'ingenierie', 3, 5, 36, 36, 2600, 14, { technique: 34, science: 24, commandement: 6 }),
  ecole_com: F('Grande école de commerce', 'commerce', 3, 5, 36, 28, 15000, 12, { gestion: 28, vente: 20, expression: 8 }),
  sciences_po: F('Institut d’études politiques', 'politique', 2, 5, 60, 27, 3000, 14, { droit: 20, expression: 28, commandement: 10 }),
  archi: F('École d’architecture', 'architecture', 2, 5, 60, 34, 500, 13, { creation: 30, technique: 22 }),
  medecine: F('Études de médecine', 'medecine', 2, 5, 72, 42, 600, 14, { soin: 42, science: 32 }),
  doctorat: F('Doctorat', 'sciences', 5, 6, 36, 38, 400, 14, { science: 34, expression: 8 }),
  ecole_officier: F('École d’officiers', 'armee', 2, 4, 24, 38, 0, 12, { commandement: 34, sport: 12, droit: 8 }),
  ecole_police: F('École de police', 'police', 2, 2, 12, 36, 0, 10, { droit: 14, commandement: 16, sport: 8 }),
  conservatoire: F('Conservatoire', 'art', 0, 3, 36, 20, 900, 10, { creation: 36, expression: 12 }),
  permis: F('Permis de conduire', 'permis', 0, 0, 3, 3, 1600, 0, {}),
  langue: F('Cours d’anglais', 'langue', 0, 0, 6, 3, 700, 0, { expression: 9 }),
  parole: F('Atelier prise de parole', 'parole', 0, 0, 3, 3, 350, 0, { expression: 7, commandement: 3 }),
  gerer: F('Gérer une entreprise', 'gerer', 0, 0, 4, 5, 900, 0, { gestion: 11 }),
  coder: F('Apprendre à coder', 'coder', 0, 0, 6, 8, 1200, 0, { technique: 15 }),
  ventes: F('Techniques de vente', 'ventes', 0, 0, 3, 4, 600, 0, { vente: 9 }),
  secours: F('Premiers secours', 'secours', 0, 0, 1, 3, 90, 0, { soin: 5 }),
  cuisine: F('Cours de cuisine', 'cours', 0, 0, 4, 3, 500, 0, { cuisine: 9 }),
  atelier: F('Atelier d’écriture et d’art', 'atelier', 0, 0, 5, 3, 450, 0, { creation: 9 }),
  management: F('Diriger une équipe', 'management', 0, 0, 4, 4, 1100, 0, { commandement: 11 }),
};

/* Budget de vie. [nom, prix par mois, effets sur la cible : moral, santé, réputation] */
const BUDGET = {
  repas: { n: 'Nourriture', c: [['Le strict minimum', 170, -6, -9, 0], ['Simple', 270, 0, 0, 0], ['Équilibrée', 400, 2, 7, 0], ['Fine et bio', 760, 5, 9, 1], ['Chef à domicile', 4800, 8, 10, 4]] },
  sorties: { n: 'Sorties et loisirs', c: [['Rien', 0, -7, 0, 0], ['De temps en temps', 90, 0, 0, 0], ['Chaque semaine', 260, 5, 0, 1], ['Souvent', 720, 8, -2, 3], ['Vie mondaine', 6500, 11, -4, 9]] },
  apparence: { n: 'Vêtements et soin de soi', c: [['Le nécessaire', 25, -2, 0, -4], ['Correct', 70, 0, 0, 0], ['Soigné', 210, 2, 0, 4], ['Élégant', 750, 3, 0, 8], ['Haute couture', 7000, 4, 0, 13]] },
  mutuelle: { n: 'Mutuelle', c: [['Aucune', 0, 0, -2, 0], ['De base', 38, 0, 0, 0], ['Complète', 95, 0, 2, 0], ['Médecine privée', 900, 1, 6, 0]] },
};
/* Véhicules : prix, coût par mois, heures gagnées par semaine, standing */
const VEHICULES = { rien: ['À pied', 0, 0, 0, 0], commun: ['Transports en commun', 0, 62, 1.2, 0], velo: ['Vélo', 600, 12, 1, 0], occasion: ['Voiture d’occasion', 7500, 190, 2.4, 1], neuve: ['Voiture neuve', 27000, 290, 2.6, 3], berline: ['Berline haut de gamme', 78000, 720, 2.8, 8], sport: ['Voiture de sport', 240000, 2100, 2.8, 14], chauffeur: ['Berline avec chauffeur', 95000, 5200, 4.5, 16] };
/* Logements : surface, confort, personnes à l'aise */
const LOGEMENTS = { chambre: ['Chambre', 11, 22, 1], studio: ['Studio', 23, 38, 1], deux: ['Deux pièces', 43, 52, 2], trois: ['Trois pièces', 66, 62, 3], quatre: ['Quatre pièces', 88, 68, 4], maison: ['Maison', 118, 74, 5], grande: ['Grande maison', 190, 84, 7], villa: ['Villa', 340, 93, 9], domaine: ['Domaine', 950, 100, 14] };
const QUARTIERS = [['populaire', .8, -5], ['calme', 1, 2], ['central', 1.28, 5], ['recherché', 1.6, 9], ['excentré', .7, -3]];

/* Placements : rendement et secousses par an */
const MARCHES = { monde: ['Actions du monde', .056, .145], europe: ['Actions d’Europe', .05, .16], tech: ['Technologie', .074, .25], obligations: ['Obligations d’État', .031, .045], immobilier: ['Immobilier coté', .045, .12], or: ['Or', .04, .14], energie: ['Énergie', .045, .28], crypto: ['Cryptomonnaies', .06, .68], ether: ['Ethereum', .07, .78] };

/* Santé : [nom, gravité, mois, effet par mois sur la santé, énergie, moral, soin, phrase] */
const MAUX = {
  grippe: ['Grippe', 1, 1, -4, -14, -3, 40], dos: ['Mal de dos', 1, 4, -2, -12, -3, 180], entorse: ['Entorse', 1, 2, -2, -8, -2, 120], migraine: ['Migraines', 1, 5, -1, -10, -4, 90],
  epuisement: ['Épuisement professionnel', 2, 6, -4, -30, -14, 420], deprime: ['Dépression', 2, 8, -4, -18, -18, 380], diabete: ['Diabète', 2, 60, -1.1, -5, -2, 70], coeur: ['Problème cardiaque', 3, 10, -7, -20, -7, 1500], cancer: ['Cancer', 3, 18, -8, -24, -10, 2600], fracture: ['Fracture', 2, 4, -6, -18, -5, 650], infection: ['Infection grave', 2, 2, -12, -26, -5, 700],
};

/* Ce qu'on peut faire avec quelqu'un : [nom, heures, prix, lien moyen, condition] */
const MOMENTS = {
  appeler: ['Appeler', 1, 0, 2], voir: ['Passer un moment', 3, 12, 4.5], sortie: ['Sortir ensemble', 5, 65, 7], cadeau: ['Offrir un cadeau', 1, 90, 6], aider: ['Donner un coup de main', 8, 0, 9], confier: ['Se confier', 3, 0, 5], weekend: ['Partir en week-end', 20, 340, 14],
  excuses: ['S’excuser', 2, 20, 8], recadrer: ['Mettre les choses au clair', 2, 0, -3], rompre: ['Couper les ponts', 1, 0, -60],
  piston: ['Demander un appui pour un emploi', 2, 0, -3], argent: ['Demander de l’argent', 2, 0, -6], presenter: ['Se faire présenter quelqu’un', 3, 20, -1],
  seduire: ['Séduire', 5, 70, 6], couple: ['Proposer d’être ensemble', 3, 40, 4], emmenager: ['Vivre ensemble', 8, 400, 6], mariage: ['Demander en mariage', 6, 7500, 14], bebe: ['Décider d’avoir un enfant', 2, 0, 3], adopter: ['Lancer une adoption', 6, 900, 3], separer: ['Se séparer', 4, 0, -45],
};
/* Lieux de rencontre : [nom, heures, prix, rôle, métiers, chance] */
const LIEUX = { cafe: ['Café du quartier', 4, 25, 'ami', ['étudiant', 'serveur', 'graphiste', 'retraité', 'chauffeur'], 62], club: ['Club de sport', 6, 35, 'ami', ['professeur de sport', 'infirmier', 'policier', 'maçon'], 66], asso: ['Association', 8, 0, 'ami', ['travailleur social', 'enseignant', 'conseiller municipal', 'retraité'], 74], soiree: ['Soirée', 6, 80, 'ami', ['musicien', 'barman', 'étudiant', 'commercial'], 70], pro: ['Rencontre professionnelle', 5, 60, 'contact', ['chef d’entreprise', 'investisseur', 'consultant', 'avocat', 'banquier'], 58], appli: ['Appli de rencontre', 5, 45, 'rencard', ['photographe', 'vendeur', 'infirmier', 'développeur', 'architecte', 'professeur'], 48], gala: ['Gala de charité', 5, 1800, 'contact', ['industriel', 'ministre', 'héritier', 'producteur de cinéma', 'ambassadeur'], 60] };

/* Projets personnels : heures, savoir, mise, genre de gain */
const PROJETS = {
  livre: { n: 'Écrire un livre', h: 260, sav: 'creation', et: 'expression', prix: 200, base: 2600, queue: .09, gloire: 9 },
  album: { n: 'Enregistrer un album', h: 220, sav: 'creation', et: 'creation', prix: 2400, base: 3800, queue: .12, gloire: 12 },
  expo: { n: 'Monter une exposition', h: 150, sav: 'creation', et: 'vente', prix: 900, base: 3000, queue: 0, gloire: 6 },
  application: { n: 'Créer une application', h: 300, sav: 'technique', et: 'creation', prix: 300, base: 4200, queue: .2, gloire: 5 },
  invention: { n: 'Mettre au point une invention', h: 420, sav: 'science', et: 'technique', prix: 4500, base: 16000, queue: .14, gloire: 8 },
  association: { n: 'Créer une association', h: 130, sav: 'commandement', et: 'expression', prix: 150, base: 0, queue: 0, gloire: 5, influence: 7, reputation: 8 },
  marathon: { n: 'Courir un marathon', h: 110, sav: 'sport', et: 'sport', prix: 160, base: 0, queue: 0, gloire: 1, forme: 14, moral: 12 },
  film: { n: 'Tourner un film', h: 520, sav: 'creation', et: 'commandement', prix: 42000, base: 30000, queue: .1, gloire: 20 },
};

/* Budget d'une ville, et ce que les habitants en attendent */
const VILLE = { ecoles: 'Écoles', proprete: 'Propreté', securite: 'Sécurité', culture: 'Culture et sport', transports: 'Transports', social: 'Aide sociale' };
const CHANTIERS = { creche: ['Ouvrir une crèche', 6, 8, 'ecoles'], piscine: ['Construire une piscine', 14, 12, 'culture'], tram: ['Lancer une ligne de tramway', 30, 20, 'transports'], parc: ['Aménager un parc', 7, 7, 'proprete'], police: ['Renforcer la police municipale', 8, 7, 'securite'], logements: ['Bâtir des logements sociaux', 18, 12, 'social'], marche: ['Rénover le marché couvert', 9, 8, 'culture'] };
/* Lois et mesures nationales : [nom, domaine, force, capital politique] */
const LOIS = {
  baisse_impots: ['Baisser les impôts', 'impôts', -6, 25], hausse_impots: ['Augmenter les impôts', 'impôts', 6, 35], minima: ['Augmenter le salaire minimum', 'social', 6, 22], coupes: ['Réduire les aides sociales', 'social', -6, 34], hopital: ['Plan pour l’hôpital', 'santé', 7, 20], ecole: ['Recruter des enseignants', 'éducation', 7, 20], police_n: ['Recruter des policiers', 'sécurité', 6, 18], rearmer: ['Augmenter le budget militaire', 'défense', 8, 28], desarmer: ['Réduire l’armée', 'défense', -7, 26], usines: ['Relancer l’industrie', 'industrie', 7, 24], hlm: ['Construire des logements', 'logement', 7, 20], climat: ['Grande loi climat', 'écologie', 7, 24], ouvrir: ['Ouvrir l’immigration de travail', 'immigration', 6, 30], fermer: ['Restreindre l’immigration', 'immigration', -6, 28], culture_n: ['Soutenir la culture', 'culture', 6, 10], travail: ['Assouplir le droit du travail', 'travail', 7, 38], proteger: ['Protéger les salariés', 'travail', -6, 24], tribunaux: ['Moderniser la justice', 'justice', 6, 14],
};
const DIPLO = { visite: ['Visite officielle', 9, 10], accord: ['Accord commercial', 14, 20], aide: ['Envoyer une aide', 12, 14], denonce: ['Dénoncer publiquement', -14, 8], sanctions: ['Sanctions économiques', -26, 18], guerre: ['Déclarer la guerre', -100, 60], paix: ['Proposer la paix', 30, 25] };
const PARTIS = { gauche: ['Alliance sociale', ['social', 'santé', 'éducation']], ecologie: ['Mouvement vert', ['écologie', 'logement', 'culture']], centre: ['Union du centre', ['travail', 'industrie', 'diplomatie']], droite: ['Rassemblement conservateur', ['sécurité', 'impôts', 'défense']], local: ['Sans étiquette', ['logement', 'sécurité', 'culture']] };

/* Ombre : volontairement abstrait. [nom, gain par heure, chaleur par heure, prestige demandé, phrase] */
const OMBRES = { combines: ['Petites combines', 16, .16, 0], recel: ['Revente d’objets volés', 27, .34, 12], jeux: ['Jeux clandestins', 42, .36, 26], contrefacon: ['Contrefaçon', 56, .5, 34], trafic: ['Trafic', 98, .95, 44], reseau: ['Diriger un réseau', 230, 1.35, 66] };

/* Ambitions : des étapes que le jeu sait vérifier */
const AMBITIONS = { affaire: 'Bâtir une entreprise', fortune: 'Faire fortune', pouvoir: 'Diriger le pays', famille: 'Fonder une famille', celebrite: 'Devenir célèbre', savoir: 'Devenir une référence', sommet: 'Arriver au sommet de mon métier', monde: 'Voir le monde', ombre: 'Régner dans l’ombre', paix: 'Vivre heureux et longtemps' };
module.exports = { SAVOIRS, NIVEAUX, CARRIERES, carriereDe, FORMATIONS, BUDGET, VEHICULES, LOGEMENTS, QUARTIERS, MARCHES, MAUX, MOMENTS, LIEUX, PROJETS, VILLE, CHANTIERS, LOIS, DIPLO, PARTIS, OMBRES, AMBITIONS };
