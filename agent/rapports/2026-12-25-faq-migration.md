# Relecture du 2026-12-25

60 textes relus, 3 lots sur 3.

## Problèmes avec preuve retrouvée (11)

### faq/migration/architectures/Serveurs déplacés tels quels

- **Constat** (translation) : traduction.flow : « Bascule » est traduit par « Failover ». Dans MGN, l'étape s'appelle « Cutover » (comme dans le champ what) ; « failover » désigne la reprise après sinistre, donc un autre service (DRS).
- **Correction proposée** : Remplacer « Failover » par « Cutover » dans traduction.flow.
- **Preuve** : « The instance in AWS that your source server migrates to. » https://docs.aws.amazon.com/mgn/latest/ug/what-is-mgn.html
- **Preuve** : « The cutover migrates your source servers to the cutover instances on AWS. » https://docs.aws.amazon.com/mgn/latest/ug/launch-cutover.html
- **Preuve** : « MGN performs continuous block-level replication of your source servers » https://docs.aws.amazon.com/mgn/latest/ug/what-is-mgn.html
- **Preuve** : « The subnet that MGN uses as a staging area for data replicated from your source servers » https://docs.aws.amazon.com/mgn/latest/ug/what-is-mgn.html
- **Preuve** : « An instance that you launch in AWS to verify that a source server functions properly before cutover. » https://docs.aws.amazon.com/mgn/latest/ug/what-is-mgn.html
- **Preuve** : « making rehosting a fast first step toward modernization » https://docs.aws.amazon.com/mgn/latest/ug/what-is-mgn.html
- **À contrôler aussi** (MGN + Failover) : rien
- **Remarque** : Le français est juste.

### faq/migration/items/Comment migrer une base avec peu d'arrêt ?

- **Constat** (misleading) : Dans `a`, « DMS copie tout » est faux : une tâche DMS crée les tables et clés primaires et copie les données, mais pas les index secondaires, les clés étrangères ni les comptes utilisateurs.
- **Correction proposée** : Remplacer « DMS copie tout » par « DMS copie les données existantes » et « DMS copies everything » par « DMS copies the existing data ».
- **Preuve** : « AWS DMS doesn't automatically create secondary indexes, foreign keys, user accounts, and so on, in the target database. » https://docs.aws.amazon.com/dms/latest/userguide/CHAP_BestPractices.html
- **Preuve** : « it doesn't create any other objects that aren't required to efficiently migrate the data from the source. » https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Troubleshooting.html
- **Preuve** : « The task migrates existing data and then updates the target database based on changes to the source database. » https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Task.CDC.html
- **Preuve** : « the target database will remain synchronized with the source, allowing you to switch over to the target database at a convenient time. » https://aws.amazon.com/dms/features/
- **Preuve** : « the first step is to convert the source schema and code to match that of the target database. » https://aws.amazon.com/dms/features/
- **À contrôler aussi** (DMS + copie tout) : rien
- **Remarque** : Les migrations homogènes de données de DMS copient, elles, les objets secondaires, mais la réponse décrit le cas général.

### faq/migration/items/Qu'est-ce que le strangler fig ?

- **Constat** (misleading) : Dans `a`, « Chaque étape reste réversible » est faux : la réversibilité exige un plan de retour pour chaque service et le maintien du monolithe. La dernière étape retire l'ancienne fonction.
- **Correction proposée** : Remplacer la dernière phrase par « Garde l'ancienne version et un plan de retour jusqu'au retrait. » et l'anglais par « Keep the old version and a rollback plan until it is retired. »
- **Preuve** : « Requires a rollback plan for each refactored service to revert to the old way of doing things quickly and safely if things go wrong. » https://docs.aws.amazon.com/prescriptive-guidance/latest/modernization-decomposing-monoliths/strangler-fig.html
- **Preuve** : « Retire the old functionality from the monolith as traffic is redirected away from the legacy monolith to the modernized service. » https://docs.aws.amazon.com/prescriptive-guidance/latest/modernization-decomposing-monoliths/strangler-fig.html
- **Preuve** : « In the strangler fig pattern, you replace specific functionality with a new service or application, one component at a time. » https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/strangler-fig.html
- **À contrôler aussi** (strangler + réversible) : rien

### faq/migration/items/Quand garder une application sur site ?

