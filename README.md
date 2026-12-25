# Éclaircie

**En ligne : <https://eclaircie-kappa.vercel.app>**

Application web mobile first pour préparer **AWS Certified Solutions Architect Professional (SAP-C03)**.
Ta préparation est une météo : le ciel de l'accueil se dégage à mesure que tu maîtrises le programme.

- Session du jour de 10 questions, corrigée option par option
- Parcours d'apprentissage en 31 étapes, des bases vers l'avancé, au rythme de la date d'examen
- Révision espacée, calée sur la date de l'examen
- Examen blanc : 75 questions, 180 minutes, répartition officielle
- Entraînement par service (IAM, EC2, S3, Bedrock…) ou par domaine, avec la liste des questions
- FAQ : architectures de référence, chiffres et objets à connaître, réponses courtes par service, avec recherche dans toutes les réponses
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
puis pousser sur `main` et déployer avec `vercel deploy --prod`. Les signalements sont dans la table `reports`.

## Base de données

```bash
supabase db push --remote=<ref>
supabase config push --remote=<ref>
```

## Autoriser une adresse à s'inscrire

Les inscriptions sont limitées à la table `allowed_emails` (adresse en minuscules) :

```bash
supabase db query --remote=<ref> --yes "insert into public.allowed_emails values ('adresse@exemple.fr')"
```
