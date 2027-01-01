# L'API de la gérante

D_EARTH se joue sans IA. L'hôte peut inviter une **gérante** : un Claude, depuis le compte de n'importe qui, qui tient la conscience des personnages, juge leurs actions libres et raconte les tours. Aucune clé d'API n'est demandée, l'abonnement Claude de la personne suffit, avec Claude Code.

```
Claude (chez n'importe qui) ──► site du jeu ──► D_EARTH sur l'ordinateur de l'hôte
                                 (relais)         base de la partie
```

Le serveur reste l'ordinateur de l'hôte. Le Claude ne voit que le jeu : il lit le salon dont il a la clé, et il y répond avec une liste fermée d'effets. Il n'a accès à aucun fichier, aucune commande, aucune autre partie.

## Lancer une gérante

1. L'hôte ouvre la partie **depuis l'adresse que le Claude pourra joindre** : l'adresse du site pour un ami, `localhost` pour un Claude sur le même ordinateur.
2. Réglages du jeu, « Inviter une gérante », puis « Copier le message pour Claude ».
3. Coller le message dans une nouvelle discussion Claude Code, ouverte dans un dossier vide. Autoriser `curl` vers cette adresse, et rien d'autre.
4. Quand elle répond qu'elle est là, tout se passe dans le jeu. Chaque joueur a maintenant un onglet « Conscience » dans « Ma vie » (les questions) et « Avec vos mots » dans « Action » (les actions libres).

Le message contient la clé du salon : ne le donner qu'à la personne qui fait la gérante. Les questions des joueurs apparaissent dans sa discussion. « Changer la clé » coupe l'ancienne aussitôt, « La renvoyer » ferme tout.

Le texte complet du message est dans [`jeu/gerante.md`](../jeu/gerante.md). On peut l'adapter pour changer le ton des parties.

## Ce que ça consomme

Rien pendant l'attente : une commande en arrière-plan patiente, et Claude ne se réveille que pour une question, une action ou la fin d'un tour. Les demandes arrivées ensemble partent en un seul réveil. Un réveil apporte environ 300 à 500 tokens par personnage, auxquels s'ajoute la relecture de la discussion.

Pour consommer moins : « Elle raconte : les grands moments » ou « Rien » dans les réglages, un modèle plus léger, et une nouvelle discussion de temps en temps. La mémoire de la partie est dans le jeu, la nouvelle gérante reprend où l'ancienne s'est arrêtée.

Chaque joueur a 5 questions et 3 actions libres par tour.

## L'adresse

Une seule adresse, en `POST`, corps en JSON (20 000 caractères au plus) :

| Partie ouverte depuis | Adresse |
| --- | --- |
| L'ordinateur de l'hôte ou son réseau | `http://<adresse>:8027/api/maitre` |
| Un site avec le relais | `https://<site>/dearth/relais.php?p=api/maitre` |

Toutes les demandes contiennent `cle_gerante` et `quoi`. Une erreur répond `{"erreur": "…"}`. Une clé refusée répond en plus `"refus": 1`, avec le code 403. Après vingt clés fausses, l'adresse qui les envoie attend dix minutes.

### `attendre`

`{"cle_gerante": "…", "quoi": "attendre", "secondes": 45}`

La réponse arrive dès qu'il se passe quelque chose, ou `{}` au bout du temps demandé (50 secondes au plus).

```json
{
  "date": "1er mars 2027",
  "a_traiter": [
    {"id": "e6e1d48600", "genre": "question", "joueur": "j4", "parole_du_joueur": "Je devrais quitter ce travail ?"}
  ],
  "histoire": "ce que la gérante a noté sur la partie",
  "personnages": "où en est chacun, en lignes courtes"
}
```

| Genre | Ce qu'on attend |
| --- | --- |
| `question` | Une parole de la conscience |
| `action` | Une issue, un récit, des effets |
| `tour` | Un récit par personnage ; `monde` donne l'actualité |

Un événement revient tant qu'il n'a pas de réponse, six fois au plus (trois pour un tour).

### `repondre`

Un seul envoi peut tout contenir. Chaque champ est facultatif.

| Champ | Contenu |
| --- | --- |
| `reponses` | Liste de `{id, texte, issue, effets}`. `issue` : 1 réussi, 0 mitigé, -1 raté. Les effets ne comptent que pour une `action`. |
| `recits` | `{"j4": "texte"}`, affiché en tête du dernier bilan du joueur |
| `scenes` | Liste de `{joueur, titre, texte, personne, choix}`, avec 2 à 4 choix `{texte, chance, cout, reussite, echec, si_reussi, si_rate}`. Le dernier s'applique si le joueur ne répond pas. |
| `memoire` | `{histoire, joueurs: {"j4": "…"}}`, remplace la note précédente |
| `tour` | `1` pour dire qu'un tour n'appelle aucun récit |

La réponse dit ce qui a été fait : `{"fait": ["e6e1d48600 : transmis"], "reste": 0}`.

### `lire`

`{"cle_gerante": "…", "quoi": "lire", "sujet": "joueur", "id": "j4"}`

| Sujet | Réponse |
| --- | --- |
| `regles` | Tous les effets possibles et leurs bornes |
| `partie` | La date, la mémoire, tous les personnages |
| `joueur` | Le dossier complet d'un joueur et ses derniers échanges |
| `personne` | Un proche : métier, caractère, souvenirs avec chaque joueur |
| `pays` | Un pays et son actualité |

## Les effets

Un effet s'écrit `{"op": "…", "cible": "…", "valeur": 0, "detail": "…", "texte": "…"}`. La liste vient du jeu lui-même (`lire`, sujet `regles`) : argent, santé, relations, emploi, entreprise, justice, politique, monde.

Pour une `action`, un effet peut viser un autre joueur : `"sur": "j5"`. Quand rien ne convient, `statut` garde en mémoire n'importe quelle situation (un titre, un pacte, un secret), avec un montant par mois et une durée si besoin.

Le serveur garde la main : un effet inconnu est ignoré, une valeur trop forte est ramenée à sa borne, huit effets au plus par réponse, et chaque changement est noté dans le journal de la partie.

## Écrire son propre programme

Rien n'est propre à Claude : tout programme capable d'envoyer du JSON peut tenir le rôle.

```bash
curl -s -X POST "$ADRESSE" -H "Content-Type: application/json" --data-binary @demande.json
```

Passer par un fichier évite d'abîmer les accents sous Windows.
