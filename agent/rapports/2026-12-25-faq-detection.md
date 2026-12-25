# Relecture du 2026-12-25

55 textes relus, 3 lots sur 3.

## Problèmes avec preuve retrouvée (7)

### faq/detection/items/Comment détecter un logiciel malveillant dans S3 ?

- **Constat** (misleading) : Champ a : « chaque nouvel objet est analysé puis étiqueté » présente l'étiquetage comme automatique, alors que c'est une option à activer.
- **Correction proposée** : Écrire : « chaque nouvel objet est analysé et, si tu actives l'option, étiqueté : une politique de bucket peut alors bloquer sa lecture. » Même correction en anglais.
- **Preuve** : « GuardDuty will add tags only when you enable this option at the time of setup. » https://docs.aws.amazon.com/guardduty/latest/ug/how-malware-protection-for-s3-gdu-works.html
- **Preuve** : « When an S3 object or a new version of an existing S3 object gets uploaded to your selected bucket, GuardDuty automatically starts a malware scan. » https://docs.aws.amazon.com/guardduty/latest/ug/gdu-malware-protection-s3.html
- **À contrôler aussi** (Malware Protection for S3 + étiquet) : e2-14
- **Remarque** : Bloquer la lecture demande en plus une politique de bucket fondée sur l'étiquette (TBAC).

### faq/detection/items/Comment réunir les findings de plusieurs Régions ?

