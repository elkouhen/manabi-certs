# Manabi

Application de préparation aux certifications AWS SAP-C03 et Google Cloud PCA : <https://manabi-certs.vercel.app>.
Le dépôt est public. Organisation et mise en route : `README.md`. Produit : `docs/PRD.md`. Design : `docs/DESIGN.md`.
Relecture du contenu : `agent/README.md`.

## Parler au propriétaire

- En français, en le tutoyant, avec des mots simples et des réponses courtes.
- Dire ce qui a été vérifié, et ce qui ne l'a pas été.

## Ce qui demande son accord

- **Permis au fil du travail** : committer et pousser sur `main`, une fois les contrôles passés.
- **Demander à chaque fois** : déployer en production, changer quoi que ce soit dans Supabase (montrer le changement avant), et
  lancer un travail coûteux, comme une grande relecture.
- **Jamais** : écrire dans le dépôt une clé, un secret ou l'adresse personnelle du propriétaire. Le contact public est celui de la
  page « À propos ». Les secrets restent dans `.env.local`.

## Règles du produit

- Tout suit la certification choisie. AWS et Google Cloud ont les mêmes fichiers dans `questions/sap/` et `questions/pca/` : ce qui
  change pour l'une se vérifie pour l'autre.
- L'interface et la FAQ existent en français et en anglais. Les questions restent en anglais, comme à l'examen, sauf la question
  d'essai de l'écran de connexion.
- Un texte s'appuie sur la documentation officielle, jamais sur la mémoire du modèle. Après un changement de contenu :
  `node agent/lot.mjs certitude`.
- Ne pas mélanger plusieurs services sans dire lequel fait quoi.
- Design sobre : pas de mascotte, pas de fond marron. Couleurs et tailles de texte viennent de `web/src/styles/tokens.css`.

## Contrôler

```sh
bash .claude/skills/publier/controler.sh   # API, interface, outils des agents
bash web/e2e/lancer.sh                     # l'application dans Chrome ; ajouter un nom de suite pour aller vite
bash .claude/skills/publier/secrets.sh     # avant chaque commit, une fois les fichiers ajoutés
```

- Les deux premiers passent avant chaque commit qui touche l'application ou le contenu. Ne pas modifier le projet pendant qu'ils tournent.
- Un écran modifié se regarde aussi : 390 px, 320 px en sombre et en anglais, 1280 px (`web/e2e/planche.sh`).
- `git push` ne déploie pas. Le déploiement suit `.claude/skills/publier/SKILL.md`, avec l'accord du propriétaire.

## Garder les conversations courtes

Chaque échange relit toute la conversation : une conversation trop longue a déjà coûté la moitié d'un lot de relecture.

- **Un sujet par conversation.** Quand un sujet est fini et poussé, le dire et proposer `/clear` avant le suivant. Le proposer aussi
  après un résumé automatique de la conversation.
- **Rien d'utile ne reste seulement dans la conversation.** Avant `/clear`, une décision va dans `docs/PRD.md` ou `docs/DESIGN.md`, une
  méthode dans `agent/README.md`, un outil réutilisable dans le dépôt, jamais dans un dossier temporaire.
- **Peu d'échanges :** grouper les commandes, filtrer leur sortie, lire la partie utile d'un fichier plutôt que le fichier entier.
- **Mesurer après un gros travail :** `node agent/cout.mjs`. Repères de coût dans `agent/README.md`.
