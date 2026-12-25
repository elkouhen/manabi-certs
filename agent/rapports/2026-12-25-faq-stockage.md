# Relecture du 2026-12-25

63 textes relus, 3 lots sur 3.

## Problèmes avec preuve retrouvée (10)

### faq/stockage/items/Quels protocoles gère Transfer Family ?

- **Constat** (wrong) : Champ a : la phrase annonce AS2 « vers S3 ou EFS », alors qu'AWS exclut EFS comme stockage pour AS2.
- **Correction proposée** : Écrire « SFTP, FTPS et FTP, vers S3 ou EFS ; AS2, vers S3 seulement. » Même correction en anglais.
- **Preuve** : « User authentication, logical directories, custom banners, and Amazon EFS as a storage backend are not supported for AS2. » https://aws.amazon.com/aws-transfer-family/faqs/
- **À contrôler aussi** (AS2 + EFS) : faq/stockage/objects/Serveur Transfer Family ; faq/migration/objects/Transfer Family server

### faq/stockage/objects/Agent DataSync

- **Constat** (misleading) : texte.more : « Entre deux services AWS […] aucun agent n'est utile » est trop général. AWS exige un agent entre deux comptes quand aucun des deux stockages n'est S3, par exemple EFS vers EFS ou FSx.
- **Correction proposée** : Écrire : « Entre deux services AWS d'un même compte, comme S3 vers EFS, aucun agent n'est utile. » Même ajout en anglais : « in the same account ».
- **Preuve** : « Transferring between some AWS storage services across AWS accounts (when neither storage service is Amazon S3) » https://docs.aws.amazon.com/datasync/latest/userguide/do-i-need-datasync-agent.html
- **Preuve** : « Transferring between AWS storage services in the same AWS account » https://docs.aws.amazon.com/datasync/latest/userguide/do-i-need-datasync-agent.html
- **Preuve** : « You can deploy an agent in your storage environment on VMware ESXi, Linux Kernel-based Virtual Machine (KVM) » https://docs.aws.amazon.com/datasync/latest/userguide/how-datasync-transfer-works.html
- **Preuve** : « using multiple agents can speed up transfers for large datasets with millions of files or objects » https://docs.aws.amazon.com/datasync/latest/userguide/do-i-need-datasync-agent.html
- **À contrôler aussi** (DataSync + aucun agent) : rien
- **Remarque** : Le reste de la fiche est juste. L'exemple S3 vers EFS reste vrai, même entre comptes.

### faq/stockage/objects/EBS Multi-Attach

- **Constat** (outdated) : Champ more : « Il est réservé à io1 et io2 » est périmé. Multi-Attach accepte aussi io2a.
- **Correction proposée** : Écrire « Il est réservé à io1, io2 et io2a ». Même correction en anglais.
- **Preuve** : « Multi-Attach is supported exclusively on Provisioned IOPS (io2, io1) and Provisioned IOPS Adaptive (io2a) SSD volumes. » https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volumes-multi.html
- **Preuve** : « Multi-Attach enabled volumes can be attached to up to 16 instances built on the Nitro System that are in the same Availability Zone. » https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volumes-multi.html
- **À contrôler aussi** (Multi-Attach + io1) : rien

### faq/stockage/objects/File system EFS

- **Constat** (wrong) : Champ more : « tu ne paies que ce qui est stocké » est faux. Avec le débit Elastic, le mode par défaut, les lectures et les écritures sont aussi facturées.
- **Correction proposée** : Écrire « tu paies le stockage utilisé et les données lues ou écrites, sans capacité à réserver ». Même correction en anglais.
- **Preuve** : « For file systems using Elastic throughput, you are billed for the total monthly amount of metadata and data transferred for your file systems, independent of the storage charges. » https://docs.aws.amazon.com/efs/latest/ug/features.html
- **Preuve** : « Elastic Throughput is the default throughput mode and is suitable for most file workloads. » https://aws.amazon.com/efs/faq/
- **À contrôler aussi** (EFS + ne paies que + stocké) : rien

### faq/stockage/objects/FSx for OpenZFS

