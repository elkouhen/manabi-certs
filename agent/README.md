# Agent de relecture

L'agent Claude `relecteur` (`.claude/agents/relecteur.md`) relit les questions par lots. Il ne modifie jamais une question.

1. **Tri** : questions modifiées ou jamais relues, puis relectures de plus de 90 jours.
2. **Réponse à l'aveugle** : le corrigé reste caché jusqu'à ce que ses réponses soient écrites, puis elles sont figées.
3. **Verdict** : il compare au corrigé et vérifie dans la documentation AWS, citation à l'appui.
4. **Contrôle** : `lot.mjs` cherche chaque citation dans la page. Introuvable, le constat passe « à vérifier ».
5. **Rapport** : une personne décide des corrections.

Dans Claude Code : « Relis 40 questions avec l'agent relecteur ». Ou à la main :

```sh
node agent/lot.mjs creer /tmp/lots --nombre 40    # puis un agent relecteur par lot
node agent/lot.mjs creer /tmp/lots --essai        # 20 questions, dont 6 piégées (essai.json)
node agent/lot.mjs bilan /tmp/lots                # rapport, et dates de relecture dans etat.json
node --test agent/                                # tests
```

Limite : les questions sont écrites avec Claude. Le relecteur peut partager ses angles morts et ne remplace pas une
personne certifiée.