- **Constat** (outdated) : Champ a : « Région d'agrégation » est l'ancien nom ; AWS parle maintenant de « home Region », et les autres sont des « linked Regions ».
- **Correction proposée** : Écrire : « Choisis une home Region (ex-Région d'agrégation) dans Security Hub CSPM : elle reçoit les findings des Régions liées. » Même correction en anglais.
- **Preuve** : « The aggregation Region is now called the home Region. » https://docs.aws.amazon.com/securityhub/latest/userguide/finding-aggregation.html
- **Preuve** : « you can aggregate findings, finding updates, insights, control compliance statuses, and security scores from multiple AWS Regions to a single home Region » https://docs.aws.amazon.com/securityhub/latest/userguide/finding-aggregation.html
- **À contrôler aussi** (Security Hub + agrégation) : rien
- **Remarque** : Le mécanisme décrit est juste. L'ancien terme subsiste dans certaines API et dans la console.

### faq/detection/items/Que couvrent les protections de GuardDuty ?

- **Constat** (misleading) : Champ a : « Elles s'activent séparément » est faux à la première activation de GuardDuty, qui active d'office la plupart des protections (S3, EKS, RDS, Lambda, malware EC2), sauf Runtime Monitoring.
- **Correction proposée** : Remplacer la dernière phrase par : « La plupart s'activent d'office avec GuardDuty, mais pas Runtime Monitoring ni Malware Protection for S3. » Même correction en anglais.
- **Preuve** : « When you enable GuardDuty for the first time, GuardDuty automatically enables all protection plans except Runtime Monitoring for your account, and includes them in the 30-day free trial. » https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html
- **Preuve** : « Runtime Monitoring provides threat detection coverage for Amazon Elastic Kubernetes Service (Amazon EKS), Amazon Elastic Container Service (Amazon ECS) on AWS Fargate, and Amazon Elastic Compute Cloud (Amazon EC2) resources. » https://docs.aws.amazon.com/guardduty/latest/ug/runtime-monitoring.html
- **À contrôler aussi** (GuardDuty + séparément) : rien
- **Remarque** : Le tableau de guardduty-pricing.html donne aussi « No » par défaut à Malware Protection for S3 et for AWS Backup.

### faq/detection/objects/Aggregation Region

- **Constat** (outdated) : Champs name et more : AWS appelle maintenant cette Région « home Region » ; « aggregation Region » est l'ancien nom. De plus, seules les mises à jour circulent dans les deux sens : findings et notes ne vont que vers la home Region.
- **Correction proposée** : Nommer la fiche « Home Region (ex-Aggregation Region) » et écrire « les findings et les notes y sont réunis, et les changements d'état se propagent dans les deux sens », de même en anglais.
- **Preuve** : « The aggregation Region is now called the home Region » https://docs.aws.amazon.com/securityhub/latest/userguide/finding-aggregation.html
- **Preuve** : « Security Hub CSPM replicates the following data from the linked Regions to the home Region » https://docs.aws.amazon.com/securityhub/latest/userguide/finding-aggregation.html
- **Preuve** : « Updates that occur in the home Region are replicated back to the linked Region » https://docs.aws.amazon.com/securityhub/latest/userguide/finding-aggregation.html
- **Preuve** : « In an aggregation Region, the event feed includes events for findings from the aggregation Region and the linked Regions » https://docs.aws.amazon.com/securityhub/latest/userguide/securityhub-cwe-integration-types.html
- **À contrôler aussi** (aggregation Region) : faq/detection/items/Comment réunir les findings de plusieurs Régions ?
- **Remarque** : La phrase finale sur Config a la même réserve que la fiche Security Hub CSPM : l'enregistreur est créé d'office si Security Hub est activé.

### faq/detection/objects/Malware Protection

- **Constat** (misleading) : Champ more : « il vérifie chaque nouvel objet et lui met une étiquette » présente l'étiquette comme automatique. C'est une option à activer, sans laquelle la politique qui bloque la lecture ne marche pas.
- **Correction proposée** : Écrire « il vérifie chaque nouvel objet des buckets choisis et, si tu actives l'option, lui met une étiquette », et de même en anglais.
- **Preuve** : « When enabling Malware Protection for S3 for your bucket, you can optionally choose to enable tagging » https://docs.aws.amazon.com/guardduty/latest/ug/tag-based-access-s3-malware-protection.html
- **Preuve** : « This is an optional step. When you enable the tagging option before an object gets uploaded to your bucket » https://docs.aws.amazon.com/guardduty/latest/ug/enable-malware-protection-s3-bucket.html
- **À contrôler aussi** (Malware Protection + étiquette) : e2-14
- **Remarque** : Par défaut, le résultat part vers EventBridge et CloudWatch.

### faq/detection/objects/Protection plan GuardDuty

- **Constat** (wrong) : Champ more : « Chacun est payé à part, avec un essai gratuit de 30 jours » est faux. Malware Protection for S3 n'a pas cet essai (il a un Free Tier) et l'analyse à la demande d'EC2 n'a ni l'un ni l'autre.
- **Correction proposée** : Écrire « Chacun est payé à part, le plus souvent avec un essai gratuit de 30 jours (pas Malware Protection for S3) », et de même en anglais.
- **Preuve** : « On-demand malware scan (under Malware Protection for EC2) and Malware Protection for S3 don't fall into the GuardDuty 30-day short term free trial category » https://docs.aws.amazon.com/guardduty/latest/ug/guardduty-pricing.html
- **Preuve** : « While most of the GuardDuty protection plans follow a 30-day short term free trial, Malware Protection for S3 includes a Free Tier in AWS » https://docs.aws.amazon.com/guardduty/latest/ug/pricing-malware-protection-for-s3-guardduty.html
- **À contrôler aussi** (essai gratuit + 30 jours + GuardDuty) : rien
- **Remarque** : RDS Protection analyse aussi, désormais, les requêtes d'Aurora PostgreSQL et RDS for PostgreSQL, pas seulement les connexions.

### faq/detection/objects/Security Hub CSPM

- **Constat** (outdated) : Champ more : « Il a besoin d'AWS Config, actif dans chaque compte et Région » laisse croire à un préalable à remplir. Avec Security Hub activé, Security Hub CSPM crée et gère lui-même l'enregistreur Config dans chaque compte et Région ; l'activation manuelle ne concerne que CSPM seul.
- **Correction proposée** : Écrire « Il s'appuie sur AWS Config : à activer dans chaque compte et Région si tu utilises CSPM seul, automatique si Security Hub est aussi activé », et de même en anglais.
- **Preuve** : « Security Hub CSPM automatically creates and manages a service-linked configuration recorder across your accounts and Regions » https://docs.aws.amazon.com/securityhub/latest/userguide/securityhub-setup-prereqs.html
- **Preuve** : « If you have Security Hub CSPM enabled without Security Hub, you must manually enable AWS Config and turn on resource recording » https://docs.aws.amazon.com/securityhub/latest/userguide/securityhub-setup-prereqs.html
- **À contrôler aussi** (Security Hub + Config + chaque) : d2-23 ; faq/detection/objects/Aggregation Region ; faq/audit/objects/Configuration recorder
- **Remarque** : La corrélation des signaux du nouveau Security Hub relève maintenant de l'offre payante Essentials.

## À vérifier (0)


## Remarques sur des textes validés (25)

- faq/detection/architectures/Toutes les alertes au même endroit : Le nouveau Security Hub ouvre aussi des tickets Jira ou ServiceNow sans EventBridge.
- faq/detection/items/Comment couvrir les futurs comptes ? : Preuve tirée de GuardDuty seulement. Le réglage se fait Région par Région.
- faq/detection/items/Comment isoler une instance automatiquement ? : Changer de security group ne coupe pas les connexions déjà suivies : AWS précise que seul le trafic futur est bloqué.
- faq/detection/items/Comment réagir automatiquement ? : Systems Manager Automation et Step Functions figurent dans la liste des cibles de eb-targets.html, mais en intitulés trop courts pour être cités.
- faq/detection/items/Comment réduire le bruit de GuardDuty ? : AWS recommande désormais les entity lists, qui acceptent adresses IP et domaines ; les listes d'adresses IP restent prises en charge.
- faq/detection/items/Comment trouver des données personnelles dans S3 ? : L'échantillonnage continu est la découverte automatique ; un job ciblé donne une analyse plus profonde.
- faq/detection/items/Faut-il activer des journaux pour GuardDuty ? : Vrai pour les sources de base ; le DNS n'est vu que par le résolveur Route 53.
- faq/detection/items/Inspector corrige-t-il les failles ? : Inspector Code Security peut créer des pull requests de correction pour le code (SAST) : il propose alors un correctif, sans l'appliquer lui-même en production.
- faq/detection/items/Que faire d'une instance compromise ? : Changer de security group ne coupe pas les connexions déjà suivies (compromised-ec2.html).
- faq/detection/items/Que scanne Inspector ? : Liste non exhaustive : Inspector Code Security analyse aussi le code source, les dépendances et l'IaC dans GitHub et GitLab. Pour ECR, l'analyse continue se configure par dépôt et s'arrête après la durée de réanalyse.
- faq/detection/items/Security Hub CSPM exige-t-il AWS Config ? : Reste vrai, mais si Security Hub est aussi activé, Security Hub CSPM crée lui-même un enregistreur Config lié au service : rien à activer à la main. Les normes multicloud (Azure, Google Cloud) n'en demandent pas non plus.
- faq/detection/items/Security Lake ou CloudWatch Logs ? : CloudWatch vise aussi, désormais, les journaux de sécurité et de conformité et sait convertir en OCSF (parseToOCSF) : OCSF seul ne suffit plus à écarter CloudWatch.
- faq/detection/numbers/L'envoi par défaut des mises à jour GuardDuty vers EventBridge, réglable à 15 minutes. : Ne vaut que pour les occurrences suivantes d'un résultat existant. Seul le compte administrateur règle la fréquence, et 1 heure est aussi possible.
- faq/detection/numbers/La conservation dans Security Hub CSPM : résultats actifs, puis archivés. : Le délai court depuis la dernière mise à jour du résultat.
- faq/detection/objects/Automation rule : Une règle de Security Hub CSPM ne vaut que dans la Région où elle est créée.
- faq/detection/objects/Custom data identifier : Les mots-clés sont facultatifs.
- faq/detection/objects/Detector GuardDuty : « Partout » n'est vrai qu'avec une politique d'organisation GuardDuty (avec délégation Organizations) ou en répétant le réglage : l'administrateur délégué est désigné Région par Région, et l'activation automatique est régionale.
- faq/detection/objects/Job Macie : « Ne lit que S3 » est déduit : toute la documentation de Macie ne parle que de S3, sans l'écrire comme une exclusivité.
- faq/detection/objects/Règle EventBridge : Pour GuardDuty, la règle vaut par Région : il en faut une dans chaque Région, ou passer par la home Region de Security Hub. Les gravités élevées vont de 7.0 à 8.9, les critiques au-delà.
- faq/detection/objects/Runtime Monitoring : EKS sur Fargate n'est pas pris en charge. « Ne bloque pas » est déduit : la documentation ne décrit que des détections.
- faq/detection/objects/Scan Inspector : Inspector analyse aussi, désormais, les AMI du compte. Les ports ouverts ne sont signalés que pour EC2. Patch Manager comme outil de correction n'est pas prouvé par une citation.
- faq/detection/objects/Security Incident Response case : Côté Security Hub, il s'agit des alertes d'outils tiers intégrés à Security Hub CSPM.
- faq/detection/objects/Security Lake data lake : « Ne détecte rien » est déduit : la documentation ne décrit que collecte, normalisation et partage.
- faq/detection/objects/Security standard : Un seul finding par contrôle suppose les findings consolidés, activés d'office depuis le 23 février 2023. Conseiller de commencer par FSBP est un avis de l'auteur.
- faq/detection/objects/Threat list : AWS recommande maintenant les listes d'entités (IP, domaines, empreintes de fichiers). « Tout contact » vaut pour les adresses publiques, et une adresse aussi présente dans la liste de confiance n'est pas signalée.