- **Constat** (outdated) : Champ more : « Il ne parle que NFS » est périmé. Un volume OpenZFS peut aussi être lu et écrit avec l'API S3, par un S3 access point.
- **Correction proposée** : Écrire « Il se monte en NFS seulement, pas en SMB ; un S3 access point donne aussi accès aux fichiers par l'API S3. » Même correction en anglais.
- **Preuve** : « Support for Amazon S3 Access Points attached to FSx for OpenZFS volumes that you can use to perform S3 object operations. » https://docs.aws.amazon.com/fsx/latest/OpenZFSGuide/what-is-fsx.html
- **Preuve** : « Clone volumes are created almost instantly and initially consume no additional storage capacity. » https://docs.aws.amazon.com/fsx/latest/OpenZFSGuide/snapshots-openzfs.html
- **À contrôler aussi** (OpenZFS + que NFS) : rien

### faq/stockage/objects/Recycle Bin rule

- **Constat** (misleading) : Champ more : « La règle peut viser une étiquette, et on peut la verrouiller » laisse croire que les deux se combinent. Une règle qui vise une étiquette ne se verrouille pas : seule une règle de niveau Région, sans étiquette d'exclusion, le peut.
- **Correction proposée** : Écrire « La règle peut viser une étiquette. Seule une règle qui couvre toute la Région peut être verrouillée, pour qu'un attaquant ne la retire pas. » Même correction en anglais.
- **Preuve** : « You can't lock tag-level retention rules, or Region-level retention rules that have exclusion tags. » https://docs.aws.amazon.com/ebs/latest/userguide/recycle-bin-lock.html
- **Preuve** : « EBS snapshots and EBS-backed AMIs: 1 - 365 days » https://docs.aws.amazon.com/ebs/latest/userguide/recycle-bin-concepts.html
- **À contrôler aussi** (Recycle Bin + étiquette + verrouiller) : rien
- **Remarque** : Recycle Bin protège aussi les volumes EBS, de 1 à 7 jours seulement.

### faq/stockage/objects/Serveur Transfer Family

- **Constat** (misleading) : texte.what : « SFTP, FTPS ou AS2 devant S3 ou EFS » laisse croire qu'AS2 peut écrire dans EFS. AWS précise qu'EFS n'est pas pris en charge pour AS2.
- **Correction proposée** : Écrire : « Le point d'entrée SFTP ou FTPS devant S3 ou EFS, ou AS2 devant S3. » Même correction en anglais.
- **Preuve** : « User authentication, logical directories, custom banners, and Amazon EFS as a storage backend are not supported for AS2. » https://aws.amazon.com/aws-transfer-family/faqs/
- **Preuve** : « the amount of data (gigabytes) uploaded and downloaded over SFTP or FTPS or FTP, or the number of messages sent or received over AS2 » https://aws.amazon.com/aws-transfer-family/pricing/
- **Preuve** : « To integrate your identity provider with an AWS Transfer Family server, you can use an AWS Lambda function » https://aws.amazon.com/aws-transfer-family/faqs/
- **Preuve** : « You can specify a managed workflow to be initiated on files that are uploaded in full. » https://docs.aws.amazon.com/transfer/latest/userguide/transfer-workflows.html
- **Preuve** : « if you choose to make your server's endpoint internet-facing, you can associate Elastic IP addresses with your endpoint » https://docs.aws.amazon.com/transfer/latest/userguide/create-server-in-vpc.html
- **À contrôler aussi** (AS2 + EFS) : faq/stockage/items/Quels protocoles gère Transfer Family ? ; faq/migration/objects/Transfer Family server
- **Remarque** : La présentation générale d'AWS fait le même raccourci ; c'est la FAQ qui donne l'exclusion. AS2 se paie aussi au message, pas au Go. La question d1-58 n'est pas touchée.

### faq/stockage/objects/Snapshot EBS

- **Constat** (outdated) : Champ more : « Un snapshot chiffré avec la clé gérée par AWS ne se partage pas avec un autre compte » est trop absolu. AWS permet maintenant de le partager, après y avoir associé une clé gérée par le client.
- **Correction proposée** : Écrire « ne se partage pas tel quel : associe-lui d'abord une clé gérée par le client, partagée avec l'autre compte ». Même correction en anglais.
- **Preuve** : « To share such a snapshot across accounts, first associate a customer managed KMS key with the snapshot. » https://docs.aws.amazon.com/ebs/latest/userguide/ebs-modifying-snapshot-permissions.html
- **Preuve** : « A snapshot is an incremental backup, which means that we save only the blocks on the volume that have changed since the most recent snapshot. » https://docs.aws.amazon.com/ebs/latest/userguide/ebs-snapshots.html
- **À contrôler aussi** (snapshot + clé gérée par AWS + partage) : d4-16 ; e2-07 ; faq/rds/items/Comment partager un snapshot chiffré ?

