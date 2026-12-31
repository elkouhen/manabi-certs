# Manabi

**En ligne : <https://manabi-certs.vercel.app>**

Application web mobile first pour préparer **AWS Certified Solutions Architect Professional (SAP-C03)** ou
**Google Cloud Professional Cloud Architect (PCA)**, au choix de l'élève.
« Manabi » veut dire « apprentissage » en japonais. Le cercle de l'accueil se ferme en dix questions, chaque jour.
L'application s'appelait Éclaircie : le paquet Rust et les clés gardées dans le navigateur ont encore ce nom.

- Un programme du jour : réviser ce qui est dû, puis avancer dans le parcours
- Parcours en 32 étapes pour AWS et 18 pour Google Cloud, des bases vers l'avancé : lire l'essentiel, mémoriser avec des cartes, s'entraîner
- Séries de 10 questions, corrigées option par option
- Révision espacée, calée sur la date de l'examen
- Examen blanc : trois examens de questions réservées par certification, répartition officielle (AWS : 75 questions, 180 minutes ; PCA : 60 questions, 120 minutes)
- Entraînement par service (IAM, EC2, S3, Bedrock…) ou par domaine, avec la liste des questions
- FAQ : chaque service en quatre temps (comprendre, choisir, assembler, retenir), avec recherche dans tout le contenu
- Correction en trois temps : les mots qui décident, l'idée à retenir, la variante « Et si… »
- En français ou en anglais, au choix (connexion ou profil) ; les énoncés restent en anglais, comme à l'examen
- 828 questions originales : 528 pour AWS (225 réservées à l'examen), 300 pour Google Cloud (180 réservées), sans lien avec AWS ni Google

## Organisation

| Dossier | Rôle |
|---|---|
| `web/` | Interface React + TypeScript (Vite) |
| `src/`, `api/axum.rs` | API Rust (axum), une fonction Vercel |
| `questions/` | Banque de questions, embarquée dans le binaire Rust |
| `supabase/` | Schéma, sécurité par ligne (RLS), réglages d'authentification |

L'API appelle Supabase avec le jeton de l'utilisateur : la RLS décide de ce qui est visible.

## En local

```bash
cp .env.example .env.local        # puis remplir les valeurs
npm ci --prefix web
set -a; . ./.env.local; set +a
cargo run --bin dev               # API sur :3001
npm run dev --prefix web          # interface sur :5173
```

Contrôler avant de pousser :

```bash
bash .claude/skills/publier/controler.sh   # tests, règles du design, construction du site
bash web/e2e/lancer.sh                     # parcours dans Chrome, avec un faux Supabase (Chrome et Python 3 requis)
```

Les règles de travail avec Claude Code sont dans `CLAUDE.md`.

## Corriger ou ajouter une question

Chaque certification a son dossier, avec les mêmes fichiers : `questions/sap/` pour AWS, `questions/pca/` pour Google Cloud.
`questions/cca/` prépare la certification Claude : seulement des FAQ, visibles dans l'application, sans questions ni examen.
Ses premières questions attendent dans `preparation.json`, que l'application ne charge pas.

| Fichier | Contenu |
|---|---|
| `questions.json` | Les questions. Celles dont l'identifiant commence par `e` ou `pe` sont réservées à l'examen complet |
| `topics.json` | Les sujets, dans l'ordre du parcours, et leurs questions |
| `faq.json` | La FAQ de chaque sujet |
| `en.json` | La traduction anglaise de chaque texte français, mot pour mot |

Deux fichiers sont propres à un examen : `sap/coverage.json` (les compétences du guide AWS) et `pca/cases.json` (les études de
cas de Google). À la racine, `verifications.json` garde les notes de certitude.

Après une modification, lancer `cargo test` (format, répartition, longueur des réponses, traductions), pousser sur `main`, puis
déployer avec `vercel deploy --prod`. Un texte ajouté ou changé a toujours sa ligne dans `en.json`. Une traduction commune aux deux
certifications n'est écrite qu'une fois. Les signalements se lisent dans la console d'administration.

`cargo test` signale les textes sans traduction, les traductions qui ne servent plus et les chiffres différents.
Le design system est décrit dans `docs/DESIGN.md` ; `/design.html` le montre en développement.

Les textes de l'interface s'écrivent dans les deux langues au même endroit : `t('français', 'English')`.

La démarche de relecture, avec ses agents et ce qu'il faut changer pour une autre certification, est dans `agent/README.md`.

## Base de données

```bash
supabase db push --remote=<ref>
supabase config push --remote=<ref>
```

## Administrer

L'app est ouverte à toute personne ayant un compte Google. Une seule personne l'administre : la console
(profil, puis Administration) liste les comptes, permet de les suspendre ou de les supprimer, et montre les
signalements. Les droits sont vérifiés par la base. Pour désigner l'administrateur, une fois son compte créé :

```bash
supabase db query --remote=<ref> "insert into private.admin (user_id) select id from auth.users where email = 'adresse@exemple.fr'"
```

Dans la FAQ, l'administrateur touche le drapeau d'un élément pour demander plus de détails. La réponse s'écrit dans
le `faq.json` de la certification, dans les champs `more` (l'explication) et `doc` (la page officielle) de l'objet. Pour lire les demandes puis les retirer une fois la mise à jour en ligne :

```bash
supabase db query --remote=<ref> --read-only "select id, topic, label from public.doc_requests order by topic, id"
supabase db query --remote=<ref> "delete from public.doc_requests where id in (…)"
```

Pour réserver les inscriptions à la table `allowed_emails`, activer `auth.hook.before_user_created` dans
`supabase/config.toml`, puis `supabase config push`.

## Licence

Tous droits réservés : le code et le contenu se lisent, mais ne se réutilisent pas sans accord écrit. Voir [LICENSE](LICENSE).
