# PRD : Manabi

État au 25 décembre 2026. En ligne : <https://manabi-certs.vercel.app>

Les points marqués **(à valider)** sont des propositions : ils n'ont pas encore été décidés.

## 1. Résumé

Manabi est une application web, pensée d'abord pour le téléphone, qui prépare à la
certification **AWS Certified Solutions Architect Professional (SAP-C03)** ou **Google Cloud Professional Cloud Architect
(PCA)**. Elle dit quoi
étudier, fait pratiquer avec des questions au format de l'examen, et ramène les erreurs
au bon moment. La préparation s'affiche comme un cercle au pinceau, qui se ferme quand on progresse.

## 2. Problème

- Le programme est vaste : cinq domaines et une centaine de services, dont l'IA générative.
- On ne sait pas par où commencer ni ce qu'on maîtrise vraiment.
- Relire des fiches donne une impression de savoir, sans préparer à choisir entre plusieurs réponses plausibles.
- Beaucoup de supports citent des chiffres ou des schémas dépassés.

## 3. Utilisateurs

**Principal** : une personne francophone ou anglophone qui prépare SAP-C03, par sessions courtes, souvent
sur téléphone. L'examen étant en anglais, elle s'entraîne sur des énoncés en anglais et lit
les explications dans sa langue.

**Accès** : ouvert à toute personne ayant un compte Google, sans validation.

**Administrateur** : une seule personne, le propriétaire de l'application.

## 4. Objectifs et mesures

| Objectif | Mesure proposée (à valider) |
|---|---|
| Réussir l'examen | 750 ou plus à deux examens blancs complets de suite |
| Travailler régulièrement | 5 jours étudiés par semaine |
| Couvrir le programme | 32 étapes du parcours validées avant l'examen |
| Retenir | Préparation de 80 % ou plus la veille de l'examen |
| Un contenu juste | Tout signalement traité en 7 jours |

La note d'examen blanc est une **estimation** : AWS ne publie pas son barème. La préparation
mesure la maîtrise du contenu de l'application, pas une probabilité de réussite.

## 5. Principes

1. **Une prochaine action claire**, plutôt qu'un menu.
2. **Se tester avant de relire.**
3. **Expliquer chaque option**, bonne ou mauvaise.
4. **Ne rien bloquer** : le parcours conseille, l'utilisateur choisit.
5. **Des faits sourcés** dans la documentation AWS.
6. **Le cercle est le seul effet spectaculaire**, le reste est calme et lisible.

## 6. Fonctions en place

### 6.1 Compte
- Connexion Google, ouverte à tous.
- Date d'examen facultative, modifiable ou supprimable dans le profil.
- Chacun voit quelles données sont gardées, et peut supprimer son compte.

### 6.2 Accueil
- Le cercle du jour, fermé par dix questions, et les sept derniers jours. Série de jours, jours restants.
- La part du programme maîtrisée, avec les domaines.
- À la fin d'une série : où en est la journée, la suite avec sa durée, et une sortie.
- **Un seul bouton, « Commencer »** : les cartes à revoir, puis les questions à revoir, puis la suite du parcours.
- Services que l'élève a marqués « à retravailler », s'il y en a.
- Avancement du parcours, révisions des 7 prochains jours, maîtrise par domaine.
- Premier lancement : test de niveau de 10 questions, deux par domaine.
- Page « Ce que l'examen attend », depuis l'accueil et l'examen : domaines et poids, format, note, guide officiel.

### 6.2 bis Changer de certification
- Un sélecteur en haut de l'accueil, de Questions, de la FAQ et de l'examen : AWS SAP-C03 ou Google Cloud PCA.
- Toute l'application suit ce choix, gardé avec le compte : il revient sur un autre appareil.
- Chaque certification a sa préparation, ses révisions, ses services marqués, sa date d'examen, ses examens blancs et sa
  session en cours. Seule la série de jours est commune.
- L'accueil ne montre que la certification choisie, rien de l'autre.
- Ouvert à tous. Au premier lancement, la carte de bienvenue demande quelle certification l'élève prépare.
- Une adresse vers un service, une question ou un examen ramène à sa certification.

### 6.3 Parcours d'apprentissage
- 32 étapes, une par sujet, en 7 chapitres, puis l'examen blanc.
- Ordre fixe : fondations, réseau avancé, données, applications, sécurité et exploitation,
  coûts, résilience et migration, intelligence artificielle.