### faq/stockage/objects/Transfer Family connector

- **Constat** (wrong) : texte.what : « Envoie ou récupère des fichiers chez un partenaire SFTP ou AS2 ». Un connecteur AS2 ne fait qu'envoyer ; seul le connecteur SFTP peut aussi récupérer. En AS2, la réception passe par un serveur.
- **Correction proposée** : Écrire : « Envoie des fichiers à un partenaire SFTP ou AS2, ou en récupère en SFTP. » Dans texte.more, remplacer « tu échanges en AS2 » par « tu envoies en AS2 ». Même correction en anglais.
- **Preuve** : « The purpose of a connector is to establish a relationship between trading partners for outbound transfers » https://docs.aws.amazon.com/transfer/latest/userguide/as2-connectors-details.html
- **Preuve** : « For an SFTP connector, the file transfer can be either outbound or inbound. » https://docs.aws.amazon.com/transfer/latest/APIReference/API_StartFileTransfer.html
- **Preuve** : « For an AS2 connector, you specify the ConnectorId and one or more SendFilePaths to identify the files you want to transfer. » https://docs.aws.amazon.com/transfer/latest/APIReference/API_StartFileTransfer.html
- **Preuve** : « You can schedule file transfers using Amazon EventBridge Scheduler. » https://aws.amazon.com/aws-transfer-family/faqs/
- **À contrôler aussi** (connector + AS2 + récupère) : rien

### faq/stockage/objects/Volume EBS

- **Constat** (outdated) : Champs what et more : « dans une seule AZ » et « ne peut pas en sortir » ne sont plus toujours vrais. Un volume gp3 ou io2 peut être créé en multi-AZ, avec une réplique synchrone et une bascule vers une seconde AZ.
- **Correction proposée** : Écrire « par défaut, dans une seule AZ », puis ajouter qu'un volume multi-AZ (gp3 ou io2) bascule vers une seconde AZ. Le snapshot reste la voie pour un volume mono-AZ ou une autre Région.
- **Preuve** : « By default, an Amazon EBS volume stores your data in a single Availability Zone. You can also create multi-AZ volumes, which Amazon EBS synchronously replicates across two Availability Zones. » https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volumes.html
- **Preuve** : « When you fail over, Amazon EBS promotes the standby replica to the active replica and swaps the active and standby Availability Zones. » https://docs.aws.amazon.com/ebs/latest/userguide/ebs-multi-az-volumes.html
- **Preuve** : « You must increase the volume size. You can't decrease the volume size. » https://docs.aws.amazon.com/ebs/latest/userguide/ebs-modify-volume.html
- **À contrôler aussi** (EBS + seule AZ) : faq/stockage/items/Peut-on attacher un volume EBS à plusieurs instances ?

## À vérifier (0)


## Remarques sur des textes validés (28)

