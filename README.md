# D_EARTH

Simulation de vie sur PC, dans le navigateur. Elle part de la simulation de [Get Rich or Die Trying](https://github.com/lasmakilyasss-design/CLAUDATHON), avec une interface refaite pour grand écran.

**Jouer** : ouvrir `site/index.html`, par un double-clic ou depuis n'importe quel hébergement web. Rien à installer. Les parties sont enregistrées dans le navigateur.

| Touche | Effet |
|---|---|
| Espace | lancer le temps, le mettre en pause, ouvrir la décision en attente |
| 1 à 4 | vitesse |
| N | filer jusqu'à la prochaine décision |
| Ctrl + K | chercher un écran, une personne, une ville |

![Tableau de bord](docs/images/tableau-de-bord.png)
![Carte](docs/images/carte.png)
![Réseau](docs/images/reseau.png)

## Ce qu'il y a dans le dépôt

- `site/pc/` : l'interface PC, écrite à la main. C'est ici qu'on travaille.
- `site/moteur/` : la simulation, fabriquée par un script. Ne pas la modifier à la main.
- `origine/` : le jeu d'origine, tel que publié (version dans `VERSION.txt`).
- `outils/moteur.py` : sépare la simulation de l'ancien affichage. `outils/carte.py` : fabrique la carte.
- `geo/` : contours bruts utilisés par la carte.
- [docs/ANALYSE-ET-PLAN.md](docs/ANALYSE-ET-PLAN.md) : ce qui est bien fait, ce qui manque, la suite.

Le jeu d'origine n'est publié que sous forme compilée. Si `origine/jeu.js` change, les noms courts de `outils/moteur.py` sont à retrouver ; le script s'arrête avec une erreur quand un point d'accroche a disparu.

## Sources

Contours des départements et régions : IGN Admin Express, par france-geojson (Licence Ouverte). Pays et fleuves : Natural Earth (domaine public). Icônes : Phosphor (MIT). Polices : Gabarito, Hanken Grotesk, Mr Dafoe, Righteous (OFL).
