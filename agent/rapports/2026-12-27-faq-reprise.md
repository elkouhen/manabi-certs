# Relecture du 2026-12-27

30 textes relus, 1 lots sur 1.

## Problèmes avec preuve retrouvée (3)

### faq/reprise/objects/Backup legal hold

- **Constat** (misleading) : what et more : le texte cache une exclusion. Un legal hold ne s'applique pas aux sauvegardes continues (PITR), et une copie vers une autre Région ou un autre compte ne le garde pas.
- **Correction proposée** : Ajouter dans more, FR : « Limites : il ne protège pas une sauvegarde continue, et une copie n'en hérite pas. » EN : « Limits: it does not protect a continuous backup, and a copy does not inherit it. »
- **Preuve** : « Legal holds do not apply to continuous backups. » https://docs.aws.amazon.com/aws-backup/latest/devguide/legalhold.html
- **Preuve** : « When a backup is copied across Regions or accounts (if the resource supports it), it does not retain or carry its legal hold with it. » https://docs.aws.amazon.com/aws-backup/latest/devguide/legalhold.html
- **À contrôler aussi** (legal hold) : d2-69 ; faq/s3/objects/Object Lock ; faq/s3/objects/Legal hold

### faq/reprise/objects/Backup malware scan

- **Constat** (misleading) : what et more : « dans tes sauvegardes » laisse croire que toutes sont couvertes. Le scan ne prend en charge que les sauvegardes EC2, EBS et S3, pas RDS, EFS ni DynamoDB.
- **Correction proposée** : Ajouter dans more, FR : « Il ne couvre que les sauvegardes EC2, EBS et S3. » EN : « It only covers EC2, EBS and S3 backups. »
- **Preuve** : « GuardDuty Malware Protection for AWS Backup enables you to detect malware in Amazon EC2, Amazon EBS, and Amazon S3 backups. » https://aws.amazon.com/documentation-overview/guardduty/
- **À contrôler aussi** (malware + sauvegardes) : faq/detection/objects/Malware Protection
- **Remarque** : Le tableau de backup-feature-availability.html (colonne Malware Protection) confirme : Yes pour EC2, S3 et EBS seulement. AWS conseille un scan complet avant une restauration. Le premier scan est toujours complet.

### faq/reprise/objects/Elastic Disaster Recovery

- **Constat** (wrong) : more : « En attente, tu ne paies que du stockage bon marché et de petits serveurs » est faux. DRS facture aussi chaque serveur source répliqué, à l'heure.
- **Correction proposée** : FR : « En attente, tu paies un prix à l'heure par serveur copié, du stockage bon marché et de petits serveurs. » EN : « While waiting, you pay an hourly fee per copied server, cheap storage and small servers. »
- **Preuve** : « AWS DRS is billed hourly, per replicating server. » https://aws.amazon.com/disaster-recovery/pricing/
- **Preuve** : « Replicating your source servers to AWS using AWS Elastic Disaster Recovery consumes additional resources on your AWS account, mostly storage (Amazon EBS), and compute (Amazon EC2). » https://aws.amazon.com/disaster-recovery/pricing/
- **À contrôler aussi** (Elastic Disaster Recovery + paies) : faq/reprise/architectures/Reprise de serveurs entiers

## À vérifier (0)


## Remarques sur des textes validés (11)