- **Constat** (misleading) : Champ a (et sa traduction) : une application « qui va bientôt disparaître » est donnée comme cas de retain, alors qu'AWS classe dans retire les applications à arrêter ou à archiver. À l'examen, ce raccourci fait choisir la mauvaise stratégie.
- **Correction proposée** : Remplacer « Si elle va bientôt disparaître, dépend d'un matériel » par « Si elle n'est pas prête à migrer, dépend d'un matériel » (EN : « If it is not ready to migrate »).
- **Preuve** : « This is the migration strategy for the applications that you want to decommission or archive. » https://docs.aws.amazon.com/prescriptive-guidance/latest/large-migration-guide/migration-strategies.html
- **Preuve** : « You might choose to retain an application that is dependent on specialized hardware that does not have a cloud equivalent, such as machines in a manufacturing plant. » https://docs.aws.amazon.com/prescriptive-guidance/latest/large-migration-guide/migration-strategies.html
- **À contrôler aussi** (retain + disparaître) : rien
- **Remarque** : La latence locale n'est pas citée par AWS parmi les cas de retain ; Outposts ou Local Zones peuvent aussi y répondre.

### faq/migration/numbers/La réplication gratuite de chaque serveur avec MGN.

- **Constat** (misleading) : Dans `what`, la réplication est dite gratuite. AWS n'offre pendant 90 jours que les frais du service MGN : les instances EC2 et volumes EBS créés pour répliquer sont facturés.
- **Correction proposée** : Remplacer `what` par « Le service MGN sans frais pour chaque serveur, hors EC2 et EBS. » et l'anglais par « MGN service at no charge for each server, excluding EC2 and EBS. »
- **Preuve** : « MGN can be used free of MGN service charge, for 2,160 hours, which is 90 days when used continuously. » https://docs.aws.amazon.com/mgn/latest/ug/migration_at_scale.html
- **Preuve** : « Resources that are provisioned in the replication and migration processes, such as EC2, Amazon EBS volumes, and FSx for ONTAP storage, incur charges according to your account rates. » https://docs.aws.amazon.com/mgn/latest/ug/migration_at_scale.html
- **À contrôler aussi** (MGN + gratuit) : faq/migration/objects/VM Import/Export

### faq/migration/objects/AWS Transform

- **Constat** (wrong) : Champ more : « Une personne valide à chaque étape » est faux. AWS demande une validation sur les décisions importantes (plan, code, mise en production) et propose un mode autonome, sans surveillance, pour .NET.
- **Correction proposée** : Écrire « Une personne valide les décisions importantes, comme le plan » (EN : « A person validates the important decisions, such as the plan »).
- **Preuve** : « The Visual Studio IDE experience offers autonomous and interactive modes to control the degree of interactivity during transformation. » https://docs.aws.amazon.com/transform/latest/userguide/dotnet-bp-transform-modes.html
- **Preuve** : « AWS Transform for .NET accelerates modernization of Windows-based .NET Framework applications to cross-platform .NET for Linux environments. » https://aws.amazon.com/transform/faq/
- **Preuve** : « Automatically refactors COBOL-based mainframe workloads into modern, cloud-optimized Java applications. » https://docs.aws.amazon.com/transform/latest/userguide/transform-app-mainframe.html
- **Preuve** : « AI-driven network migration that translates your source network configuration into a production-ready Amazon VPC architecture » https://docs.aws.amazon.com/transform/latest/userguide/transform-app-vmware.html
- **À contrôler aussi** (Transform + valide à chaque étape) : rien
- **Remarque** : Le service couvre aussi Hyper-V, les serveurs physiques et des transformations sur mesure ; la liste de la fiche n'est pas exclusive.

### faq/migration/objects/Discovery agent

- **Constat** (outdated) : Champ more : « dépendances entre serveurs » ne distingue plus l'agent du collecteur sans agent, car celui-ci a un module réseau qui découvre ces dépendances. Le collecteur ne lit plus seulement vCenter.
- **Correction proposée** : Écrire : « Le collecteur sans agent lit VMware vCenter et, avec un module, les connexions entre serveurs » et « les processus de chaque serveur, ou des serveurs physiques, mènent à l'agent ».
- **Preuve** : « The Network Data Collection module makes it possible for you to discover dependencies among servers in your on-premises data center. » https://docs.aws.amazon.com/application-discovery/latest/userguide/agentless-collector-gs-network-data-collection.html
- **Preuve** : « Agents capture system configuration, system performance, running processes, and details of the network connections between systems. » https://docs.aws.amazon.com/application-discovery/latest/userguide/discovery-agent.html
- **Preuve** : « AWS Application Discovery Service is no longer open to new customers. » https://docs.aws.amazon.com/application-discovery/latest/userguide/discovery-agent.html
- **À contrôler aussi** (collecteur + dépendances entre serveurs + agent) : rien
- **Remarque** : La page d'accueil d'Application Discovery Service dit encore que le collecteur ne voit pas les connexions réseau : AWS se contredit, mais la page du module est la plus précise. Le service s'arrête le 31 mars 2027.

