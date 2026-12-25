# Relecture du 2026-12-25

64 textes relus, 3 lots sur 3.

## Problèmes avec preuve retrouvée (9)

### faq/reprise/architectures/Pilot light entre Régions

- **Constat** (misleading) : `what` : « il faut quelques minutes de plus pour repartir » sous-estime l’écart. AWS donne un RTO en dizaines de minutes pour pilot light, contre des minutes pour warm standby ; à l’examen, ce chiffre départage les deux.
- **Correction proposée** : Écrire « mais il faut des dizaines de minutes pour repartir, au lieu de quelques minutes » (en : « but it takes tens of minutes to restart, instead of a few minutes »).
- **Preuve** : « Pilot light (RPO in minutes, RTO in tens of minutes): Provision a copy of your core workload infrastructure in the recovery Region. » https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_disaster_recovery.html
- **Preuve** : « Warm standby (RPO in seconds, RTO in minutes): Maintain a scaled-down but fully functional version of your workload always running in the recovery Region. » https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_disaster_recovery.html
- **Preuve** : « Other elements such as application servers or serverless compute are not deployed, but can be created when needed » https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_disaster_recovery.html
- **Preuve** : « A pilot light approach minimizes the ongoing cost of disaster recovery by minimizing the active resources » https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html
- **À contrôler aussi** (Pilot light + quelques minutes) : d4-09 ; e4-06
- **Remarque** : Les questions liées d4-09 et e4-06 sont justes.

### faq/reprise/items/Pilot light ou warm standby ?

- **Constat** (wrong) : Champ a, dans les deux langues : « une version réduite sert déjà du trafic ». En warm standby, la Région de secours est passive : elle peut traiter du trafic tout de suite, mais n'en sert pas avant la bascule. Servir déjà du trafic décrit l'actif/actif.
- **Correction proposée** : Remplacer par « une version réduite tourne déjà, prête à recevoir le trafic » et, en anglais, « a reduced version is already running, ready to take traffic ».
- **Preuve** : « The passive site does not actively serve traffic until a failover event is triggered. » https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html
- **Preuve** : « warm standby can handle traffic (at reduced capacity levels) immediately » https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html
- **À contrôler aussi** (warm standby + sert déjà) : rien

### faq/reprise/items/Pourquoi tester la restauration ?

- **Constat** (misleading) : Champ a, dans les deux langues : « Seul un exercice révèle un droit manquant, un quota trop bas ». C'est une fausse exclusivité : le simulateur de politiques IAM révèle un droit refusé et Trusted Advisor signale un quota presque atteint, sans exercice.
- **Correction proposée** : Remplacer « Seul un exercice révèle » par « Un exercice révèle » et, en anglais, « Only a drill reveals » par « A drill reveals ».
- **Preuve** : « You simulate how AWS would evaluate a request against those policies, without sending a real request to any AWS service. » https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_testing-policies.html
- **Preuve** : « Checks for usage that is more than 80% of the EBS active snapshots quota. » https://docs.aws.amazon.com/awssupport/latest/user/service-limits.html
- **À contrôler aussi** (Seul un exercice) : d4-15

### faq/reprise/objects/Backup plan

