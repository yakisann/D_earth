# D_EARTH

Une vie dans le vrai monde, à plusieurs. Chacun crée son personnage, écrit ce qu'il fait avec ses mots, et une IA juge si c'est possible, ce que ça donne et comment le monde réagit.

![En jeu](docs/images/jeu.jpg)
![Carte](docs/images/europe.jpg)
![Création du personnage](docs/images/creation.jpg)

## Jouer

1. Lancer `D_EARTH.exe` (à fabriquer, voir plus bas), ou `node serveur/principal.js` avec Node 22.5 ou plus. Sur un NAS : `./demarrer.sh`.
2. La fenêtre donne une adresse. L'ouvrir dans un navigateur et la donner aux autres joueurs.
3. Sur l'ordinateur qui fait serveur, « Régler l'IA » : Claude, ChatGPT ou Gemini, avec sa clé et le modèle voulu. Une IA locale (Ollama, LM Studio) marche aussi. Sans IA, le jeu tourne avec des règles plus simples.
4. Créer un salon, choisir la durée d'une année (10, 30 ou 60 minutes), partager le code, créer les personnages, lancer.

La clé reste dans la base du serveur et n'est jamais envoyée aux joueurs. Les parties sont dans le dossier `parties/` ; le copier suffit à tout sauvegarder.

**Sur un site web PHP** : `node outils/site-nas.cjs <dossier>` prépare la page du jeu et un relais (`outils/relais/`) vers l'ordinateur qui fait serveur. Il s'appuie sur la connexion du site de l'auteur, à adapter ailleurs.

**À distance** : un réseau privé (Tailscale) ou le proxy inverse du NAS. Éviter d'ouvrir le port directement sur internet, le serveur ne chiffre pas lui-même.

## Comment ça se joue

- **Action** : ce que vous faites aujourd'hui, ce mois-ci ou cette année. Chaque action reçoit un avis, une chance, un coût et une durée.
- **Conscience** : ce que votre personnage peut savoir. Son agenda, ses proches, l'actualité, la situation d'un pays.
- **Dates clés** : le temps avance pour tous jusqu'à la prochaine date, ou dès que tout le monde a appuyé sur Next. L'IA rassemble les actions de chacun, tranche quand elles se croisent, et écrit une synthèse par joueur.
- **Proches** : chacun a une histoire, un but, des souvenirs. L'entourage suit votre vie : fournisseurs pour un boulanger, préfets et députés en politique, chefs d'État pour un président.
- **Entreprise** : produits, prix, clientèle, recrutement, managers, publicité, dettes, plusieurs villes.
- **Monde** : 4 578 régions, des pays avec leurs chiffres, des élections, des guerres, et des villes qu'on peut couper en deux.

## Les images

Portraits et scènes sont dessinés pendant les ellipses par l'ordinateur qui fait serveur. Copier `reglages.exemple.json` en `reglages.json` à côté de l'exe (ou à la racine du dépôt) et donner le chemin d'un générateur : un programme qui lit une commande JSON par ligne (voir `serveur/images.js`) et un modèle FLUX.2 klein. Les visages vieillissent à partir de leur portrait précédent. Sans générateur, le jeu utilise les 180 portraits de `jeu/visages/`.

## Dans le dépôt

- `serveur/` : `principal.js` (adresse et échanges), `jeu.js` (salons, horloge), `moteur.js` (le monde et ses règles), `arbitre.js` (ce qu'on demande à l'IA), `ia.js` (Claude, ChatGPT, Gemini, local), `images.js`, `base.js` (SQLite).
- `jeu/` : l'écran des joueurs. `carte.js` dessine la carte avec la carte graphique.
- `donnees/monde.json` : pays, régions, villes, dirigeants. Fabriqué par `outils/monde.cjs`.
- `outils/fabrique.cjs` : fabrique `dist/D_EARTH.exe` (Node 25.5 ou plus). `outils/visages.cjs` : redessine la réserve de portraits.
- `site/` : la première version, pour un seul joueur, sans serveur. Ouvrir `site/index.html`. Elle part de [Get Rich or Die Trying](https://github.com/lasmakilyasss-design/CLAUDATHON) ; `origine/`, `geo/`, `outils/moteur.py` et `outils/carte_france.py` servent à la fabriquer.
- [docs/ANALYSE-ET-PLAN.md](docs/ANALYSE-ET-PLAN.md) : l'analyse de départ et où en est le plan.

L'IA propose, le moteur décide : elle choisit parmi une liste fermée d'effets, et le serveur vérifie chacun avant de l'appliquer. Chaque changement est gardé dans un journal daté.

## Sources

Régions, pays et villes : Natural Earth (domaine public). Chiffres des pays : Banque mondiale (CC BY 4.0). Dirigeants : Wikidata (CC0). Version solo : IGN Admin Express par france-geojson (Licence Ouverte), icônes Phosphor (MIT). Code : topojson et earcut (ISC), Preact (MIT), htm (Apache 2.0). Polices : Gabarito, Hanken Grotesk, Mr Dafoe, Righteous (OFL). Images créées avec FLUX.2 klein et Z-Image.

Les dirigeants réels apparaissent sous leur nom, sans portrait. Ce qu'ils font dans une partie est de la fiction.
