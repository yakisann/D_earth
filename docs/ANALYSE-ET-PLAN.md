# D_EARTH : analyse et plan

Constats tirés de la lecture du code et de quatre vies jouées par un robot qui répond au hasard (de 7 à 15 ans de jeu chacune, 910 décisions au total).

## 1. Ce qui est bien fait : à garder

- **L'argent.** Chaque euro a une origine et une destination. Impôts, prêts, impayés, saisies et fichage bancaire s'enchaînent logiquement. C'est la partie la plus solide.
- **Le temps.** La vie avance par demi-heures. Une semaine n'a que 168 heures, donc chaque choix a un prix.
- **Le corps et la tête.** Sommeil, stress, moral et santé agissent les uns sur les autres et sur le travail.
- **L'économie du pays.** Inflation, taux, chômage et cycles pèsent sur les loyers, les salaires et les placements.
- **L'écriture.** 879 situations, un ton juste et drôle. Dans les vies jouées, elles se répètent peu : 255 situations différentes sur 286 en quinze ans.
- **La mémoire des gens.** Une personne blessée ou aidée peut revenir au moins cinq ans plus tard comme banquier, recruteur ou juge. C'est exactement l'idée de l'homme du stand, déjà en germe. L'ancienne interface la montrait à peine.

## 2. Ce qui ne va pas

| Problème | Ce que l'on constate | Conséquence |
|---|---|---|
| Le monde tourne autour du joueur | Dans les quatre vies, 100 % des connaissances habitent sa ville | Pas de vraie géographie humaine |
| La mémoire est trop rare | 5 à 11 souvenirs actifs, et aucune personne revenue dans un rôle en 7 à 15 ans | On ne remarque pas la meilleure idée du jeu |
| Les événements tombent du ciel | Ils sont tirés dans une liste, selon des conditions | Ils arrivent *au* joueur, ils ne viennent pas de quelqu'un |
| Une situation se referme souvent sur elle-même | Beaucoup de choix se soldent par un gain, une perte ou une humeur | L'effet « + 1 000 € et voilà » |
| Les personnages n'ont pas de projet | Ils ont un métier, un caractère et un lien, mais pas de but qu'ils poursuivent seuls | Impossible de collaborer vraiment |

## 3. Ce qui n'est pas assez poussé

- **La carte** : 13 villes (dont une inventée), chacune résumée à une poignée de chiffres. Ni quartiers, ni habitants, ni propriétaire.
- **La politique** : une belle carrière, de la mairie à l'Élysée, mais avec des mesures toutes faites et aucun autre pays en face.
- **Les entreprises** : on dirige des chiffres. Pas d'adresse, pas de concurrent, pas de réseau de restaurants sur une carte.
- **Le monde** : pas de pays étrangers, de frontières, d'armées ni de diplomatie.
- **Le multijoueur** : impossible en l'état. La partie entière est un seul bloc de données construit pour une seule personne, dans son navigateur.

## 4. La règle qui tient tout : l'IA propose, le moteur décide

L'IA ne modifie jamais le monde directement. Elle choisit parmi des actions connues (« rencontrer », « proposer une association », « voter une loi », « céder un quartier ») et écrit le texte. Le moteur vérifie que c'est possible, applique et enregistre. C'est ce qui garde une partie cohérente après cent heures de jeu.

> **Depuis** : le jeu se joue entièrement sans IA ([GESTION.md](GESTION.md)). Une gérante Claude, facultative, passe par [l'API](API.md). La règle ci-dessus reste la même.

## 5. Plan

**Où on en est (janvier 2027)** : la version à plusieurs (`serveur/` et `jeu/`) est repartie d'une base neuve. Faits : les gens avec but et souvenirs (1), le monde en base avec son journal (2), les villes coupées en deux (3, par une ligne de partage ; les quartiers un par un restent à faire), l'IA qui juge et raconte (4), élections, mesures, relations et guerres (5, sans alliances ni sièges), les salons à plusieurs (6). Restent : lois détaillées, partis, alliances, un lieu qui garde toujours la même image.

### Étape 1 : des gens qui comptent
Chaque personne reçoit un but, une adresse, une ville et des souvenirs. Les rencontres créent des **fils d'histoire** : l'homme du stand a un projet, il avance sans vous, il vous recroise, il se souvient.
*Réussi quand* : dans une partie de dix ans, au moins trois personnes reviennent et changent le cours de la vie.

### Étape 2 : le monde dans une base de données
Un serveur garde le monde. Chaque changement est une ligne datée : qui, quoi, où, pourquoi. On peut revoir l'histoire ou revenir en arrière. La simulation d'une vie est réécrite proprement, morceau par morceau.
*Réussi quand* : on ferme le navigateur, on reprend sur un autre PC, et tout est là.

### Étape 3 : la carte fine
Monde, pays, région, ville, quartier. Chaque quartier a un propriétaire **à une date donnée** et peut changer de main seul. Berlin-Est et Berlin-Ouest deviennent deux listes de quartiers, et non un cas à part. On commence par la France et l'Allemagne avant d'élargir.
*Réussi quand* : on coupe Berlin en deux sur la carte, et loyers, lois et habitants suivent.

### Étape 4 : l'IA qui raconte
Elle fait vivre les fils d'histoire et les pays. Une IA rapide écrit le quotidien, une plus puissante sert aux grands tournants. Un budget par partie évite les mauvaises surprises, et les 879 situations existantes prennent le relais si elle ne répond pas.
*Réussi quand* : deux parties identiques au départ racontent deux histoires différentes, sans contradiction.

### Étape 5 : pays, pouvoir et guerre
Lois écrites librement et traduites en effets, partis, alliances, armées, sièges de ville. Les entreprises gagnent des adresses et des franchises sur la même carte.

### Étape 6 : à plusieurs
Horloge commune : le monde avance pour tous, et une décision sans réponse dans le délai suit la consigne laissée par le joueur. On peut s'ignorer, vivre ensemble, s'associer ou se combattre.
*Réussi quand* : deux joueurs ouvrent un restaurant ensemble, puis se brouillent.

### Les images, à chaque étape
Un style unique, celui des décors actuels. Les visages sont déjà dessinés par le code et vieillissent : on étend ce système. Pour les lieux et les scènes, une image est créée une fois, vérifiée, rangée, puis réutilisée. Une même boulangerie garde donc toujours le même visage.

## 6. Ce qu'il faut décider ou récupérer

1. **Le code source d'origine.** Le dépôt public ne contient que la version compilée, presque illisible. Avec les sources, l'étape 2 consiste à déplacer du code ; sans elles, il faut le réécrire.
2. **L'époque de départ.** Aujourd'hui, le jeu commence en 2026. Berlin coupé en deux suppose soit des départs historiques, soit une histoire qui dérape.
3. **Où tourne le serveur** : chez soi pour quelques amis, ou hébergé si le jeu s'ouvre à tous.
