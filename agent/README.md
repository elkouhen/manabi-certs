# Agents de relecture

Deux agents Claude relisent les textes par lots, sans jamais les modifier : `relecteur` pour les questions, `relecteur-faq` pour
la FAQ, traduction anglaise comprise (`.claude/agents/`).

## La démarche

Elle a servi à relire les 31 services de SAP-C03 : 2 003 fiches, 246 problèmes prouvés, 9 textes à vérifier. Elle vaut pour
toute certification.

1. **Partir du guide officiel.** Chaque compétence a au moins une question (`questions/sap/coverage.json`), chaque service du
   programme est cité dans le contenu, et `cargo test` le vérifie. Le programme passe avant la quantité.
2. **Éprouver les agents avant de s'y fier.** Un lot d'essai mélange des textes justes et des textes piégés. Un piège manqué
   se corrige dans les consignes de l'agent, puis on relance l'essai. Dernier résultat noté :
   27 pièges trouvés sur 30, aucune fausse alerte.
3. **Relire service par service**, un agent par lot de 25 fiches environ. L'ordre : textes modifiés ou jamais relus, puis
   relectures de plus de 90 jours.
4. **Répondre à l'aveugle**, pour les questions : le corrigé reste caché jusqu'à ce que les réponses soient figées.
5. **Prouver chaque verdict**, même un « OK » : une phrase copiée de la documentation officielle, et chaque chiffre couvert.
   La mémoire du modèle ne prouve rien. AWS Knowledge trouve la page, seule la page prouve.
6. **Contrôler par script.** `lot.mjs` cherche chaque citation dans la page. Introuvable, ou chiffre sans preuve : « à vérifier ».
7. **Corriger hors de l'agent.** L'agent ne modifie rien. Celui qui corrige relit la preuve, fait le plus petit changement, en
   français et en anglais, puis cherche la même erreur dans les autres fiches et questions (« À contrôler aussi »).
8. **Boucler.** Vérifier que chaque constat a sa correction, ou une raison écrite de ne pas corriger. Relire ses propres
   corrections : elles aussi introduisent des erreurs. Garder le rapport dans `rapports/`.
9. **Publier avec l'accord du propriétaire** : skill `publier`.

Ce que ces relectures ont appris :

- Les raccourcis trompeurs (100) dépassent les textes périmés (79) et les erreurs franches (62). Relire chaque verbe et chaque
  « seulement », « toujours » ou « jamais », pas seulement les chiffres.
- Une première relecture sans erreur ne suffit pas : des erreurs sont ressorties de textes déjà relus, une fois la preuve exigée.
- Deux pages officielles peuvent se contredire : l'écrire en remarque, ne pas trancher.
- Les noms, les limites et les fins de service changent vite : dater chaque relecture.

Après tout changement de contenu, `node agent/lot.mjs certitude` recalcule la date et la note sur 10 de chaque texte dans
`questions/verifications.json` (règle : PRD, section 7.3). `bilan` le fait aussi. Un texte ajouté sans relecture s'inscrit dans
`etat.json` avec le résultat `ecrit`, seulement si sa page officielle a été lue ; il reste en tête des prochains lots.

`etat.json` garde les dates de relecture, `preuves.json` les citations qui justifient chaque texte validé.

## Commandes

Dans Claude Code : « Relis 40 questions avec relecteur » ou « Relis 40 fiches avec relecteur-faq ». Ou à la main :

```sh
node agent/lot.mjs creer /tmp/lots --nombre 40          # puis un agent par lot ; --faq pour la FAQ
node agent/lot.mjs creer /tmp/lots --faq --service lambda --nombre 200 --par 25
node agent/lot.mjs creer /tmp/lots --seuls d1-88,d5-56  # des textes précis, comme une question toute neuve
node agent/lot.mjs cherche "gp3 maximum IOPS"      # trouve la bonne page avec AWS Knowledge
node agent/lot.mjs creer /tmp/lots --essai              # 29 questions, dont 16 piégées (essai-sap.json)
node agent/lot.mjs creer /tmp/lots --faq --essai        # 40 fiches, dont 14 piégées
node agent/lot.mjs bilan /tmp/lots                      # rapport ; ajouter --essai pour un essai
node --test agent/                                      # tests
```

Limites : le script vérifie qu'une citation existe, pas qu'elle prouve l'affirmation. Les textes sont écrits avec Claude : les
relecteurs peuvent partager ses angles morts et ne remplacent pas une personne certifiée.