- **Trois temps par étape** : lire l'essentiel, mémoriser 10 cartes, s'entraîner. Aucun n'est obligatoire.
- Comme dans la FAQ, la lecture masque ce qui est su. Les cartes cochées « Je sais déjà » comptent dans « mémoriser ».
- Un cercle se ferme à chaque étape validée, et chaque étape a le sien.
- Elle est validée quand **3 questions sur 4** du sujet sont réussies. Si des erreurs la font
  redescendre, elle passe « à revoir ».
- Rythme par semaine, calculé avec la date d'examen. Sans date, il n'est pas affiché.

### 6.4 Questions et révision espacée
- Session mélangée de 10 questions, ou entraînement par service ou par domaine. La page d'un service ne contient que ses
  questions, avec un lien vers sa FAQ.
- L'élève marque « à retravailler » les services qu'il connaît le moins, depuis leur page. Ils remontent sur
  l'accueil, dans Questions et dans la FAQ, avec une session de 10 questions sur eux seuls. La marque suit le
  compte et ne change ni la préparation, ni les révisions, ni le parcours.
- Correction immédiate : raison de chaque option, mots décisifs de l'énoncé, idée à retenir,
  variante « Et si… », lien AWS et FAQ du service.
- Une erreur revient le lendemain. Une réussite revient après 4, 8, 16, 30, puis 45 jours, et
  jamais après la veille de l'examen.
- Les révisions occupent au plus la moitié d'une session tant qu'il reste des questions nouvelles.
- Une session interrompue se reprend dans la journée, sur le même appareil.
- Un bouton permet de signaler une erreur.

### 6.5 Cartes à retourner
- Tirées de la FAQ : comparatifs, chiffres et architectures, par séries de 10.
- « À revoir » ramène la carte le lendemain. « Je savais » l'espace, d'un cran par jour au plus.
- « Je savais » et « Je sais déjà » dans la FAQ sont une seule réponse : une carte ratée redevient « à apprendre ».
- Progression liée au compte, donc partagée entre les appareils.
- Les cartes aident à apprendre, mais ne valident pas une étape.

### 6.6 Bilan
- Ce qu'il faut retenir des erreurs, puis un seul bouton pour la suite, et une sortie.

### 6.7 Administration
- Console visible du seul administrateur : comptes, dernière activité, préparation, recherche.
- Suspendre (la progression est gardée), rétablir, supprimer après confirmation.
- Une case « Manque de détails », sous chaque élément de la FAQ, à côté de « Je sais déjà », demande un ajout. La liste des demandes guide les mises à jour.
- Signalements en attente, avec l'énoncé, à marquer comme traités.
- Notes de certitude de chaque FAQ de la certification choisie, les moins sûres d'abord, avec la liste des textes sous 8.
- L'administrateur ne peut être ni suspendu ni supprimé. Un compte suspendu perd l'accès aussitôt.

### 6.8 Examen blanc
- Complet : 75 questions, 180 minutes. Court : 25 questions, 60 minutes.
- Répartition officielle : architecture 25 %, sécurité 25 %, coûts 15 %, résilience et
  migration 15 %, opérations 20 %.
- 225 questions sont **réservées** à l'examen complet : elles n'apparaissent ni dans l'entraînement, ni dans le format
  court, ni dans la liste d'un sujet. Les trois premiers examens complets ne contiennent donc que des questions jamais vues.
- Les examens suivants prennent d'abord les questions jamais vues, puis les moins vues. L'écran annonce combien sont nouvelles.
- Une question réservée ratée entre ensuite dans la révision espacée. Elle ne compte pas dans la préparation.
- Aucune correction avant la fin. Reprise possible, questions à marquer.
- Résultat sur 1000, seuil à 750, détail par domaine, puis correction complète.

### 6.9 FAQ
- Même plan que le parcours : 7 chapitres, des bases vers l'avancé.
- Chaque sujet s'ouvre sur deux ou trois phrases, puis se lit en quatre temps : **comprendre** (objets),
  **choisir** (comparatifs), **assembler** (architectures), **retenir** (chiffres, limites, pièges).
- Chaque objet a une section repliée « En savoir plus » : à quoi il sert, le détail qui compte, le piège ou
  l'indice d'examen, et la page AWS qui l'appuie.
- Une ressource installée chez le client (routeur, agent, passerelle, baie) porte la mention « Côté client ».
  Celle qui ne fait que la décrire dans le cloud, comme la customer gateway, ne la porte pas.