- faq/reprise/objects/ARC Region switch plan : Vérifié sur la page. Pour un temps réel de reprise juste, il faut configurer des alarmes CloudWatch de santé dans chaque Région (region-switch-plans.html).
- faq/reprise/objects/Backup plan : Pour un plan géré par Organizations, c'est l'opt-in du compte de gestion qui l'emporte sur celui du compte membre (passage 4). Le piège « par compte et par Région » vaut donc pour un plan local ; le préciser serait plus sûr.
- faq/reprise/objects/Backup vault : La clé KMS du vault ne chiffre que certaines sauvegardes (passage 1) : celles des services entièrement gérés, comme S3 ou EFS. Une sauvegarde EBS ou RDS garde la clé de la ressource source (encryption.html).
- faq/reprise/objects/DRS recovery plan : Vérifié sur la page. Nouveauté d'août 2026, donc peu probable à l'examen. Limites : 20 étapes, 100 serveurs et 24 heures par exécution ; par défaut (Critical), l'échec d'un serveur arrête le plan. « Bases, capacité » pour Region switch : prouvé par region-switch-plans.html plutôt que par les passages 8 et 9.
- faq/reprise/objects/FIS experiment template : La stop condition peut valoir « none » (stop-conditions.html) : elle est conseillée, pas imposée. « Couper le réseau » : action aws:network:disrupt-connectivity, présente dans fis-actions-reference.html mais absente des passages.
- faq/reprise/objects/FIS scenario library : Vérifié. Limite utile à ajouter : dans les scénarios AZ et Cross-Region, les cibles sont trouvées par étiquette ; sans l'étiquette, l'action est ignorée. Le scénario de perte d'AZ n'a pas de stop condition (az-availability-scenario.html). « Le chemin le plus court » est un avis.
- faq/reprise/objects/Logically air-gapped vault : Vérifié sur la page. Multi-party approval se prépare avant l'attaque : équipe d'approbation dans une organisation de reprise, associée au vault. EBS, EC2, Aurora et FSx passent par une copie temporaire automatique ; chiffrés avec une clé gérée par AWS, ils ne peuvent pas y être copiés.
- faq/reprise/objects/Recovery point : « Pour la plupart des services » : confirmé par la colonne Incremental backup de backup-feature-availability.html, pas par le passage 3. Exceptions : DocumentDB, Neptune, Redshift, DynamoDB sans les fonctions avancées ; Aurora garde des snapshots complets.
- faq/reprise/objects/Resilience Hub assessment : Vérifié. Dans la v1, l'évaluation suit des règles fixes ; l'IA générative est propre à la nouvelle génération. Celle-ci a aussi un score de 0 à 100.
- faq/reprise/objects/Resiliency policy : Vérifié. Les quatre cas décrivent la v1. La nouvelle génération est disponible (GA) et AWS publie un guide de migration ; aucune fermeture de la v1 trouvée. Ses quatre blocs sont exacts.
- faq/reprise/objects/Vault access policy : La politique ne contrôle que les API d'AWS Backup : un snapshot EBS ou RDS reste accessible par les API de son service (create-a-vault-access-policy.html). « Interdire à tous de supprimer » est donc incomplet pour eux.

## Seconde relecture, après correction


4 textes relus, 1 lots sur 1.

## Problèmes avec preuve retrouvée (2)

### faq/reprise/objects/Backup legal hold

- **Constat** (translation) : more, anglais : dans « It does not protect a continuous backup, and a copy does not inherit it », « It » suit une phrase dont le sujet « it » est la sauvegarde. On lit que la sauvegarde ne protège pas. Le français « Il » désigne bien le legal hold.
- **Correction proposée** : EN : « A legal hold does not protect a continuous backup, and a copy of a held backup does not keep the hold. » FR, pour la même clarté : « Un legal hold ne protège pas une sauvegarde continue, et la copie d'une sauvegarde retenue ne le garde pas. »
- **Preuve** : « Legal holds do not apply to continuous backups. » https://docs.aws.amazon.com/aws-backup/latest/devguide/legalhold.html
- **Preuve** : « When a backup is copied across Regions or accounts (if the resource supports it), it does not retain or carry its legal hold with it. » https://docs.aws.amazon.com/aws-backup/latest/devguide/legalhold.html
- **À contrôler aussi** (legal hold + inherit) : rien

### faq/reprise/objects/FIS scenario library

- **Constat** (misleading) : more : « tes ressources doivent alors porter les étiquettes attendues » limite les étiquettes à la panne d'AZ et à la coupure entre Régions. AWS dit que les scénarios de la bibliothèque utilisent des étiquettes partout où c'est possible. En plus, « Elle » arrive avant que la bibliothèque soit nommée.
- **Correction proposée** : FR : « La bibliothèque propose aussi une panne d'AZ ou la coupure entre deux Régions. Les scénarios trouvent en général leurs cibles par étiquette : étiquette d'abord tes ressources. La bibliothèque n'existe que dans la console. » EN : « The library also offers an AZ failure or a loss of connectivity between two Regions. Scenarios usually find their targets by tag: tag your resources first. The library exists only in the console. »
- **Preuve** : « Scenarios included in the scenario library are designed to use tags where possible » https://docs.aws.amazon.com/fis/latest/userguide/scenario-library-scenarios.html
- **Preuve** : « Resource tags must be applied to resources that are to be targeted by the experiment. » https://docs.aws.amazon.com/fis/latest/userguide/az-availability-scenario.html
- **À contrôler aussi** (scenario + étiquettes) : rien
- **Remarque** : Ma première relecture citait seulement les scénarios AZ et Cross-Region : elle était trop étroite.

## À vérifier (0)


## Remarques sur des textes validés (2)

- faq/reprise/objects/Backup malware scan : Ajout exact. Style : « Il ne couvre que » arrive avant que « Le scan » soit nommé ; « Le scan ne couvre que… / The scan covers only… » serait plus clair.
- faq/reprise/objects/Elastic Disaster Recovery : Ajout exact. Anglais maladroit : « you pay … cheap storage and small servers ». Mieux : « you pay an hourly fee per copied server, plus the cost of cheap storage and small servers ».
