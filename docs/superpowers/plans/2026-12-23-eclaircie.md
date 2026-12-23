# Éclaircie Implementation Plan

> Exécution native, dans la session (superpowers:executing-plans).

**Goal:** livrer l'app décrite dans `../specs/2026-12-23-eclaircie-design.md`, en ligne.
**Architecture:** `web/` (Vite) statique + fonction Rust unique `api/axum.rs`, logique
dans `src/`, données utilisateur dans Supabase via PostgREST et RLS.

## Global Constraints
- SAP-C03 ; poids 25/25/15/15/20 ; examen 75 q = 19/19/11/11/15 ; 180 min ; seuil 750.
- Aucun secret dans git. Le backend n'utilise que la clé publiable et le jeton utilisateur.

## Review Focus
- Double appui sur « Valider » : une seule réponse comptée (id client, conflit ignoré).
- Jour local et non UTC pour la série (en-tête `x-today`, borné à ±1 jour).
- Examen repris après expiration : réponses tardives refusées, soumission possible.
- Corrections jamais envoyées pendant l'examen.
- Un utilisateur ne lit jamais les données d'un autre (RLS testée avec deux comptes).

## Tasks
- [ ] 1. Schéma SQL + RLS (`supabase/migrations`).
- [ ] 2. Logique Rust testée : `bank`, `srs`, `select`, `score`.
- [ ] 3. API axum : `/api/dashboard`, `session`, `answers`, `profile`, `reports`, `exams`.
- [ ] 4. 150 questions (`questions/d1..d5.json`), validées par tests, liens vérifiés.
- [ ] 5. Interface : connexion, accueil, session, domaines, examen, profil.
- [ ] 6. GitHub + CI, Vercel, essai complet en production sur format mobile.