- **Une case « Je sais déjà »** sur chaque élément : notion, question, chiffre, architecture. Une notion cochée le reste ; les autres ont une
  carte, qui revient plus tard. Décocher vaut « À revoir ».
- **Ce qui est su est masqué par défaut**, partout : FAQ, recherche, architectures, lecture du parcours, FAQ ouverte pendant une
  correction. Un message dit combien d'éléments manquent. Un seul interrupteur, « Afficher ce que je sais », vaut pour toute
  l'application et reste choisi sur l'appareil. Un élément coché disparaît aussitôt ; pour corriger, allumer
  l'interrupteur et décocher. La liste dit combien il en reste à apprendre par service.
- Une vue réunit toutes les architectures. La recherche couvre tout le contenu.
- Des flèches en haut et les services voisins en bas mènent à la FAQ précédente ou suivante, dans l'ordre du parcours.
- Chaque FAQ renvoie vers la FAQ officielle AWS de chacun de ses services, et vers leur documentation.

### 6.10 Langue
- Français ou anglais, au choix sur la page de connexion et dans le profil. Au premier lancement, l'app suit la
  langue de l'appareil ; le choix est gardé sur l'appareil.
- Interface, FAQ, cartes, corrections et messages d'erreur changent de langue. Les énoncés et les options restent
  en anglais, comme à l'examen. La progression est la même dans les deux langues.

### 6.11 À propos
- Page lisible sans compte, liée depuis la connexion et le profil : méthode, sens du cercle, origine et limites du
  contenu, données gardées, contact, absence de lien avec AWS.

## 7. Contenu

| Contenu | AWS SAP-C03 | Google Cloud PCA |
|---|---|---|
| Questions d'entraînement | 303 (88, 72, 44, 42 et 57 par domaine) | 120 (30, 22, 20, 18, 16 et 14 par domaine) |
| Questions réservées à l'examen complet | 225, soit trois examens (57, 57, 33, 33 et 45) | 180 (45, 33, 30, 27, 24 et 21) |
| Sujets | 32 | 18 |
| Réponses de FAQ | 730 | 363 |
| Ressources à connaître | 1061 | 414 |
| Chiffres à connaître | 273 | 99 |
| Architectures de référence | 98 | 56 |

Règles, vérifiées par les tests pour ce qui est mesurable :
- Questions originales, jamais issues de l'examen réel. Quatre options pour un choix unique,
  cinq ou plus pour un choix multiple.
- Niveau de l'examen réel, calé sur les questions d'exemple publiques d'AWS : énoncé de 50 à 135 mots avec
  plusieurs contraintes, réponses rédigées en phrases. La bonne réponse n'est la plus longue que dans un tiers des cas au plus.
- Chaque compétence du guide officiel a au moins une question, et chaque service listé apparaît.
- Au moins 20 réponses, 20 objets, 5 chiffres et 3 architectures par sujet.
- Réponses courtes, en langage simple, avec les noms AWS en anglais.
- Tout texte français a sa traduction anglaise, avec les mêmes chiffres.

### 7.1 Comment les FAQ sont créées

1. **Partir du programme.** Les services du guide officiel sont regroupés en sujets, des bases vers l'avancé. Pour AWS, un
   test échoue si un service du programme n'apparaît nulle part dans le contenu.
2. **Servir le choix.** L'examen demande de trancher entre deux solutions proches : « Choisir » est l'étape la plus fournie, et
   la description d'une ressource dit ce qui la distingue de sa voisine.
3. **Écrire court.** 170 signes au plus pour une ressource, 220 pour une réponse. Le détail, le piège ou l'indice d'examen va
   dans « En savoir plus ».
4. **Partir de la documentation du fournisseur.** Une fiche Google Cloud ne se déduit jamais d'AWS.
5. **Chercher les oublis.** Le sommaire des guides officiels est comparé au contenu de chaque sujet, puis trié : seuls les
   concepts utiles à l'examen sont ajoutés, et un service fermé aux nouveaux clients est écarté. Fait pour AWS en décembre
   2026. Pour Google Cloud, la recherche est partie d'une liste de concepts, pas encore des sommaires officiels.
6. **Améliorer avec l'usage.** Les demandes de détails de l'administrateur guident les ajouts. Les FAQ alimentent les cartes de révision.

**La preuve d'abord.** Méthode pour un nouveau service ou une refonte, essayée sur Lambda en décembre 2026 :

