# La gestion, sans IA

Règle de base : **le joueur règle, le jeu calcule, le tour donne le résultat.** Une gérante peut raconter par-dessus (voir [API.md](API.md)), jamais l'inverse.
Chaque écran doit montrer trois choses avant de valider : ce que ça coûte, ce que ça rapporte, ce qu'on risque.

| Dimension | Ce que le joueur règle | Ce que le jeu calcule |
|---|---|---|
| **Temps** | Les 168 heures de la semaine : sommeil, travail en plus, études, entreprise, proches, sport, loisirs, projets, politique… | Énergie, stress, moral, santé. Trop d'heures = on les rabote et on s'épuise |
| **Travail** | Offres, candidatures, négociation, façon de travailler, augmentation, promotion, temps partiel, démission, retraite | Chance selon savoirs, diplôme, expérience, relations et chômage du pays. Performance, primes, licenciement |
| **Études** | Plus de trente formations, du CAP au doctorat, stages courts | Moyenne sur 20, examen chaque année, mention, redoublement, bourse |
| **Argent** | Budget de vie poste par poste, livret, neuf placements, trading, prêts | Impôt progressif, cours partagés par tous les joueurs, droit au crédit, surendettement |
| **Logement** | Louer, acheter, rénover, mettre en location, déménager dans n'importe quelle ville de la carte | Prix au m² selon la ville, loyers, locataires, travaux, valeur |
| **Santé** | Médecin, psy, mutuelle, sport, repos, traitement | Maladies selon l'âge et le mode de vie |
| **Proches** | Voir, aider, offrir, demander un service, séduire, vivre ensemble, se marier, avoir des enfants | Lien, confiance, caractères qui vont ensemble ou non, oubli avec le temps |
| **Entreprise** | Prix, gammes, équipe, horaires, matières, matériel, publicité, sites, franchise, associés, prêts, bourse | Compte du mois prévu avant de valider, concurrents, moral de l'équipe, valeur |
| **Projets** | Livre, album, chaîne, application, association, invention, marathon… | Qualité selon le temps et le talent, ventes, droits, notoriété |
| **Politique** | Parti, campagne, budget de la ville ou du pays, mesures, diplomatie, guerre et paix | Sondages, popularité, effets sur le pays |
| **Ombre** | Activités illégales (abstraites), équipe, argent sale | Chaleur policière, arrestation, procès, prison |
| **Voyages** | Partir n'importe où sur la carte | Coût selon la distance, moral, pays visités |
| **Quotidien** | Petits boulots, achats, collections, fêtes, club de sport, publications | Énergie, réputation, revenus d'appoint, niveau sportif |
| **Tentations** | Jeux du casino, consommation, coups | Gains réels à long terme sous 100 %, dépendance, police |
| **Action** | Une cible, un but, un moyen, de l'argent | Le poids de l'auteur contre celui de la cible, puis les conséquences |
| **Pouvoir** | Décisions sur les joueurs du pays, régime, coup d'État, mécénat | Opinion, recours en justice, révolte, exil |
| **Entre joueurs** | Don, prêt, parts d'entreprise, sortie, couple | L'autre accepte ou refuse |

## Tout tenter

La fenêtre « Action » suit une seule règle pour tout. Chaque moyen (parole, influence, relations, savoir, ruse, force, loi, pouvoir) vaut ce que la vie du personnage en a fait, l'argent engagé s'y ajoute. En face, la cible pèse son influence, sa fortune, sa taille. L'écart donne les chances, affichées avant d'agir.

- Trois tentatives par tour. S'en prendre deux fois à la même cible de la même façon demande six mois.
- Un acte hors la loi raté attire la police et peut finir au tribunal.
- Un joueur visé l'apprend et peut riposter, porter plainte ou chercher qui a agi.
- Les mineurs et la vie privée des dirigeants réels sont protégés.

Les cours suivent les ordres des joueurs : le prix monte avec la part du marché achetée et redescend à la vente, donc un aller-retour seul ne rapporte rien.

## Le tour

Un tour dure un, trois ou six mois (choix de l'hôte). Il s'arrête plus tôt pour une élection ou un procès.
Le temps avance avec « Mois suivant » quand tous les joueurs présents sont prêts. Un minuteur est possible, mais pas imposé.

## Équilibre visé

- Un salarié au SMIC s'en sort en vivant simplement et met un peu de côté.
- Travailler 60 heures rapporte plus, et se paie en moins d'un an en stress et en santé.
- Une petite entreprise bien tenue fait vivre son patron en six à dix-huit mois ; une entreprise laissée seule perd de l'argent.
- Devenir médecin prend des années ; devenir chef de l'État se prépare sur plusieurs mandats.
- L'argent de l'ombre est rapide et finit souvent devant un juge.

`node outils/vies.cjs` joue des vies entières avec plusieurs styles de joueurs pour vérifier ces cinq points.
