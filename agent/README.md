# Agents de relecture

Deux agents Claude relisent les textes par lots, sans jamais les modifier : `relecteur` pour les questions, `relecteur-faq` pour
la FAQ, traduction anglaise comprise (`.claude/agents/`).

1. **Tri** : textes modifiés ou jamais relus, puis relectures de plus de 90 jours.
2. **Réponse à l'aveugle**, pour les questions : le corrigé reste caché jusqu'à ce que les réponses soient figées.
3. **Verdict prouvé** : même un « OK » cite la documentation AWS et couvre chaque chiffre.
4. **Contrôle** : `lot.mjs` cherche chaque citation dans la page. Introuvable, ou chiffre sans preuve : « à vérifier ».
5. **Rapport** : pour chaque problème, la liste des autres textes qui portent peut-être la même erreur. Une personne décide.

`etat.json` garde les dates de relecture, `preuves.json` les citations qui justifient chaque texte validé.

Dans Claude Code : « Relis 40 questions avec relecteur » ou « Relis 40 fiches avec relecteur-faq ». Ou à la main :

```sh
node agent/lot.mjs creer /tmp/lots --nombre 40          # puis un agent par lot ; --faq pour la FAQ
node agent/lot.mjs creer /tmp/lots --faq --service lambda --nombre 200 --par 25
node agent/lot.mjs cherche "gp3 maximum IOPS"      # trouve la bonne page avec AWS Knowledge
node agent/lot.mjs creer /tmp/lots --essai              # 29 questions, dont 16 piégées (essai.json)
node agent/lot.mjs creer /tmp/lots --faq --essai        # 40 fiches, dont 14 piégées
node agent/lot.mjs bilan /tmp/lots                      # rapport ; ajouter --essai pour un essai
node --test agent/                                      # tests
```

Limites : le script vérifie qu'une citation existe, pas qu'elle prouve l'affirmation. Les textes sont écrits avec Claude : les
relecteurs peuvent partager ses angles morts et ne remplacent pas une personne certifiée.
