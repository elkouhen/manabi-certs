# Éclaircie : préparer AWS Solutions Architect Professional (SAP-C03)

## Intention
Une app web mobile first, agréable au quotidien, pour réussir la certification.
Hypothèse signalée à l'utilisateur : « AWS Pro » = Solutions Architect Professional.

## Faits vérifiés (docs.aws.amazon.com, 23/12/2026)
SAP-C03 en vigueur depuis le 17/11/2026 (SAP-C02 retiré le 16/11). 75 questions
(65 notées), 180 min, 750 sur une échelle de 100 à 1000. Choix unique : 4 options.
Choix multiple : 5 options ou plus. Une question sans réponse compte comme fausse.
Domaines : 1 Architecture 25 %, 2 Sécurité 25 %, 3 Coûts 15 %, 4 Résilience et
migration 15 %, 5 Opérations 20 %.

## Objectifs
- Session du jour : 10 questions, correction immédiate, option par option.
- Révision espacée : une erreur revient le lendemain, une réussite s'espace
  (1, 2, 4, 8, 16, 30 jours), sans jamais dépasser la veille de l'examen.
- Entraînement par domaine ; les domaines faibles sortent plus souvent.
- Examen blanc : 75 questions, 180 min, pas de correction avant la fin, reprise
  possible, bilan par domaine.
- Environ 150 questions originales, énoncés en anglais, explications en français,
  lien vers la doc AWS, bouton pour signaler une erreur.
- Comptes email + mot de passe, progression synchronisée, installable, mode sombre.

## Hors périmètre
Mode hors ligne, notifications, génération de questions par IA, dumps d'examen.

## Approches envisagées
1. **Retenue : API Rust (axum) sur Vercel, qui appelle Supabase avec le jeton de
   l'utilisateur.** La RLS protège les données ; aucun mot de passe de base côté serveur.
2. Rust connecté directement à Postgres : plus rapide, mais il faut gérer le pool en
   serverless et refaire le contrôle d'accès à la main.
3. Sans backend, tout dans le navigateur : plus simple, mais les corrections de
   l'examen blanc seraient lisibles avant la fin, et Rust est demandé.

## Choix techniques
- Questions en JSON versionné, embarquées dans le binaire Rust : corriger = commit.
- React, TypeScript, Vite, CSS écrit à la main. Vercel `cdg1`, Supabase `eu-west-3`.
- Le score d'examen est une estimation linéaire (100 + 900 x taux) : AWS ne publie pas
  son barème. La « préparation » mesure la maîtrise du contenu, pas une probabilité.

## Identité
La préparation est une météo : le ciel de l'accueil se dégage avec la maîtrise.
Clair : ciel de jour. Sombre : ciel de nuit. Ciel animé en WebGL, tuiles translucides,
icônes de prévision par domaine, police Onest. Le ciel est le seul élément spectaculaire, le reste est calme.