## Relire les textes notés sous 8

Le chemin le moins cher pour la FAQ. Le script choisit les citations officielles, l'agent juge, le script applique.

```sh
node agent/faibles.mjs /tmp/lots cloudformation audit   # un lot par service : /tmp/lots/lot-cloudformation, lot-audit
# un agent relecteur-faq par lot, en demandant dans `fix` et dans le résumé la ligne décrite plus bas
node agent/lot.mjs controle /tmp/lots/lot-audit         # un par lot
node agent/lot.mjs bilan /tmp/lots                      # toujours après controle : garde les dates et les preuves
node agent/corriger.mjs /tmp/lots                       # corrige les deux langues, prépare /tmp/lots/suite/lot-1
# un relecteur neuf pour la suite, puis controle, bilan et, au besoin, corriger sur /tmp/lots/suite
```

- **Ligne de correction**, une par changement :
  `CHAMP | texte français exact | nouveau texte français | texte anglais exact | nouveau texte anglais`.
- `corriger.mjs` refuse tout le dossier si une seule correction ne passe pas : preuve non retrouvée, ancien texte introuvable ou
  répété, chiffres différents entre les langues. Régler `verdicts.json`, relancer `controle`, puis `corriger`.
- Un chiffre inventé pour un exemple se note dans `preuves` : `{ "claim": "500 : exemple inventé", "calcul": "500 : exemple inventé" }`.
- Une phrase corrigée peut être citée dans `essai-sap.json` : le test « Piège périmé » le signale.
- Finir par le skill `publier`, avec les rapports copiés dans `rapports/`.

Mesuré sur migration, agents et CI/CD, 64 textes : 33 000 tokens équivalents par texte, dont la moitié pour une conversation trop
longue. Les relecteurs seuls : 16 600. Partir d'une conversation neuve.

Mesuré sur 17 services AWS, 324 textes : 13 900 par texte, 40 corrections comprises, avec 15 relecteurs en parallèle dans une
conversation neuve. Relire aussi les corrections pour l'enchaînement des phrases : 4 sur 40 étaient à retoucher.

## Relire les questions notées sous 8

```sh
node agent/faibles.mjs /tmp/lots --questions            # lots de 20, 14 passages officiels par question ; --cert pca
node agent/lot.mjs corrige LOT > LOT/corrige.txt        # fait par l'agent relecteur, après ses réponses ; trop long pour le terminal
node agent/corriger.mjs /tmp/lots                       # après controle (un par lot) et bilan, comme pour la FAQ
```

- Les passages restent avec le corrigé : le relecteur les voit après ses réponses à l'aveugle.
- **Ligne de correction :** comme pour la FAQ, avec les champs `a`, `b`…, `takeaway`, `twist`. L'énoncé et les options n'existent
  qu'en anglais : `stem | ancien | nouveau`, `texte_a | ancien | nouveau`.
- Après un énoncé corrigé, chaque indice (`clues`) doit encore s'y trouver mot pour mot. `cargo test` le vérifie, `corriger.mjs` non.

Mesuré sur les 510 questions AWS : 18 700 tokens équivalents par question, création de l'outil comprise. 50 corrigées, aucune clé
fausse : ce sont surtout des explications trop absolues. Trois des 50 avaient encore une explication à préciser à la seconde
relecture.

## Écrire un service depuis ses preuves

```sh
node agent/lot.mjs dossier /tmp/lambda plan.json        # plan : { "adresse": ["mot", ...] } ; --lignes 7 par page
node agent/lot.mjs passages /tmp/lambda visibility six  # une autre phrase, sans relire la page
node agent/lot.mjs integrer /tmp/lambda lambda          # contrôle brouillon.json, puis remplace la FAQ du service
node agent/lot.mjs creer /tmp/lots --faq --service lambda --nombre 80 --par 40 --preuves
```

`brouillon.json` a la forme d'un service de `faq.json`. Chaque élément porte en plus `en` (ses traductions par champ), `p` (les
numéros des passages) et parfois `calcul` (un chiffre que la page écrit autrement : « six = 6 »). Garder les noms existants : la
progression des élèves y est attachée.

