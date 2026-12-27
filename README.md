# Manabi

**En ligne : <https://eclaircie-kappa.vercel.app>**

Application web mobile first pour préparer **AWS Certified Solutions Architect Professional (SAP-C03)** ou
**Google Cloud Professional Cloud Architect (PCA)**, au choix de l'élève.
« Manabi » veut dire « apprentissage » en japonais. Le cercle de l'accueil se ferme à mesure que tu maîtrises le programme.
L'application s'appelait Éclaircie : l'adresse du site, le paquet Rust et les clés gardées dans le navigateur ont encore ce nom.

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

## Corriger ou ajouter une question

Modifier `questions/dN.json`, classer toute nouvelle question dans `questions/topics.json` (FAQ dans `questions/faq.json`) et `questions/coverage.json` (compétences du guide officiel), lancer `cargo test` (format, répartition, longueur des réponses),
puis pousser sur `main` et déployer avec `vercel deploy --prod`. Une question réservée à l'examen complet va dans `questions/exam.json`, avec ses sujets dans le champ `topics`. Les signalements se lisent dans la console d'administration.

Le contenu s'écrit en français. Sa version anglaise est dans `questions/en.json`, qui associe chaque texte français,
mot pour mot, à sa traduction : après avoir ajouté ou changé un texte, y mettre à jour la ligne correspondante.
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
`questions/faq.json`, dans les champs `more` (l'explication) et `doc` (la page AWS) de l'objet. Pour lire les demandes puis les retirer une fois la mise à jour en ligne :

```bash
supabase db query --remote=<ref> --read-only "select id, topic, label from public.doc_requests order by topic, id"
supabase db query --remote=<ref> "delete from public.doc_requests where id in (…)"
```

Pour réserver les inscriptions à la table `allowed_emails`, activer `auth.hook.before_user_created` dans
`supabase/config.toml`, puis `supabase config push`.