### faq/migration/objects/Endpoint DMS

- **Constat** (wrong) : Champ more : « La source ou la cible peut aussi être S3, Kinesis, DynamoDB ou OpenSearch » est faux pour la source. Seul S3 est dans la liste des sources ; Kinesis, DynamoDB et OpenSearch ne sont que des cibles.
- **Correction proposée** : Écrire « La cible peut aussi être S3, Kinesis, DynamoDB ou OpenSearch ; S3 peut aussi être une source » (EN : « The target can also be S3, Kinesis, DynamoDB or OpenSearch; S3 can also be a source »).
- **Preuve** : « Amazon RDS instance databases, Amazon Redshift, Amazon Redshift Serverless, Amazon DynamoDB, Amazon S3, Amazon OpenSearch Service » https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Introduction.Targets.html
- **Preuve** : « Amazon RDS instance databases, and Amazon Simple Storage Service (Amazon S3) » https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Introduction.Sources.html
- **Preuve** : « The only requirement to use AWS DMS is that one of your endpoints must be on an AWS service. » https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Introduction.html
- **À contrôler aussi** (DMS + source + Kinesis) : rien

### faq/migration/objects/Tâche DataSync

- **Constat** (misleading) : more : « On règle le débit par heure » laisse croire à un calendrier de débit intégré. DataSync n'a qu'un plafond par tâche ou par exécution, modifiable en cours de route ; le débit par plage horaire est une fonction de Storage Gateway.
- **Correction proposée** : « On fixe un débit maximal, modifiable pendant le transfert, et on planifie la tâche hors des heures de bureau. » Anglais : « You set a maximum bandwidth, which you can change during the transfer, and schedule the task outside office hours. »
- **Preuve** : « You can configure network bandwidth limits for your AWS DataSync task and each of its executions. » https://docs.aws.amazon.com/datasync/latest/userguide/configure-bandwidth.html
- **Preuve** : « You can modify the bandwidth limit for a running or queued task execution. » https://docs.aws.amazon.com/datasync/latest/userguide/configure-bandwidth.html
- **Preuve** : « You schedule bandwidth throttling by defining one or more bandwidth-rate-limit intervals. » https://docs.aws.amazon.com/storagegateway/latest/tgw/MaintenanceUpdateBandwidth-common.html
- **Preuve** : « Configure DataSync to make an initial copy of your entire dataset, and schedule subsequent incremental transfers of changing data until the final cut-over from on-premises to AWS. » https://aws.amazon.com/datasync/faqs/
- **Preuve** : « AWS DataSync copies file and folder timestamps and POSIX permissions, including user ID, group ID, and permissions. » https://aws.amazon.com/datasync/faqs/
- **Preuve** : « AWS DataSync uses checksum verification to verify the integrity of the data that you copy between locations » https://docs.aws.amazon.com/datasync/latest/userguide/configure-data-verification-options.html
- **Preuve** : « subsequently use the File Gateway configuration of AWS Storage Gateway to retain access to the migrated data » https://aws.amazon.com/datasync/faqs/
- **À contrôler aussi** (DataSync + débit + heure) : d4-34
- **Remarque** : AWS ne nie pas explicitement un réglage horaire : la documentation ne décrit qu'une valeur unique (BytesPerSecond), modifiable. Un script planifié peut la changer selon l'heure.

### faq/migration/objects/Test puis cutover

- **Constat** (misleading) : Champ more : « Finalize arrête la copie et la facturation » est trop large. Finalize supprime les ressources de réplication, mais l'instance de cutover, et ses volumes, continuent d'être facturés.
- **Correction proposée** : Écrire « Finalize arrête la copie et ses coûts » (EN : « "Finalize" stops the copy and its costs »).
- **Preuve** : « Launched Test or Cutover instances will NOT be terminated. » https://docs.aws.amazon.com/mgn/latest/APIReference/API_FinalizeCutover.html
- **Preuve** : « You will also incur charges for resources that are provisioned when you launch test or cutover instances, such as compute (Amazon EC2) and storage (Amazon EBS) resources » https://aws.amazon.com/application-migration-service/pricing/
- **Preuve** : « Test the launch of test instances at least two weeks before the actual cutover. » https://docs.aws.amazon.com/mgn/latest/ug/best_practices_mgn.html
- **À contrôler aussi** (Finalize + facturation) : rien