1. lister les concepts depuis le sommaire officiel ;
2. télécharger une seule fois les pages utiles, en dehors du dépôt, et numéroter leurs phrases (`lot.mjs dossier`) ;
3. écrire tout le service d'un coup, dans les deux langues, chaque texte avec les numéros des phrases qui le prouvent ;
4. contrôler par script : passage manquant ou chiffre absent des passages, l'intégration est refusée (`lot.mjs integrer`) ;
5. faire relire, avec les passages joints (`lot.mjs creer --preuves`) : le relecteur juge, il ne cherche plus.

### 7.2 Comment le contenu est vérifié

Deux agents relisent, sans rien modifier : `relecteur` pour les questions, `relecteur-faq` pour les FAQ. Démarche complète dans
`agent/README.md`.

- Chaque verdict, même « juste », cite mot pour mot la documentation officielle. Un script vérifie que la citation est bien dans
  la page. Sans preuve, la fiche est « à vérifier ».
- La correction se fait à part, dans les deux langues, puis la même erreur est cherchée ailleurs.
- Relecture complète des FAQ AWS, en décembre 2026 : 2 003 fiches, 246 problèmes prouvés.

**Sources.** Seule la page officielle prouve. Deux serveurs MCP publics aident à la trouver : AWS Knowledge et Google Developer
Knowledge. Les agents les interrogent par `agent/lot.mjs cherche` ; seuls les mots cherchés sont envoyés. L'application n'en
appelle aucun. Sans clé, celui de Google a une limite d'usage : une fois atteinte, il refuse les recherches pendant 24 heures.

**Limiter le coût.** L'essentiel du coût est le travail des agents, fiche par fiche, pas les recherches. Règles retenues, à mettre
en place dans les agents et leur script :

1. Ouvrir d'abord la page officielle de la fiche. Ressources et architectures en ont toutes une ; réponses et chiffres, non.
2. Chercher seulement si l'adresse manque ou si la page ne suffit pas.
3. Regrouper les fiches qui s'appuient sur la même page, pour ne la lire qu'une fois.
4. Garder l'adresse trouvée avec la fiche.
5. Ne pas relire ce qui est déjà prouvé et n'a pas changé, sauf relecture de plus de 90 jours.

**Limites connues.** 566 descriptions AWS, réécrites après cette relecture, restent à revérifier. Le contenu est écrit et relu avec
Claude, qui peut avoir les mêmes angles morts des deux côtés ; aucune personne certifiée ne l'a validé. Les chiffres datent de
décembre 2026.

### 7.3 Date de vérification et note de certitude

Chaque question et chaque élément de FAQ montre la date de son dernier contrôle et une note sur 10. La note est calculée par
`node agent/lot.mjs certitude` à partir des traces de relecture, jamais estimée par une IA :

| Note | Ce qui la justifie |
|---|---|
| 10 | Relu par une personne certifiée. Aucun texte aujourd'hui |
| 9 | Texte exact validé, au moins deux citations retrouvées dans la documentation |
| 8 | Texte exact validé, une citation |
| 7 | Écrit depuis des citations officielles contrôlées par script, pas encore relu |
| 6 | Validé avant l'obligation de garder une citation, ou corrigé après un problème prouvé |
| 5 | Validé puis modifié, ou écrit d'après la page officielle sans citation gardée |
| 4 | Écrit puis modifié, sans relecture |
| 3 | Relu, mais sans preuve suffisante |
| 2 | Aucune trace de vérification |
| 1 | Problème prouvé, pas encore corrigé |

- La note baisse d'un point tous les 90 jours sans nouveau contrôle.
- Tout changement d'un texte, même en anglais, fait baisser sa note : un test échoue si le fichier n'est pas recalculé.
- La note mesure la qualité de la preuve. Elle ne garantit pas que le texte est juste.

### 7.4 Certification Claude, en préparation

Décidé le 31 décembre 2026 : ouvrir Claude Certified Architect – Foundations par étapes, d'abord les FAQ, puis 30 questions
d'entraînement. L'examen blanc attend. Le contenu est dans `questions/cca/`, **visible dans l'application**.

- Dans l'application : accueil, parcours, FAQ, questions par sujet et par domaine, révisions et cartes. Pas d'onglet Examen : son adresse
  mène à la page du programme. Ni l'accueil ni le profil ne demandent de date d'examen.
- Chaque question montre son scénario, comme une étude de cas de Google Cloud.
- Supabase n'a pas changé : `profiles.cert` et `exams.cert` n'acceptent que `sap` et `pca`. Le choix de Claude reste donc sur l'appareil.
  Les réponses, les révisions, les cartes et les marques sont enregistrées dans le compte.