- **Constat** (outdated) : Champ more : « Active d'abord les types de ressources voulus dans chaque Région » est faux. Dès le premier vault ou plan dans une Région, le compte est inscrit d'office à tous les types pris en charge à ce moment ; seuls les services ajoutés plus tard restent à activer.
- **Correction proposée** : Remplacer la dernière phrase par : « Les types de ressources sont activés d'office au premier usage dans une Région ; ceux qu'AWS ajoute ensuite sont à activer toi-même. »
- **Preuve** : « When an account uses AWS Backup (creates a backup vault or backup plan) in a Region, the account automatically is opted into all resource types supported by AWS Backup in the Region at that time. » https://docs.aws.amazon.com/aws-backup/latest/devguide/getting-started.html
- **Preuve** : « Supported services added to that Region at a later date are not automatically included in a backup plan. » https://docs.aws.amazon.com/aws-backup/latest/devguide/getting-started.html
- **Preuve** : « each account in the organization gets that backup policy, which creates a corresponding backup plan that is visible in that account » https://docs.aws.amazon.com/aws-backup/latest/devguide/manage-cross-account.html
- **Preuve** : « You can view it, but not change it. » https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_backup.html
- **À contrôler aussi** (Active d'abord + types de ressources) : rien
- **Remarque** : La backup policy couvre les comptes auxquels on l'attache : toute l'organisation, une OU ou un compte.

### faq/reprise/objects/Cross-account copy

- **Constat** (wrong) : Champ more : la customer managed key est donnée comme condition de toute copie. AWS ne l'exige que pour les ressources que AWS Backup ne gère pas entièrement (EBS, RDS…) ; EFS ou S3 s'en passent, et une ressource non chiffrée se copie aussi.
- **Correction proposée** : Écrire : « et, pour une ressource chiffrée comme EBS ou RDS, une customer managed key (source et vault cible), car la clé gérée par AWS ne se partage pas. »
- **Preuve** : « For resources fully managed by AWS Backup, you can use either a customer managed key or the AWS Backup managed key (aws/backup) for the destination vault. » https://docs.aws.amazon.com/aws-backup/latest/devguide/create-cross-account-backup.html
- **Preuve** : « Cross-account copy with AWS managed keys isn't supported for resources that aren't fully managed by AWS Backup. » https://docs.aws.amazon.com/aws-backup/latest/devguide/encryption.html
- **Preuve** : « When you copy your backups across accounts or Regions, AWS Backup automatically encrypts those copies for most resource types, even if the original backup is unencrypted. » https://docs.aws.amazon.com/aws-backup/latest/devguide/encryption.html
- **Preuve** : « The destination account must be in the same organization as the source account in AWS Organizations. » https://docs.aws.amazon.com/aws-backup/latest/devguide/create-cross-account-backup.html
- **Preuve** : « To use cross-account backup, you must enable the cross-account backup feature. » https://docs.aws.amazon.com/aws-backup/latest/devguide/create-cross-account-backup.html
- **À contrôler aussi** (copie + customer managed key + compte) : d2-10 ; d4-16 ; e2-36 ; e5-25 ; faq/stockage/objects/Snapshot EBS

### faq/reprise/objects/Elastic Disaster Recovery

- **Constat** (wrong) : `more` : « sans payer de serveurs allumés » est faux. Des serveurs de réplication EC2 (t3.small par défaut) tournent et sont facturés en permanence dans la staging area.
- **Correction proposée** : Remplacer par « en ne payant en attente que de petites ressources de réplication » (en : « paying only for small replication resources while waiting »).
- **Preuve** : « AWS Elastic Disaster Recovery provisions a t3.small server by default. » https://docs.aws.amazon.com/drs/latest/userguide/Replication-Related-FAQ.html
- **Preuve** : « These are consumed during ongoing data replication, and when you launch drill or recovery instances. » https://aws.amazon.com/disaster-recovery/pricing/
- **Preuve** : « These allow customers to achieve a crash-consistent recovery point objective (RPO) of seconds, and a recovery time objective (RTO) typically ranging between 5–20 minutes. » https://docs.aws.amazon.com/drs/latest/userguide/CloudEndure-Concepts.html
- **Preuve** : « With AWS DRS, you can recover your applications on AWS from physical infrastructure, VMware vSphere, Microsoft Hyper-V, and cloud infrastructure from other cloud providers. » https://aws.amazon.com/disaster-recovery/faqs/
- **Preuve** : « use point-in-time recovery to launch a copy of your applications in an operational state prior to a security incident » https://aws.amazon.com/disaster-recovery/faqs/
- **À contrôler aussi** (sans payer + serveurs allumés) : rien
- **Remarque** : Le reste de la fiche est prouvé ; la question liée d4-10 est juste (zone d’attente peu chère, pas gratuite).

### faq/reprise/objects/Logically air-gapped vault

- **Constat** (wrong) : Champ more : pour un compte propriétaire fermé ou inaccessible, AWS prévoit la Multi-party approval (MPA), et non le partage AWS RAM. Après la période qui suit la fermeture, les sauvegardes ne sont plus accessibles.
- **Correction proposée** : Écrire : « Un partage AWS RAM laisse un compte propre restaurer. Si ton compte est inaccessible ou fermé, c'est la Multi-party approval qui ouvre l'accès, avant la fin de la période de post-fermeture. »
- **Preuve** : « In the scenario where your logically air-gapped vault owning account is closed (maliciously or otherwise), you can still access backups in the vault (restore or copy them) through MPA until the post-closure period ends. » https://docs.aws.amazon.com/aws-backup/latest/devguide/logicallyairgappedvault.html
- **Preuve** : « You can integrate your logically air-gapped vaults with Multi-party approval (MPA) to enable recovery of backups in the vaults even if the vault-owning account is inaccessible » https://docs.aws.amazon.com/aws-backup/latest/devguide/logicallyairgappedvault.html
- **Preuve** : « Is automatically set with a vault lock in compliance mode » https://docs.aws.amazon.com/aws-backup/latest/devguide/logicallyairgappedvault.html
- **Preuve** : « Logically air-gapped vault backups are inherently stored in separate service accounts » https://docs.aws.amazon.com/aws-backup/latest/devguide/lag-vault-primary-backup.html
- **À contrôler aussi** (air-gapped + fermé + RAM) : rien
- **Remarque** : La question d4-28 reste juste : elle partage le coffre par RAM avec un compte de reprise, sans parler de compte fermé.

### faq/reprise/objects/Recovery instance

- **Constat** (misleading) : `more` : « Son type […] vien[t] d’un launch template réglé d’avance ». Par défaut, le right-sizing est actif : DRS choisit le type d’après le CPU et la RAM de la source et écrase celui réglé dans le modèle.
- **Correction proposée** : Écrire « Son réseau vient d’un launch template réglé d’avance ; son type est choisi par DRS selon le serveur source, sauf si tu désactives le right-sizing » (et la même chose en anglais).
- **Preuve** : « If this setting is active (default), any modification you make to the instance type in the EC2 launch template is overwritten by the service. » https://docs.aws.amazon.com/drs/latest/userguide/editing-launch-settings.html
- **Preuve** : « If right-sizing is active, it overrides the launch template value. » https://docs.aws.amazon.com/drs/latest/userguide/ec2-key-considerations.html
- **Preuve** : « We recommend drilling as often as is practical, and at least several times a year » https://docs.aws.amazon.com/drs/latest/userguide/best_practices_drs.html
- **Preuve** : « Performing a recovery or failback drill does not stop replication (no RPO impact) and does not impact your source application. » https://aws.amazon.com/disaster-recovery/faqs/
- **Preuve** : « While your drill instances are up and running, you are paying for them as per your standard Amazon EC2 rates. » https://docs.aws.amazon.com/drs/latest/userguide/best_practices_drs.html
- **À contrôler aussi** (launch template + type) : d5-27 ; d5-52 ; faq/ec2/objects/Launch template ; faq/migration/objects/Launch template MGN
- **Remarque** : Le réseau (sous-réseau, groupes de sécurité) vient bien du launch template.

### faq/reprise/objects/Zonal shift

- **Constat** (misleading) : `more` : « Pour changer de Région, l’outil est routing control » présente un outil unique. ARC propose aussi Region switch, qui orchestre toute la bascule ; la fiche « ARC Region switch plan » et la question e4-07 le disent.
- **Correction proposée** : Écrire « Pour changer de Région, les outils sont Region switch (toute la bascule) ou routing control (le trafic DNS), pas zonal shift » (et la même chose en anglais).
- **Preuve** : « For multi-Region recovery, create a Region switch plan or set up routing controls. » https://aws.amazon.com/application-recovery-controller/faqs/
- **Preuve** : « You set an initial expiration when you start a zonal shift, from one minute up to three days (72 hours), which you can extend » https://docs.aws.amazon.com/r53recovery/latest/dg/arc-zonal-shift.html
- **Preuve** : « You can cancel the shift at any time to have traffic begin returning to the original Availability Zone. » https://docs.aws.amazon.com/r53recovery/latest/dg/arc-zonal-shift.html
- **Preuve** : « To use Application Load Balancers with zonal shift, you must enable ARC zonal shift integration in the Application Load Balancer attributes. » https://docs.aws.amazon.com/r53recovery/latest/dg/arc-zonal-shift.resource-types.app-load-balancers.html
- **Preuve** : « you must prescale your application and ensure that you have sufficient capacity to shift traffic away from an Availability Zone » https://docs.aws.amazon.com/r53recovery/latest/dg/arc-zonal-shift.html
- **À contrôler aussi** (routing control + Région) : d4-11 ; d4-26 ; e4-07 ; faq/dns/items/Zonal shift ou routing control ? ; faq/dns/objects/ARC routing control ; faq/dns/objects/ARC cluster ; faq/reprise/numbers/Les points d'accès d'un cluster ARC pour basculer un routing control. ; faq/reprise/items/Comment basculer une Région complète ?

## À vérifier (1)

### faq/reprise/objects/ARC Region switch plan

- **Constat** (sans preuve) : chiffres sans preuve : 3
- **Correction proposée** : aucune
- **Preuve** : « Each step runs one or more execution blocks, which Region switch runs in parallel or in sequence, to complete an application recovery. » https://docs.aws.amazon.com/r53recovery/latest/dg/region-switch.html
- **Preuve** : « The EC2 Auto Scaling group execution block allows you to scale EC2 instances as part of your multi-Region recovery process. » https://docs.aws.amazon.com/r53recovery/latest/dg/ec2-auto-scaling-block.html
- **Preuve** : « The Amazon Aurora Global Database execution block allows you to perform a failover or switchover recovery workflow for a global database. » https://docs.aws.amazon.com/r53recovery/latest/dg/aurora-global-database-block.html
- **Preuve** : « When you execute your Region switch plan, the Route 53 health check state is updated, and traffic is redirected based on your DNS configuration. » https://docs.aws.amazon.com/r53recovery/latest/dg/route53-health-check-block.html
- **Preuve** : « By configuring a manual approval execution block, you can require an approval as part of your application recovery. » https://docs.aws.amazon.com/r53recovery/latest/dg/manual-approval-block.html
- **Preuve** : « Cross-account support for application resources that you include in your application recovery. » https://docs.aws.amazon.com/r53recovery/latest/dg/region-switch.html
- **Preuve** : « A data plane in each AWS Region, so that you can execute your Region switch plan without taking a dependency on the Region that you’re deactivating. » https://docs.aws.amazon.com/r53recovery/latest/dg/region-switch.html
- **Preuve** : « Region switch calculates an actual recovery time value for each plan execution, which you can view after a plan execution. » https://docs.aws.amazon.com/r53recovery/latest/dg/region-switch-plans.html
- **Remarque** : « 3 h du matin » est une image, pas un chiffre AWS. Un temps réel exact suppose des alarmes CloudWatch configurées par Région.

## Remarques sur des textes validés (22)

- faq/reprise/architectures/Sauvegardes à l'abri d'une attaque : Vaut pour le compte touché. Dans le compte de copie, seul le mode compliance, après le délai de grâce, résiste à un administrateur ; en mode governance, un droit IAM suffit à retirer le verrou.
- faq/reprise/items/À quoi sert un coffre logically air-gapped ? : Ce coffre accepte aussi des sauvegardes primaires, pas seulement des copies.
- faq/reprise/items/Comment basculer une Région complète ? : L'ordre capacité, bases, trafic est un exemple : c'est l'auteur du plan qui le choisit. Region switch sait aussi basculer le DNS avec son propre bloc de health checks Route 53, sans routing control.
- faq/reprise/items/Comment protéger les sauvegardes d'un rançongiciel ? : Le verrou reste supprimable pendant le délai de réflexion (72 heures au moins) ; la fiche sur governance et compliance le précise, celle-ci non.
- faq/reprise/items/Comment revenir au site d'origine ? : Le « moment calme » est un conseil de bon sens, sans phrase AWS trouvée.
- faq/reprise/items/DynamoDB global tables ou Aurora Global Database ? : Avec le write forwarding, une Région secondaire Aurora accepte une écriture et la transmet à la Région primaire, qui reste la seule à écrire.
- faq/reprise/items/Quelle stratégie pour un RPO proche de zéro ? : Preuve de l'écriture synchrone par l'exemple de DynamoDB global tables (MRSC), pas par une règle générale d'AWS.
- faq/reprise/items/Quelles données ne sont pas couvertes par Multi-AZ ? : La question française demande « quelles données », mais la réponse liste des risques ; l'anglais « What does Multi-AZ not cover? » est plus juste. La corruption est prouvée pour la réplication en général, pas pour Multi-AZ nommément.
- faq/reprise/items/Resilience Hub ou Fault Injection Service ? : La nouvelle génération de Resilience Hub (mai 2026) propose aussi des tests de résilience : la frontière entre les deux services est moins nette (https://docs.aws.amazon.com/resilience-hub/latest/userguide/next-gen-what-is.html).
- faq/reprise/objects/Backup and restore : « On n'y paie que du stockage » vaut pour la Région de secours au repos : le transfert entre Régions s'ajoute à chaque copie.
- faq/reprise/objects/Backup rule : Les dernières minutes ne sont pas restaurables : environ 5 pour RDS, 15 pour S3.
- faq/reprise/objects/Backup vault : La clé du vault ne chiffre que les types gérés entièrement par AWS Backup (EFS, S3…) ; EBS et RDS gardent la clé de la ressource source.
- faq/reprise/objects/Control plane et data plane : Nouveauté : l'accelerated recovery, en option pour les zones publiques, bascule le control plane de Route 53 vers us-west-2 (annoncé fin 2025). us-east-1 reste son emplacement normal et le conseil d'AWS ne change pas.
- faq/reprise/objects/Failback : « On l’oublie souvent » est une opinion, sans preuve AWS. Exception non dite : pas de failback d’un serveur arm64 vers un site ou un autre cloud.
- faq/reprise/objects/FIS experiment template : La stop condition peut être « none » : elle est recommandée, pas imposée. « Couper le réseau » correspond à l’action aws:network:disrupt-connectivity.
- faq/reprise/objects/Multi-site active/active : Avec le write forwarding, une Région secondaire d'Aurora reçoit des écritures, mais les transmet à la Région primaire.
- faq/reprise/objects/Recovery point : « La plupart des services » vient du tableau Feature availability by resource ; exceptions : DynamoDB sans fonctions avancées, DocumentDB, Neptune, Redshift, Aurora DSQL, EKS.
- faq/reprise/objects/Resilience Hub assessment : Depuis le 28 mai 2026, une nouvelle génération de Resilience Hub (API v2) coexiste avec celle décrite ici, nommée v1 : politiques modulaires (SLO, multi-AZ, multi-Région, données) et analyse par IA générative. Aucune fin de la v1 trouvée : la fiche reste juste pour la v1, à préciser si l’examen évolue.
- faq/reprise/objects/Resiliency policy : Depuis le 28 mai 2026, une nouvelle génération de Resilience Hub (API v2) coexiste avec celle décrite ici, nommée v1 : politiques modulaires (SLO, multi-AZ, multi-Région, données) et analyse par IA générative. Aucune fin de la v1 trouvée : la fiche reste juste pour la v1, à préciser si l’examen évolue.
- faq/reprise/objects/Resource assignment : « Dès sa création » : la ressource entre dans le plan aussitôt, mais sa première sauvegarde attend la prochaine exécution planifiée.
- faq/reprise/objects/Vault access policy : Entre comptes, cette politique n'autorise que la copie (CopyIntoBackupVault) ; restaurer depuis un autre compte passe par un logically air-gapped vault.
- faq/reprise/objects/Warm standby : « On change le DNS » : AWS conseille des health checks ou des routing controls plutôt qu'une modification d'enregistrement, comme le dit la fiche Control plane et data plane.