### faq/migration/objects/Transfer Family server

- **Constat** (wrong) : what : « en SFTP, FTPS ou AS2, vers S3 ou EFS » est faux pour AS2, qui n'accepte pas EFS comme stockage.
- **Correction proposée** : « La réception de fichiers en SFTP ou FTPS vers S3 ou EFS, ou en AS2 vers S3 seulement. » Anglais : « Receiving files over SFTP or FTPS to S3 or EFS, or over AS2 to S3 only. »
- **Preuve** : « User authentication, logical directories, custom banners, and Amazon EFS as a storage backend are not supported for AS2. » https://aws.amazon.com/aws-transfer-family/faqs/
- **Preuve** : « access your EFS file systems from Windows, macOS, and Linux environments using SFTP, FTPS, and FTP clients » https://docs.aws.amazon.com/efs/latest/ug/using-aws-transfer-integration.html
- **Preuve** : « import the host key for your on-premises server to the SFTP-enabled server » https://docs.aws.amazon.com/transfer/latest/userguide/configuring-servers-change-host-key.html
- **Preuve** : « You can use a custom domain that you have registered for your server hostname when you work with AWS Transfer Family. » https://docs.aws.amazon.com/transfer/latest/userguide/requirements-dns.html
- **Preuve** : « you can securely enable third parties such as your vendors, partners, or customers access to your files over the supported protocols » https://docs.aws.amazon.com/efs/latest/ug/using-aws-transfer-integration.html
- **Preuve** : « This information can be accessed using the HeadObject operation on the S3 object inside your Lambda function. » https://docs.aws.amazon.com/transfer/latest/userguide/transfer-file.html
- **À contrôler aussi** (AS2 + EFS) : faq/stockage/items/Quels protocoles gère Transfer Family ? ; faq/stockage/objects/Serveur Transfer Family

## À vérifier (1)

### faq/migration/objects/Application dependency map

- **Constat** (sans preuve) : Champ more : aucune page AWS trouvée ne dit que 30 ms entre serveur web et base rendent l'application inutilisable. AWS dit au contraire que la tolérance à la latence dépend de chaque dépendance.
- **Correction proposée** : Écrire « peut rendre l'application très lente » au lieu de « rend l'application inutilisable ».
- **Preuve** : « you identify any application-to-server dependencies and define the rules that will be used to determine which servers should be moved together, as a move group » https://docs.aws.amazon.com/prescriptive-guidance/latest/large-migration-portfolio-playbook/wave-planning.html
- **Preuve** : « The discovery tool keeps 30 days of data, so plan collection to include month-end or other regular peaks. » https://docs.aws.amazon.com/transform/latest/userguide/transform-vmware-discover-source-data.html

## Remarques sur des textes validés (29)

