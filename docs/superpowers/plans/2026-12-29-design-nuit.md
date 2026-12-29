# Design « nuit » : plan

**Fiche :** `docs/superpowers/specs/2026-12-29-design-nuit-design.md`. Exécuté dans la conversation, sans agent.

**Points à surveiller :** domaines tous à 0 ou tous à 100 (aucun conseil) ; noms longs à 320 px en anglais ; six domaines pour PCA, cinq pour SAP ;
thème clair ; animations coupées.

- [x] **1. Contrôles** : suite `domaines` et ajouts à `rond` dans `web/e2e/parcours.mjs` ; contraste de `--d1` à `--d6` et de `--bg-end` dans `web/design.mjs`.
- [x] **2. Couleurs** : `tokens.css` (`--d1`…`--d6`, `--bg-end`, thème sombre), `index.html`, dégradé dans `base.css`.
- [x] **3. Cercles** : `Maru({ brush })` net par défaut, `Dial({ value, icon })`, `rank(mastery)` de 1 à 5 dans `Ring.tsx`.
- [x] **4. Domaines** : `Domain.tsx` (`DomainBlock`, `advised(domains)`), icônes dans `certs.ts` ; accueil, Par domaine, résultats.
- [x] **5. Règles** : `docs/DESIGN.md`, `/design.html`. Captures à 390, 320 (sombre, anglais) et 1280 px.
