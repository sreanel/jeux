# Jeux

Petits jeux pour navigateur. Ouvre `index.html` pour voir la liste.

## Structure

```
index.html                     page d'accueil avec tous les jeux
games/<nom>/index.html         un dossier par jeu
```

## Ajouter un jeu

1. Place le jeu dans `games/<nom>/index.html`. Un lien `../../` (classe `home`) ramène à la liste ; donne-lui `position:relative;z-index:5` pour qu'il reste au-dessus des fenêtres.
2. Ajoute une ligne à la liste `GAMES` dans `index.html` (titre, lien, description, type, miniature et, si tu veux, la clé `localStorage` du record). Un bouton de filtre apparaît automatiquement au-dessus des tuiles pour chaque type (`tag`).

## Version

Le numéro de version se trouve dans `version.js` ; il est affiché en bas de la page d'accueil et sur l'écran de début de chaque jeu.
Augmente-le à chaque modification avec :

```
tools/bump-version.sh 2.3
```

Cette commande met aussi la version dans la référence à `version.js` de chaque page. À l'ouverture, chaque page vérifie si une version
plus récente est en ligne et la charge aussitôt, pour que les téléphones ne restent pas bloqués sur une ancienne copie.
Un nouveau jeu charge donc `version.js` avec `<script src="../../version.js?v=…"></script>`.

`version.js` désactive aussi le zoom au double toucher, car les iPhones ignorent `user-scalable=no` : un deuxième toucher rapide annule
le zoom de Safari et transmet lui-même le clic, pour que le toucher compte normalement. Dans les jeux, le zoom par pincement est bloqué aussi.
Dans les jeux, `version.js` retient en plus chaque contact, pour que Safari n'affiche jamais de loupe, de sélection ou de menu
lors d'un appui long ou de touchers rapides. Les événements pointer passent normalement ; `version.js` transmet lui-même le clic après un
toucher bref, donc les boutons et les gestionnaires `click` continuent de fonctionner. Les champs de formulaire (`input`, `label`, ...) restent intacts.
Chaque page qui charge `version.js` en profite automatiquement.

Son : `version.js` ajoute un bouton « Son activé/coupé » sur l'écran de début et de fin (`.overlay .panel`) de chaque jeu,
et relie chaque `<button class="sndbtn">` (le petit haut-parleur en haut à droite) pour pouvoir changer aussi pendant la partie.
La touche M change aussi le son. Le choix vaut pour tous les jeux. Dans un nouveau jeu, la fonction de son doit commencer par
`if(window.SITE_SOUND&&!SITE_SOUND.on)return;`.
