# Éclaircie

**En ligne : <https://eclaircie-kappa.vercel.app>**

Application web mobile first pour préparer **AWS Certified Solutions Architect Professional (SAP-C03)**.
Ta préparation est une météo : le ciel de l'accueil se dégage à mesure que tu maîtrises le programme.

- Un programme du jour : réviser ce qui est dû, puis avancer dans le parcours
- Parcours en 31 étapes, des bases vers l'avancé : lire l'essentiel, mémoriser avec des cartes, s'entraîner
- Séries de 10 questions, corrigées option par option
- Révision espacée, calée sur la date de l'examen
- Examen blanc : 75 questions, 180 minutes, répartition officielle
- Entraînement par service (IAM, EC2, S3, Bedrock…) ou par domaine, avec la liste des questions
- FAQ : chaque service en quatre temps (comprendre, choisir, assembler, retenir), avec recherche dans tout le contenu
- Correction en trois temps : les mots qui décident, l'idée à retenir, la variante « Et si… »
- 243 questions originales, sans lien avec AWS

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
puis pousser sur `main` et déployer avec `vercel deploy --prod`. Les signalements se lisent dans la console d'administration.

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

Dans la FAQ, l'administrateur touche le drapeau d'un élément pour demander plus de détails. Pour lire les demandes
avant d'enrichir `questions/faq.json`, puis les retirer une fois la mise à jour en ligne :

```bash
supabase db query --remote=<ref> --read-only "select id, topic, label from public.doc_requests order by topic, id"
supabase db query --remote=<ref> "delete from public.doc_requests where id in (…)"
```

Pour réserver les inscriptions à la table `allowed_emails`, activer `auth.hook.before_user_created` dans
`supabase/config.toml`, puis `supabase config push`.