- Fait : 11 sujets pour les 30 compétences des 5 domaines du guide (`coverage.json`), soit 220 réponses, 220 notions, 55 chiffres et
  33 architectures, en français et en anglais. Note de certitude : 7 sur 10, car les textes sont écrits depuis leurs preuves mais pas relus.
- Examen, selon le guide v1.2 : 60 questions, 120 minutes, 720 sur 1 000, 4 scénarios tirés parmi 6.
- Quand le guide et la documentation actuelle diffèrent, la fiche dit les deux. Exemple : l'outil Task s'appelle maintenant Agent.
- 30 questions, une par compétence du guide, au moins trois par scénario. Relues le 31 décembre 2026 : réponses à l'aveugle, puis
  citations retrouvées dans les pages et dans le guide. Note de certitude : 9 sur 10.
- Reste à décider : l'examen blanc par scénario, la relecture des fiches, et le changement de Supabase pour garder le choix, la date et les
  examens. Repère : un examen blanc de 4 scénarios et 60 questions en demande 15 par scénario, soit 90 pour les 6.

## 8. Exigences non fonctionnelles

- **Sécurité** : chaque utilisateur ne voit que ses lignes (RLS). Les droits d'administration sont
  vérifiés par la base, pas par l'interface. Aucun secret dans le dépôt.
  Les corrections d'un examen ne sont pas envoyées avant la fin.
- **Données personnelles** : adresse Google, date d'examen, réponses, cartes et signalements. Rien d'autre.
- **Réseau instable** : les réponses attendent sur l'appareil et partent au retour du réseau,
  sans double comptage. Un mode hors ligne complet n'est pas prévu.
- **Design** : règles et composants dans `docs/DESIGN.md`, contrôlés à chaque build.
- **Accessibilité** : clavier (A à E, Entrée), lecteur d'écran, contrastes, animations réduites, écrans dès 320 px.
- **Affichage** : clair ou sombre, au choix dans le profil, ou selon l'appareil. Installable sur l'écran d'accueil.
- **Qualité** : tests, analyse du code et construction à chaque envoi sur `main`.

## 9. Architecture technique

| Partie | Choix |
|---|---|
| Interface | React, TypeScript, Vite, CSS écrit à la main |
| API | Rust (axum), une fonction Vercel à Paris (`cdg1`) |
| Données et connexion | Supabase, Postgres avec RLS (`eu-west-3`) |
| Contenu | Fichiers JSON versionnés, intégrés à l'API |

Tables : `profiles`, `reviews`, `answers`, `exams`, `reports`, `learning` (cartes et lectures),
`doc_requests` (éléments à mieux documenter),
`allowed_emails` (inutilisée tant que les inscriptions sont ouvertes). Hors de l'API : `private.admin` et
`private.suspensions`. L'état du parcours est calculé depuis `reviews` et `learning`.

## 10. Pistes suivantes (à valider)

1. Relecture des questions par une personne certifiée, puis correction de celles qui sont signalées.
2. Signaler une erreur depuis la FAQ.
3. Revue régulière des chiffres et des limites AWS.
4. Agents de relecture : appliquer les règles de coût de la section 7.2.
5. Ouvrir une troisième certification, **Claude Certified Architect – Foundations (CCAR-F)** : voir la section 7.4.
6. Revérifier les 566 descriptions AWS réécrites, en commençant par VPC, IAM, S3, RDS, EC2 et Organizations.

## 11. Hors périmètre

- Application native, mode hors ligne complet, notifications.
- Génération de questions par IA dans l'application.
- Questions réelles d'examen.
- Paiement, classement et fonctions sociales.

## 13. Risques

| Risque | Réponse |
|---|---|
| AWS change un service ou une limite | Lien AWS, signalement, revue régulière |
| Questions mémorisées au lieu d'être comprises | Examen complet réservé, questions nouvelles d'abord, variantes |
| Trop de contenu à lire | Étapes en trois temps et sessions courtes |
| Note estimée prise pour une garantie | Le présenter clairement comme une estimation |
| Dépendance à Vercel et Supabase | Contenu et schéma versionnés dans le dépôt |

## 14. Questions ouvertes

1. L'application reste-t-elle personnelle, ou d'autres candidats seront-ils invités ?
2. Les mesures de réussite de la section 4 conviennent-elles ?
