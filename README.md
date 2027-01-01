# D_EARTH

Une vie dans le vrai monde, à plusieurs. Chacun crée son personnage, gère son temps, son argent, ses proches et ses ambitions, et agit sur un monde commun : mêmes cours de bourse, mêmes lois, mêmes guerres pour tous.

Le jeu se joue sans IA. Si vous le voulez, un Claude peut venir tenir la conscience des personnages et raconter les tours.

![En jeu](docs/images/jeu.jpg)
![La fenêtre Action](docs/images/action.jpg)
![Carte](docs/images/europe.jpg)

## Jouer

1. Lancer `D_EARTH.exe` (à fabriquer, voir plus bas), ou `node serveur/principal.js` avec Node 22.5 ou plus.
2. La fenêtre donne une adresse. L'ouvrir dans un navigateur et la donner aux autres joueurs, sur ordinateur, tablette ou téléphone.
3. Créer un salon, partager le code, créer les personnages, lancer.

Un tour dure un, trois ou six mois, au choix de l'hôte. Il passe quand tout le monde a appuyé sur « Mois suivant ». Un minuteur est possible. Un joueur absent ne bloque pas les autres.

Les parties sont dans le dossier `parties/` ; le copier suffit à tout sauvegarder.

**Depuis l'extérieur** : `node outils/site-nas.cjs <dossier>` prépare la page du jeu et un relais PHP (`outils/relais/`) pour un site web. Le site transmet, l'ordinateur de l'hôte reste le serveur. Le relais s'appuie sur la connexion du site de l'auteur, à adapter ailleurs. Un réseau privé (Tailscale) marche aussi. Éviter d'ouvrir le port directement sur internet, le serveur ne chiffre pas lui-même.

## Ce qu'on y fait

- **Gérer** : 168 heures par semaine à répartir, un travail, des études, un logement, une santé, une entreprise, des projets, la bourse, le casino, l'ombre et la politique. Le détail est dans [docs/GESTION.md](docs/GESTION.md).
- **Tout tenter** : la fenêtre « Action » permet d'agir sur n'importe qui et n'importe quoi. Une cible, un but, des moyens, et le jeu calcule les chances. Ruiner un rival, faire chuter un cours, chasser un joueur du pays, fonder un mouvement : seul le poids de votre personnage décide.
- **Peser** : acheter cent milliards d'une monnaie fait monter son cours pour tous. Un chef d'État peut gracier ou bannir un joueur, un pays en colère peut le renverser.

## Inviter une gérante

L'hôte ouvre les réglages, choisit « Inviter une gérante » et copie le message dans une discussion Claude Code, la sienne ou celle d'un ami. Aucune clé d'API. Elle attend sans rien consommer et ne se réveille que pour une question, une action libre ou la fin d'un tour. Elle ne voit que la partie, jamais l'ordinateur.

Mode d'emploi, demandes et réponses : [docs/API.md](docs/API.md).

## Les images

Portraits et scènes sont dessinés pendant les ellipses par l'ordinateur qui fait serveur. Copier `reglages.exemple.json` en `reglages.json` à côté de l'exe (ou à la racine du dépôt) et donner le chemin d'un générateur : un programme qui lit une commande JSON par ligne (voir `serveur/images.js`) et un modèle FLUX.2 klein. Les visages vieillissent à partir de leur portrait précédent. Sans générateur, le jeu utilise les 180 portraits de `jeu/visages/`.

## Dans le dépôt

- `serveur/` : `principal.js` (adresse et échanges), `jeu.js` (salons, tours), `moteur.js` (le monde et la liste fermée des effets), `libre.js` (la fenêtre Action), `puissance.js` (le poids des joueurs), `gerante.js` (l'API), `vie.js`, `affaires.js`, `recits.js`, `tentations.js`, `quotidien.js`, `evenements.js`, `images.js`, `base.js` (SQLite).
- `jeu/` : l'écran des joueurs. `carte.js` dessine la carte avec la carte graphique, `gerante.md` est le message donné à Claude.
- `donnees/monde.json` : pays, régions, villes, dirigeants. Fabriqué par `outils/monde.cjs`.
- `outils/fabrique.cjs` : fabrique `dist/D_EARTH.exe` (Node 25.5 ou plus). `outils/vies.cjs` : joue des vies entières pour vérifier l'équilibre. `outils/visages.cjs` : redessine la réserve de portraits.
- `site/` : la première version, pour un seul joueur, sans serveur. Ouvrir `site/index.html`. Elle part de [Get Rich or Die Trying](https://github.com/lasmakilyasss-design/CLAUDATHON) ; `origine/`, `geo/`, `outils/moteur.py` et `outils/carte_france.py` servent à la fabriquer.
- [docs/ANALYSE-ET-PLAN.md](docs/ANALYSE-ET-PLAN.md) : l'analyse de départ.

## Sources

Régions, pays et villes : Natural Earth (domaine public). Chiffres des pays : Banque mondiale (CC BY 4.0). Dirigeants : Wikidata (CC0). Version solo : IGN Admin Express par france-geojson (Licence Ouverte), icônes Phosphor (MIT). Code : topojson et earcut (ISC), Preact (MIT), htm (Apache 2.0). Polices : Gabarito, Hanken Grotesk, Mr Dafoe, Righteous (OFL). Images créées avec FLUX.2 klein et Z-Image.

Les dirigeants réels apparaissent sous leur nom, sans portrait. Ce qu'ils font dans une partie est de la fiction, et le jeu refuse les actions contre leur vie privée ou leur sécurité.
