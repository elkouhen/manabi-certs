# Design system d'Éclaircie

Page vivante, avec les vrais composants : `npm run dev --prefix web`, puis `/design.html`.

## Idée

Apprendre dégage le ciel. **Le ciel est une mesure, jamais un décor** : en tête d'une page qui parle d'une chose
mesurée (accueil, service, parcours, bilan, examen), il montre la part acquise. Une page sans mesure n'a pas de ciel.

## Règles

1. **Une couleur, un sens.** Bleu : ce qui s'actionne. Soleil : ce qui est acquis ou à retenir. Vert, rouge : juste, faux.
   La couleur ne parle jamais seule : une icône ou un mot dit la même chose.
   Seule l'ambiance suit la certification : aube pour AWS (fond et horizon chauds), plein jour pour Google Cloud. Elle touche
   les fonds, le ciel et le nom en haut des pages, jamais les couleurs qui ont un sens.
2. **Une jauge a huit parts**, comme les octas de la météo. Le chiffre exact est écrit à côté.
3. **Le contenu a des coins, les commandes sont des pilules.**
4. **Une liste est une surface**, avec des filets. Pas une pile de cartes.
5. **Un seul bouton principal par écran.**
6. **Cible tactile de 44 px au moins**, contraste de 4,5 au moins, animations coupées si le système le demande.
7. **Un mouvement répond à un geste.** Sur mobile, une page entre par la droite et repart par la droite ; un onglet se fond dans l'autre, la pastille glisse vers l'onglet touché, une fiche
   s'ouvre, le signe juste ou faux tombe. Un seul moment plus ample : le ciel qui se dégage, au bilan et quand tu progresses.
   Rien ne bouge seul, à part les nuages.

## Fichiers

| Fichier (`web/src`) | Contenu |
|---|---|
| `styles/tokens.css` | Couleurs des deux thèmes, tailles, espacements, rayons, commandes |
| `styles/base.css` | Éléments HTML, grille de page, passage d'une page à l'autre |
| `styles/components.css` | Horizon, surfaces, lignes, jauges, boutons, champs, navigation |
| `styles/screens.css` | Ce qui ne sert qu'à un écran |
| `theme.ts` | Thème choisi (Auto, Clair, Sombre), gardé sur l'appareil |
| `nav.ts` | Historique, position rendue, mémoire des onglets, sens du mouvement. Un lien dit ce qu'il fait avec `data-nav` : `tab`, `up`, `swap`, `next`, `previous` |
| `gestures.ts` | Suivre un doigt sur un axe |
| `Sheet.tsx` | La feuille : retour, appui à côté, tirer vers le bas |
| `hooks.ts` | Dernière version connue des pages de lecture, affichée tout de suite puis mise à jour |
| `ui.tsx` | `Horizon`, `Meter`, `Scale`, `LinkRow` |

## Écrans

- **Moins de 60 rem** : une colonne, navigation collée au bord bas de l'écran.
- **À partir de 60 rem** : navigation dans une barre de verre en haut, accueil et listes sur deux colonnes, énoncé à gauche et réponses à droite. Toutes les pages partagent la même largeur et le même bord gauche ; un texte seul s'arrête à 40 rem. Le choix de la certification est dans la barre, et le ciel de l'accueil devient un bandeau.
- **Revenir** rend la page là où on l'avait laissée, réponses dépliées comprises. Le bouton « retour » de la page et celui du téléphone font la même chose. Une série finie ne reste pas dans l'historique.
- **Onglets**, dans l'ordre de l'apprentissage : Accueil, FAQ, Questions, Examen, Profil. Chacun retrouve sa dernière page, sauf Accueil. Toucher l'onglet ouvert remonte en haut, puis mène à la liste.
- **Gestes** : toujours doublés d'un bouton, jamais au bord de l'écran, qui appartient au téléphone. Glisser change d'étape dans une FAQ et répond à une carte retournée. Aucun geste sur une question ou un examen : une réponse se perdrait.
- **Clavier** : A à E (ou 1 à 5) choisit, Entrée valide puis passe à la suite. Entrée ne rend jamais un examen.

## Contrôle

`npm run design --prefix web`, lancé aussi à chaque build, refuse une couleur, une taille de texte ou un rayon écrit hors
de `tokens.css`, un token inconnu et un contraste insuffisant, pour chaque thème et chaque certification. Seule exception : le bouton Google, dont la charte est imposée.
