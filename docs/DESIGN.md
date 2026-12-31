# Design system de Manabi

Page vivante, avec les vrais composants : `npm run dev --prefix web`, puis `/design.html`.

## Idée

« Manabi » veut dire « apprentissage ». Au Japon, le professeur entoure d'un cercle une bonne réponse. **Le cercle est une mesure,
jamais un décor** : en tête d'une page qui parle d'une chose mesurée (accueil, service, parcours, bilan, examen), il montre la part
acquise, d'un trait net avec un repère au bout. Le pinceau est réservé au logo (connexion, page À propos). À l'accueil, il mesure la journée : dix questions le ferment, un but qu'on atteint en un quart d'heure ;
la part maîtrisée du programme est écrite avec les domaines. Dans une liste, le même cercle existe en petit. Une page sans mesure n'a pas de cercle, sauf la
connexion, où il sert de logo. Aucun autre signe japonais.

## Règles

1. **Une couleur, un sens.** L'accent : ce qui s'actionne et ce qui est acquis. Il est orange pour AWS, bleu pour Google Cloud et pour Claude,
   et c'est la seule différence entre AWS et Google Cloud. Chaque domaine de l'examen a sa couleur (`--d1` à `--d6`) et son icône, ni vert ni rouge.
   Une FAQ reprend ces six couleurs : chaque service, ou chaque famille s'il n'y a qu'un service, a la sienne dans toute la page (liste du
   haut, titre, mots, fond, chiffres). Ses quatre étapes ont chacune une couleur et une icône, portées par ce qui n'appartient à aucun service. Jaune : à retenir. Vert, rouge : juste, faux.
   La couleur ne parle jamais seule : une icône, un chiffre ou un mot dit la même chose.
2. **Le chiffre exact est toujours écrit** à côté d'un cercle ou d'une jauge. La jauge sert à un compte dans une liste.
3. **Le contenu a des coins, les commandes sont des pilules.**
4. **Une liste est une surface**, avec des filets. Pas une pile de cartes. Seule exception : les domaines, un bloc chacun, avec un grand cercle et
   un encadré teinté qui dit son état. Un trait clair entoure le domaine conseillé : poids à l'examen × part non maîtrisée.
5. **Un seul bouton principal par écran.**
6. **Cible tactile de 44 px au moins**, contraste de 4,5 au moins, animations coupées si le système le demande.
7. **Un mouvement répond à un geste.** Sur mobile, une page entre par la droite et repart par la droite ; un onglet se fond dans l'autre, la pastille glisse vers l'onglet touché, une fiche
   s'ouvre, le signe juste ou faux tombe. Un seul moment plus ample : le cercle qui se ferme, au bilan et quand tu progresses.
   Au bilan, la suite et sa durée restent en bas de l'écran, avec une sortie : on donne envie de continuer, on n'y force pas.
   Rien ne bouge seul.

## Fichiers

| Fichier (`web/src`) | Contenu |
|---|---|
| `styles/tokens.css` | Couleurs des deux thèmes, tailles, espacements, rayons, commandes |
| `styles/base.css` | Éléments HTML, grille de page, passage d'une page à l'autre |
| `styles/components.css` | Cercle, tête de page, surfaces, lignes, jauges, boutons, champs, navigation |
| `styles/screens.css` | Ce qui ne sert qu'à un écran |
| `theme.ts` | Thème choisi (Auto, Clair, Sombre), gardé sur l'appareil |
| `nav.ts` | Historique, position rendue, mémoire des onglets, sens du mouvement. Un lien dit ce qu'il fait avec `data-nav` : `tab`, `up`, `swap`, `next`, `previous` |
| `gestures.ts` | Suivre un doigt sur un axe |
| `Sheet.tsx` | La feuille : retour, appui à côté, tirer vers le bas |
| `hooks.ts` | Dernière version connue des pages de lecture, affichée tout de suite puis mise à jour |
| `.wash` | Bande de couleur en haut d'une page, pêche pour AWS, bleue pour Google Cloud ; en thème sombre, bleu nuit pour les deux, jamais marron. La page elle-même va du presque noir au bleu nuit (`--bg` à `--bg-end`) ; `useWash` la prolonge dans la barre du navigateur |
| `Domain.tsx` | Le bloc d'un domaine, son nom dans une liste de résultats, le choix du domaine conseillé |
| `Ring.tsx` | `Maru` (grand cercle), `Dial` (cercle d'un domaine), `Ring` (petit cercle), les mots qui vont avec la part acquise |
| `Day.tsx` | Le cercle du jour : ses mots, les sept derniers jours, la tuile du bilan |
| `.services` | En tête d'une FAQ qui réunit plusieurs services : une ligne par service, qui mène à son chapitre. Un chapitre (`.service`) ne contient que les concepts de son service ; les services sans chapitre sont réunis à la fin, une fiche chacun. Les chiffres de « Retenir » suivent le même rangement. L'introduction se réduit alors à sa première phrase |
| `ui.tsx` | `Head`, `Meter`, `Scale`, `LinkRow` |

## Écrans

- **Moins de 60 rem** : une colonne, navigation collée au bord bas de l'écran.
- **À partir de 60 rem** : navigation dans une barre de verre en haut, cercle de l'accueil à gauche et programme du jour à droite, listes sur deux colonnes, énoncé à gauche et réponses à droite. Toutes les pages partagent la même largeur et le même bord gauche ; un texte seul s'arrête à 40 rem. Le choix de la certification est dans la barre.
- **Revenir** rend la page là où on l'avait laissée, réponses dépliées comprises. Le bouton « retour » de la page et celui du téléphone font la même chose. Une série finie ne reste pas dans l'historique.
- **Onglets**, dans l'ordre de l'apprentissage : Accueil, FAQ, Questions, Examen, Profil. Chacun retrouve sa dernière page, sauf Accueil. Toucher l'onglet ouvert remonte en haut, puis mène à la liste.
- **Gestes** : toujours doublés d'un bouton, jamais au bord de l'écran, qui appartient au téléphone. Glisser change d'étape dans une FAQ et répond à une carte retournée. Aucun geste sur une question ou un examen : une réponse se perdrait.
- **Clavier** : A à E (ou 1 à 5) choisit, Entrée valide puis passe à la suite. Entrée ne rend jamais un examen.

## Contrôle

`npm run design --prefix web`, lancé aussi à chaque build, refuse une couleur, une taille de texte ou un rayon écrit hors
de `tokens.css`, un token inconnu et un contraste insuffisant, pour chaque thème et chaque certification. Seule exception : le bouton Google, dont la charte est imposée.
