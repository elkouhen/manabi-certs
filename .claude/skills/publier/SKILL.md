---
name: publier
description: Publie Éclaircie, du contrôle local à la vérification du site en production.
disable-model-invocation: true
---

# Publier Éclaircie

Lancer `/publier` vaut accord pour committer, pousser sur `main` et déployer en production. Rien d'autre : ni changement
dans Supabase, ni `push --force`, ni réécriture de l'historique.

1. **Regarder** : `git fetch`, puis `git status -sb` et `git diff --stat`. Si `main` est en retard sur `origin/main`, ou si un
   changement ne vient pas du travail en cours, arrête-toi et demande.
2. **Contrôler** : `bash .claude/skills/publier/controler.sh`. Un échec arrête la publication : corrige, puis relance.
   Si l'interface a changé, essaie-la aussi dans le navigateur : ce script ne le fait pas.
3. **Committer** : ajoute les fichiers par leur nom, puis `bash .claude/skills/publier/secrets.sh`, qui cherche des secrets dans ce
   qui est ajouté. Message en français, comme `git log` : `feat:` ou `fix:`, puis ce qui change pour l'utilisateur.
4. **Pousser et déployer** : `git push origin main`, puis en même temps `vercel deploy --prod --yes` et `gh run watch` sur la CI.
5. **Vérifier** : `bash .claude/skills/publier/en-ligne.sh`. Lui seul dit si la version est en ligne : `vercel deploy` peut
   afficher une erreur après une mise en ligne réussie. S'il échoue, relance le déploiement une fois, pas plus.
6. **Rendre compte** en français, en quelques lignes : ce qui est en ligne, ce qui a été vérifié, ce qui ne l'a pas été.