- faq/stockage/architectures/Calcul intensif sur un data lake : Le renvoi vers S3 se règle (export automatique ou tâche d'export) ; il n'est pas implicite.
- faq/stockage/architectures/Conteneurs qui partagent des fichiers : « Plusieurs AZ » vaut pour EFS Regional, le type recommandé, pas pour One Zone.
- faq/stockage/items/Comment chiffrer un volume existant ? : La copie chiffrée du snapshot n'est pas obligatoire : on peut créer directement un volume chiffré depuis un snapshot non chiffré.
- faq/stockage/items/Comment déplacer un volume vers une autre AZ ou Région ? : La copie directe de volume (Volume Clones) reste limitée à la même AZ. Un volume Multi-AZ peut basculer vers son AZ de secours, mais il faut un snapshot pour convertir un volume existant.
- faq/stockage/items/Comment récupérer un snapshot supprimé ? : Recycle Bin protège aussi les volumes EBS, de 1 à 7 jours : la fiche pourrait l'ajouter.
- faq/stockage/items/Comment réduire le coût d'EFS ? : La classe Archive exige le débit Elastic.
- faq/stockage/items/DataSync, Storage Gateway ou Transfer Family ? : FSx File Gateway, une des variantes de Storage Gateway, est fermé aux nouveaux clients depuis le 28 octobre 2024 ; la fiche ne le cite pas.
- faq/stockage/items/EFS régional ou One Zone ? : Le prix plus bas de One Zone est prouvé par un billet AWS, pas par la page de tarifs.
- faq/stockage/items/Peut-on attacher un volume EBS à plusieurs instances ? : Les volumes Multi-AZ (gp3 et io2) existent désormais : on peut les attacher à une seconde instance dans l'AZ de secours, mais elle ne peut ni lire ni écrire avant la bascule. Multi-Attach y est exclu ; la fiche reste donc exacte pour un accès simultané.
- faq/stockage/items/Pourquoi un volume restauré est-il lent au début ? : Autre option payante : Provisioned Rate for Volume Initialization, de 100 à 300 MiB/s.
- faq/stockage/items/Quand payer pour io2 Block Express ? : Les volumes Multi-AZ (gp3 et io2) existent désormais : 99,999 % vaut pour un io2 dans une seule AZ, contre 99,99999999 % pour un io2 Multi-AZ.
- faq/stockage/numbers/La durabilité d'un volume io2. : Les volumes Multi-AZ (gp3 et io2) existent désormais : 99,999 % est la durabilité d'un io2 dans une seule AZ, un io2 Multi-AZ est conçu pour 99,99999999 % (https://aws.amazon.com/ebs/multi-az/). La page io2 garde le chiffre de la fiche sans réserve ; préciser « dans une AZ » serait utile.
- faq/stockage/numbers/La performance de base de gp3, avec 125 Mio/s, incluse dans le prix. : Vrai pour gp3 seulement : la variante gp3a (Adaptive Volumes) facture IOPS et débit à part.
- faq/stockage/numbers/Le passage par défaut des fichiers EFS vers IA, puis vers Archive. : La phrase AWS sur les 30 jours contient une coquille (« fclass or 30 days »). Les 30 et 90 jours comptent chacun depuis le dernier accès en Standard, ils ne s'additionnent pas.
- faq/stockage/objects/Data Lifecycle Manager : Les politiques par défaut visent toute la Région sans étiquette ; la fiche décrit les politiques personnalisées.
- faq/stockage/objects/DataSync location : La copie des seuls changements est le réglage par défaut ; une tâche peut aussi tout copier.
- faq/stockage/objects/EBS Snapshots Archive : AWS écrit « jusqu'à 75 % » : « environ 75 % » est légèrement plus fort.
- faq/stockage/objects/EFS access point : L'obligation pour Lambda se déduit de l'API : l'ARN d'un access point est le seul moyen de désigner le système de fichiers.
- faq/stockage/objects/EFS replication : Le chiffre d'AWS est 15 minutes, comme dans la question d4-38 : il serait plus utile que « quelques minutes ».
- faq/stockage/objects/Fast Snapshot Restore : Le tarif est horaire, compté à la minute avec un minimum d'une heure. Au-delà de 64 000 IOPS ou 1 000 Mio/s, AWS conseille quand même d'initialiser le volume. Il existe aussi un débit d'initialisation réglable, de 100 à 300 Mio/s.
- faq/stockage/objects/FSx for Lustre : Le débit atteint aujourd'hui plusieurs To par seconde ; « centaines de Go par seconde » reste un indice juste.
- faq/stockage/objects/FSx for NetApp ONTAP : « Le seul FSx » en iSCSI se déduit du tableau des protocoles de https://aws.amazon.com/fsx/when-to-choose-fsx/, où iSCSI n'apparaît qu'une fois ; aucune phrase d'AWS ne le dit mot pour mot.
- faq/stockage/objects/gp3 volume : Un type plus récent, gp3a, facture seulement les données stockées ; il n'inclut pas d'IOPS de base.
- faq/stockage/objects/io2 Block Express volume : AWS propose maintenant io2a : mêmes performances et durabilité, mais seul le stockage utilisé est facturé. AWS le conseille à la place d'io2, sauf pour un volume multi-AZ : à ajouter à la fiche.
- faq/stockage/objects/Mount target EFS : Un système One Zone n'a qu'un seul mount target, dans son AZ : « un par AZ » vaut pour la version Regional.
- faq/stockage/objects/S3 File Gateway : Le rafraîchissement peut être automatique (TTL) ou lancé par RefreshCache. Athena et Lambda ne sont pas nommés par la preuve, qui parle d'un accès direct dans S3.
- faq/stockage/objects/st1 et sc1 volumes : « Une base de données n'a rien à y faire » vaut pour une base transactionnelle : AWS cite les entrepôts de données parmi les usages de st1.
- faq/stockage/objects/Storage virtual machine (SVM) : « payé une fois » est déduit du partage de la capacité entre SVM ; aucune phrase d'AWS ne le dit mot pour mot. Le nombre de SVM est plafonné selon le débit.