Mesuré sur Lambda, 75 textes : la relecture avec passages joints coûte environ 2 fois moins cher, seconde passe comprise (4 600
contre 9 400 tokens d'entrée équivalents par texte). Sur 15 textes relus des deux façons, l'ancienne a trouvé une nuance
de plus. Garder un échantillon relu à l'ancienne, et relire les corrections : 2 sur 9 étaient encore incomplètes.

Mesuré sur EC2, 82 textes : 48 textes déjà notés 8 ou 9 repris tels quels, 34 repris avec preuves et relus. Total d'environ 12 000
tokens équivalents par texte de la fiche, contre 20 600 pour Lambda. Ne relire que ce qui change est le plus gros gain.

## Travailler à moindre coût

1. **Une conversation neuve par service ou par lot de 40 questions.** Chaque échange relit tout l'historique : sur Lambda, dans une
   longue conversation, cela a coûté plus cher que toute la relecture.
2. **Cinq ou six échanges :** préparer le dossier ou le lot, écrire ou lancer les agents, contrôler, corriger en une fois, publier.
   Grouper les commandes ; ne pas lire une page entière.
3. **Recréer seulement les services faibles.** Ailleurs, relire avec preuves les textes notés sous 8. Priorité aux questions AWS.
4. **Mesurer à la fin :** `node agent/cout.mjs 40`, avec le nombre de textes traités. Repère : 20 600 par texte pour Lambda, écriture,
   création des outils et historique compris. Au-dessus, s'arrêter et comprendre pourquoi avant de continuer.

## Passer à Google Cloud

Sans changement : la démarche, les lots, les réponses figées, les preuves, le contrôle des citations et des chiffres, les
rapports. Les outils et les agents lisent maintenant les deux certifications : ajouter `--cert pca` à `creer`, et `--google` à
`cherche`. Les textes piégés de PCA sont dans `essai-pca.json`.

La certification visée est Professional Cloud Architect (PCA), dans la même application que SAP-C03. Lu le 26 décembre 2026 sur la
[page de l'examen](https://cloud.google.com/learn/certification/cloud-architect) et dans son
[guide](https://services.google.com/fh/files/misc/professional_cloud_architect_exam_guide_english.pdf), à relire avant de commencer :

| | SAP-C03, dans l'application | Professional Cloud Architect |
|---|---|---|
| Examen | 75 questions, 180 minutes | 50 à 60 questions, 2 heures |
| Domaines | 5 : 25, 25, 15, 15 et 20 % | 6 : environ 25, 17,5, 17,5, 15, 12,5 et 12,5 % |
| Études de cas | aucune | 2 par examen sur 4 publiées, 20 à 30 % des questions |

À décider pour l'application : comment montrer une étude de cas à côté de sa question.

Le piège principal sera de transposer AWS. Un VPC de Google Cloud, par exemple, est mondial et non régional : écrire chaque
fiche depuis la documentation de Google, jamais par analogie.

## Certification Claude

Les fiches de `questions/cca/` suivent « Écrire un service depuis ses preuves », avec ces différences :

- **Sources :** `platform.claude.com`, `code.claude.com`, `www.anthropic.com` et `modelcontextprotocol.io`.
- **Guide de l'examen :** c'est un PDF. En extraire le texte, puis `node agent/lot.mjs dossier DOSSIER plan.json --guide guide.txt` : ses
  phrases deviennent les passages `g.1`, `g.2`… `controle` ne sait pas relire ce PDF : une preuve du guide se vérifie à la main.
- **Guide ou documentation :** les outils changent plus vite que l'examen. Si les deux diffèrent, la fiche dit ce que l'examen attend et ce
  qui est vrai aujourd'hui.
- **Relecture :** les 30 questions sont relues (`rapports/2026-12-31-questions-cca.md`), pas les fiches, notées 7. Il manque un
  fichier de textes piégés, `essai-cca.json`, pour éprouver les agents.
- **Format :** l'application charge ces fiches : `cargo test` et `node --test agent/` les contrôlent.
- Ne jamais recopier une question d'exemple du guide.
- **Questions :** mêmes fichiers que Google Cloud, avec les scénarios dans `cases.json`. Chaque question a son scénario (`case`) et ses
  preuves dans `preuves.json`. `node --test agent/` contrôle les compétences, les scénarios et les chiffres.
- **Lire le guide sur un Mac :** PDFKit suffit, sans rien installer, avec `osascript -l JavaScript`.
- **Pour ouvrir l'examen blanc :** `exam_mix` et `short_mix` de `src/cert.rs`, `noExam` de `web/src/certs.ts`, et la base.
