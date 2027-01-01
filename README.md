# D_EARTH

Une vie dans le vrai monde, à plusieurs. Chacun crée son personnage, gère son temps, son argent, ses proches et ses ambitions, et agit sur un monde commun : mêmes cours de bourse, mêmes lois, mêmes guerres pour tous.

Sans IA, c'est un jeu de gestion complet. Avec un Claude comme gérante, deux barres s'ajoutent, Action et Conscience, et tout devient possible.

![En jeu](docs/images/jeu.jpg)
![Action et conscience](docs/images/action.jpg)
![Carte](docs/images/europe.jpg)

## Jouer

1. Lancer `D_EARTH.exe` (à fabriquer, voir plus bas), ou `node serveur/principal.js` avec Node 22.5 ou plus.
2. La fenêtre donne une adresse. L'ouvrir dans un navigateur et la donner aux autres joueurs, sur ordinateur, tablette ou téléphone.
3. Créer un salon, partager le code, créer les personnages, lancer.

Un tour dure un jour, une semaine, un, deux, trois, six mois ou un an. L'hôte peut changer cette durée en pleine partie. Le tour passe quand tout le monde a appuyé sur le bouton. Salaires, loyers et impôts tombent le 1er du mois. Un minuteur est possible. Un joueur absent ne bloque pas les autres.

Les parties sont dans le dossier `parties/` ; le copier suffit à tout sauvegarder.

**Depuis l'extérieur** : `node outils/site-nas.cjs <dossier>` prépare la page du jeu et un relais PHP (`outils/relais/`) pour un site web. Le site transmet, l'ordinateur de l'hôte reste le serveur. Le relais s'appuie sur la connexion du site de l'auteur, à adapter ailleurs. Un réseau privé (Tailscale) marche aussi. Éviter d'ouvrir le port directement sur internet, le serveur ne chiffre pas lui-même.

## Ce qu'on y fait

- **Gérer** : 168 heures par semaine à répartir, un travail, des études, un logement, une santé, une entreprise, des projets, la bourse, le casino, l'ombre et la politique. Le détail est dans [docs/GESTION.md](docs/GESTION.md).
- **Peser** : acheter cent milliards d'une monnaie fait monter son cours pour tous. Un pays en colère renverse son dirigeant.
- **Tout tenter**, avec une gérante : écrire ce qu'on fait, avec ses mots, et vivre les conséquences. Ruiner un rival, prendre le trône, chasser un joueur du pays, fonder une religion.
- **Se voir vivre** : après chaque décision, l'accueil montre une image du personnage en train de le faire (avec un générateur, voir plus bas).

## Inviter une gérante

Deux façons, sans clé d'API. Si Claude Code est connecté sur l'ordinateur qui fait serveur, « Lancer sur cet ordinateur » dans les réglages suffit : le modèle, la réflexion, la difficulté et la part d'abonnement à ne pas dépasser se règlent dans le jeu, qui affiche la consommation. Sinon, « Inviter depuis une discussion » donne un message à coller dans une discussion Claude Code, la sienne ou celle d'un ami. Elle attend sans rien consommer et ne se réveille que pour une question, une action libre ou la fin d'un tour. Elle ne voit que la partie, jamais l'ordinateur.

Mode d'emploi, demandes et réponses : [docs/API.md](docs/API.md).

## Les images

Portraits et scènes sont dessinés par l'ordinateur qui fait serveur, après chaque décision et pendant les ellipses. Copier `reglages.exemple.json` en `reglages.json` à côté de l'exe (ou à la racine du dépôt) et donner le chemin d'un générateur : un programme qui lit une commande JSON par ligne (voir `serveur/images.js`) et un modèle FLUX.2 klein. Les visages vieillissent à partir de leur portrait précédent. Sans générateur, le jeu utilise les 180 portraits de `jeu/visages/`.

## Dans le dépôt

- `serveur/` : `principal.js` (adresse et échanges), `jeu.js` (salons, tours), `moteur.js` (le monde et la liste fermée des effets), `libre.js` (les actes de la gérante), `scenes.js` (ce que montre chaque image), `puissance.js` (le poids des joueurs), `gerante.js` (l'API), `claude.js` et `auto.js` (la gérante lancée par le serveur), `vie.js`, `affaires.js`, `recits.js`, `tentations.js`, `quotidien.js`, `evenements.js`, `images.js`, `base.js` (SQLite).
- `jeu/` : l'écran des joueurs. `carte.js` dessine la carte avec la carte graphique, `gerante.md` est le message donné à Claude.
- `donnees/monde.json` : pays, régions, villes, dirigeants inventés. Fabriqué par `outils/monde.cjs` et `outils/chefs.cjs`.
- `outils/fabrique.cjs` : fabrique `dist/D_EARTH.exe` (Node 25.5 ou plus). `outils/vies.cjs` : joue des vies entières pour vérifier l'équilibre. `outils/visages.cjs` : redessine la réserve de portraits.
- `site/` : la première version, pour un seul joueur, sans serveur. Ouvrir `site/index.html`. Elle part de [Get Rich or Die Trying](https://github.com/lasmakilyasss-design/CLAUDATHON) ; `origine/`, `geo/`, `outils/moteur.py` et `outils/carte_france.py` servent à la fabriquer.
- [docs/ANALYSE-ET-PLAN.md](docs/ANALYSE-ET-PLAN.md) : l'analyse de départ.

## Sources

Régions, pays et villes : Natural Earth (domaine public). Chiffres des pays : Banque mondiale (CC BY 4.0). Fonctions et âges des dirigeants : Wikidata (CC0). Version solo : IGN Admin Express par france-geojson (Licence Ouverte), icônes Phosphor (MIT). Code : topojson et earcut (ISC), Preact (MIT), htm (Apache 2.0). Polices : Gabarito, Hanken Grotesk, Mr Dafoe, Righteous (OFL). Images créées avec FLUX.2 klein et Z-Image.

Les dirigeants du jeu sont des personnages inventés. Toute ressemblance de nom est un hasard.