- faq/migration/architectures/Oracle vers Aurora PostgreSQL : La CDC n'est pas en temps réel : la cible peut avoir quelques minutes de retard, à rattraper avant la bascule.
- faq/migration/architectures/Remplacer un monolithe peu à peu : AWS demande un plan de retour pour chaque service : le retour facile se prépare, surtout pour les données.
- faq/migration/items/Par quoi commencer ? : « Ce qui communique » est un raccourci : AWS exclut des groupes les services partagés comme Active Directory.
- faq/migration/items/Que faire d'un parc VMware ? : La réplication sans agent de MGN depuis vCenter prend fin le 15 décembre 2027 ; la fiche n'en parle pas.
- faq/migration/items/Que faire des licences Oracle ou SQL Server ? : Preuve indirecte : AWS qualifie PostgreSQL de libre, pas Aurora, qui est un service compatible PostgreSQL. « Compatible PostgreSQL, sans licence commerciale » serait plus exact.
- faq/migration/items/Que fait AWS Transform ? : La liste n'est plus complète : AWS Transform couvre aussi SQL Server, Hyper-V, les serveurs physiques et des transformations de code sur mesure.
- faq/migration/items/Que prévoir pour le jour du cutover ? : Le responsable de la décision n'est prouvé qu'indirectement (réunion go/no-go du guide de gouvernance des grandes migrations).
- faq/migration/items/Rehost, replatform ou refactor ? : Replatform peut aussi demander beaucoup de changements ou viser des conteneurs ; « peu » reste l'usage courant.
- faq/migration/numbers/Le quota de réplication simultanée de MGN, que l'on peut relever. : Le quota vaut par Région. Le service s'appelle désormais AWS Transform MGN.
- faq/migration/numbers/Le transfert de 100 To à 1 Gbit/s. : Calcul à plein débit : 9,26 jours, 10 avec un peu de marge.
- faq/migration/numbers/Les fichiers par exécution d'une tâche DataSync en mode Basic, vers AWS. : Objets et répertoires comptent aussi dans ce quota. Entre services AWS, il est de 25 millions.
- faq/migration/numbers/Les instances de réplication DMS par compte, un quota que l'on peut relever. : Le tableau AWS indique « Each supported Region: 60, Adjustable: Yes » : le quota vaut par compte et par Région.
- faq/migration/objects/7 Rs : Relocate couvre aussi le déplacement d'instances ou d'objets, comme une base RDS, vers un autre VPC, compte ou Région : VMware n'est qu'un exemple.
- faq/migration/objects/Anti-corruption layer : Si la couche est placée dans le monolithe, comme dans la question e4-16, l'ancien code reçoit une petite addition ; ce sont les appelants qui ne changent pas. Le moment exact du retrait est la migration du dernier appelant.
- faq/migration/objects/Change data capture (CDC) : AWS ne garantit pas la latence de CDC : elle peut atteindre plusieurs minutes, donc vérifier le retard avant de couper.
- faq/migration/objects/Data Transfer Terminal : La fiche ne dit pas que le service est réservé aux clients Enterprise Support, condition toujours en vigueur (what-is-dtt.html) et rappelée par la question d4-04 : à ajouter. Les destinations ne se limitent pas à S3. « Peu nombreux » : la FAQ donne une courte liste de villes, sans employer ce mot.
- faq/migration/objects/Façade strangler fig : Le retour n'est facile que s'il est préparé : AWS demande un plan de retour pour chaque service, et les données écrites dans la nouvelle base doivent être synchronisées. AWS parle de perturbation réduite, pas d'absence d'arrêt.
- faq/migration/objects/Full load : L'envoi physique par Snowball Edge est fermé aux nouveaux clients : AWS les oriente vers DataSync ou Data Transfer Terminal. La combinaison avec CDC est admise mais sa preuve est faible.
- faq/migration/objects/Launch template MGN : Le modèle commun est le modèle de lancement par défaut de MGN : un même EC2 launch template ne peut pas servir à plusieurs serveurs. Tant que le right-sizing est actif, il écrase le type choisi dans le modèle. Le rôle IAM n'a pas de citation propre.
- faq/migration/objects/Microservice extraction : Pas de page AWS trouvée qui dise de commencer par ce qui « change souvent » (AWS cite seulement le rythme de livraison parmi les critères), ni que la base est « le plus dur ». Conseils d'usage, non contredits.
- faq/migration/objects/Migration Evaluator : « Ne déplace rien et ne suit pas le projet » se déduit de sa description, sans phrase AWS explicite. AWS Transform propose désormais des évaluations de coût en libre-service. La page indiquée dans doc ne cite pas Migration Evaluator.
- faq/migration/objects/Migration wave : « Sans risque » est un raccourci : AWS parle de faible complexité et d'environnements de test.
- faq/migration/objects/Post-launch action : Retirer les outils VMware demande une action personnalisée, pas une action toute faite.
- faq/migration/objects/Replication instance DMS : Multi-AZ aide la réplication continue. Pendant une charge complète, une bascule fait échouer la tâche, à relancer pour les tables restantes.
- faq/migration/objects/Replication server MGN : Le serveur source doit aussi joindre l'API MGN en 443. Le service s'appelle maintenant AWS Transform MGN.
- faq/migration/objects/S3 multipart et Transfer Acceleration : « Il ne sert à rien à côté d'elle » est plus absolu qu'AWS, qui parle d'un gain croissant avec la distance et contourne l'accélération si elle n'apporte rien : « presque rien » serait plus exact.
- faq/migration/objects/Schema Conversion : L'exclusivité vaut pour DMS Schema Conversion. L'outil à installer, AWS SCT, sait aussi copier un schéma entre moteurs identiques.
- faq/migration/objects/Source server MGN : Le service s'appelle maintenant AWS Transform MGN. La réplication sans agent existe encore, avec une fin de support le 15 décembre 2027.
- faq/migration/objects/VM Import/Export : AWS exige l'arrêt avant l'export ; le garder arrêté ensuite se déduit de l'absence de suivi des changements.
