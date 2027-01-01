# « Je sais » et filtre « À apprendre »

Validé par le propriétaire le 2027-01-01.

**Changé à sa demande le même jour :** ce qui est su est masqué par défaut, partout. Un seul interrupteur, « Afficher ce que
je sais », remplace le filtre « Tout » / « À apprendre » et le bouton « Afficher ». Fonctionnement à jour : `docs/PRD.md`, 6.9.

## But

Marquer ce qu'on sait, élément par élément, et ne voir que le reste. Aujourd'hui, seul un service entier se marque
« à retravailler », et la FAQ ne montre pas les cartes déjà sues.

## Fonctionnement

- Un bouton « Je sais » sur chaque élément de la FAQ : notion, comparatif ou question, architecture, chiffre.
  Ce qui n'est pas coché est « à apprendre ».
- Un filtre « Tout » / « À apprendre » dans la FAQ d'un service et dans la lecture du parcours. Il reste actif d'un service
  à l'autre. Les éléments sus sont masqués, avec leur nombre et un bouton « Afficher ».
- En tête d'un service : combien d'éléments sont sus. Dans la liste des FAQ : combien il en reste par service.
- Une seule réponse pour la FAQ et les cartes. « Je sais » vaut « Je savais » : la carte revient plus tard. Ratée, l'élément
  redevient « à apprendre ». Décocher vaut « À revoir ».
- Une notion n'a pas de carte : sa coche reste jusqu'à ce que l'élève l'enlève.
- AWS, Google Cloud et Claude, en français et en anglais, sur tous les appareils du compte.

## Ce qui ne change pas

- La préparation et la validation d'une étape dépendent des questions réussies. Les cartes cochées comptent dans « Mémoriser ».
- La marque « à retravailler » d'un service.
- La structure de Supabase : la table `learning` suffit, une ligne par élément.

## Solutions envisagées

1. **Par élément, dans `learning` (choisie)** : précis, partagé entre appareils, et commun avec les cartes.
2. Par service : déjà proche de « à retravailler », trop large (42 notions pour IAM).
3. Sur l'appareil seulement : plus simple, mais les coches se perdent en changeant d'appareil.

## Hors périmètre

Découper les étapes en petites leçons. À revoir si le filtre ne suffit pas.

## Laissé à la réalisation

- L'identifiant d'une notion suit son texte, comme celui des cartes, et ne change pas avec la langue.
- La place exacte du bouton, à vérifier à 390 px, à 320 px en sombre et en anglais, et à 1280 px.
