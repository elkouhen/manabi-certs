# Relecture du 2026-12-26

71 textes relus, 3 lots sur 3.

## Problèmes avec preuve retrouvée (9)

### faq/analytique/architectures/Data lake gouverné

- **Constat** (misleading) : `what` : « valables pour tous les moteurs » est trop large. Ces droits ne s'appliquent que dans les moteurs intégrés à Lake Formation, et le support varie selon le moteur et le format de table.
- **Correction proposée** : Écrire « valables pour les moteurs intégrés à Lake Formation » (en anglais : « valid for engines integrated with Lake Formation »).
- **Preuve** : « You can use fine-grained controls to access data secured by Lake Formation within Amazon Redshift Spectrum, Athena, AWS Glue ETL, and Amazon EMR for Apache Spark. » https://docs.aws.amazon.com/lake-formation/latest/dg/what-is-lake-formation.html
- **Preuve** : « AWS Glue 5.0 or higher supports fine-grained access control via Lake Formation only for Apache Hive and Apache Iceberg tables. » https://docs.aws.amazon.com/lake-formation/latest/dg/data-filtering-notes.html
- **Preuve** : « You can define security policies that restrict access to data at the database, table, column, row, and cell levels. » https://docs.aws.amazon.com/lake-formation/latest/dg/what-is-lake-formation.html
- **À contrôler aussi** (Lake Formation + tous les moteurs) : rien

### faq/analytique/intro

- **Constat** (misleading) : Champ `intro` : « Chaque service couvre une étape de cette chaîne » est faux. Redshift reçoit, range et interroge ; Firehose reçoit et transforme ; AWS précise que beaucoup de ces services se recoupent.
- **Correction proposée** : Remplacer par « Chaque service couvre une ou plusieurs étapes de cette chaîne. » / « Each service covers one or more steps of this chain. »
- **Preuve** : « For example, Amazon Athena, Amazon Redshift, and Amazon EMR can all run SQL on data in Amazon S3, and AWS Glue, Amazon EMR, and Athena can all run Apache Spark. » https://docs.aws.amazon.com/decision-guides/latest/decision-guides/analytics-on-aws-how-to-choose.html
- **Preuve** : « Ingest and replicate data: Amazon Redshift, AWS Glue, Amazon Kinesis Data Streams, Amazon Managed Streaming for Apache Kafka, and Amazon Data Firehose. » https://docs.aws.amazon.com/decision-guides/latest/decision-guides/analytics-on-aws-how-to-choose.html
- **Preuve** : « It can capture, transform, and load streaming data into Amazon S3, Amazon Redshift, Amazon OpenSearch Service » https://aws.amazon.com/firehose/faqs/
- **À contrôler aussi** (service + une étape) : d4-31 ; faq/sagemaker/objects/SageMaker Pipelines

### faq/analytique/objects/Athena federated query

- **Constat** (outdated) : `what` : « grâce à un connecteur Lambda » n'est plus toujours vrai. Depuis le 21 avril 2026, certains nouveaux connecteurs passent par Glue Data Catalog, sans fonction Lambda dans le compte.
- **Correction proposée** : Écrire « grâce à un connecteur, souvent une fonction Lambda » (en anglais : « through a connector, often a Lambda function »).
- **Preuve** : « Starting April 21, 2026, certain newly created connectors are automatically registered as Glue Data Catalogs and do not use a Lambda function in your AWS account » https://docs.aws.amazon.com/athena/latest/ug/federated-queries.html
- **Preuve** : « you can use Athena Federated Query to query the data in place » https://docs.aws.amazon.com/athena/latest/ug/federated-queries.html
- **À contrôler aussi** (Athena + connecteur + Lambda) : rien

### faq/analytique/objects/Clean Rooms collaboration

- **Constat** (misleading) : `more` : « Personne ne voit de lignes brutes » n'est vrai qu'avec une règle d'agrégation. Une règle de liste rend, elle, des lignes individuelles des clients communs.
- **Correction proposée** : Écrire « Avec cette règle, personne ne voit de lignes brutes » (en anglais : « With this rule, nobody sees raw rows »).
- **Preuve** : « a list analysis rule outputs row-level lists of an overlap » https://docs.aws.amazon.com/clean-rooms/latest/userguide/analysis-rules-list.html
- **Preuve** : « analyze and collaborate on your collective datasets to gain new insights without revealing underlying data to one another » https://docs.aws.amazon.com/clean-rooms/latest/userguide/what-is.html
- **Preuve** : « This form requires that each row aggregates at least X distinct values of a choice from your configured table » https://docs.aws.amazon.com/clean-rooms/latest/userguide/analysis-rules-aggregation.html
- **À contrôler aussi** (Clean Rooms + lignes brutes) : rien

### faq/analytique/objects/EMR cluster

- **Constat** (misleading) : `more` : « les perdre ne perd rien » est faux. Un nœud task perdu emporte ses calculs et données de shuffle, et depuis EMR 6.x le processus maître de l'application peut y tourner par défaut : le job peut échouer.
- **Correction proposée** : Écrire « les perdre ne perd aucune donnée HDFS, seulement du calcul à refaire » (en anglais : « losing them loses no HDFS data, only work to redo »).
- **Preuve** : « The application primary processes can run on both core and task nodes by default. » https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-master-core-task-nodes.html
- **Preuve** : « This prevents recomputation of lost shuffle data, helping to lower cost and improve job performance. » https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-managed-scaling.html
- **Preuve** : « Task nodes don't run the Data Node daemon, nor do they store data in HDFS. » https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-master-core-task-nodes.html
- **Preuve** : « Core nodes run the Data Node daemon to coordinate data storage as part of the Hadoop Distributed File System (HDFS). » https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-master-core-task-nodes.html
- **À contrôler aussi** (task + Spot + perd rien) : rien

### faq/analytique/objects/EMR Serverless application

- **Constat** (misleading) : `more` : « Glue ajoute, lui, le catalogue » laisse croire qu'EMR Serverless n'y a pas droit. Ses jobs Spark et Hive peuvent utiliser le Glue Data Catalog comme metastore.
- **Correction proposée** : Écrire « Glue ajoute, lui, les bookmarks ; les deux peuvent utiliser le Glue Data Catalog » (en anglais : « Glue, for its part, adds bookmarks; both can use the Glue Data Catalog »).
- **Preuve** : « You can configure your Spark and Hive jobs to use the AWS Glue Data Catalog as its metastore. » https://docs.aws.amazon.com/emr/latest/EMR-Serverless-UserGuide/metastore-config.html
- **Preuve** : « you don’t have to configure, optimize, secure, or operate clusters to run applications with these frameworks » https://docs.aws.amazon.com/emr/latest/EMR-Serverless-UserGuide/emr-serverless.html
- **Preuve** : « keeps workers initialized and ready to respond in seconds » https://docs.aws.amazon.com/emr/latest/EMR-Serverless-UserGuide/emr-serverless.html
- **Preuve** : « if you use EC2 Spot Instances, Amazon EMR on EC2 and Amazon EMR on EKS will continue to be more cost effective » https://aws.amazon.com/emr/faqs/
- **À contrôler aussi** (EMR Serverless + Glue + catalogue) : rien

### faq/analytique/objects/Flux Data Firehose

- **Constat** (wrong) : « more » : « Il ne garde rien » est faux. Firehose conserve les données jusqu'à 24 heures quand la livraison échoue, puis elles sont perdues.
- **Correction proposée** : Remplacer « Il ne garde rien et ne se relit pas » par « Il ne garde les données que 24 heures au plus, si la livraison échoue, et ne se relit pas ». Même correction en anglais.
- **Preuve** : « The maximum data storage time of Amazon Data Firehose is 24 hours. » https://docs.aws.amazon.com/firehose/latest/dev/retry.html
- **Preuve** : « For DirectPut Firehose streams, Firehose retains the records for 24 hours. » https://docs.aws.amazon.com/firehose/latest/dev/troubleshooting.html
- **Preuve** : « With Amazon Data Firehose, you don't need to write applications or manage resources. » https://docs.aws.amazon.com/firehose/latest/dev/what-is-this-service.html
- **Preuve** : « Amazon Data Firehose buffers incoming streaming data to a certain size or for a certain period of time before delivering it to destinations. » https://docs.aws.amazon.com/firehose/latest/dev/what-is-this-service.html
- **Preuve** : « Amazon Data Firehose allows you to compress your data before delivering it to Amazon S3. » https://aws.amazon.com/firehose/faqs/
- **Preuve** : « Amazon Data Firehose can convert the format of your input data from JSON to Apache Parquet or Apache ORC before storing the data in Amazon S3. » https://docs.aws.amazon.com/firehose/latest/dev/record-format-conversion.html
- **À contrôler aussi** (Firehose + ne garde rien) : rien

### faq/analytique/objects/Managed Service for Apache Flink

- **Constat** (wrong) : « more » : « Il garde un état en mémoire » est faux. Sur ce service, l'état est stocké dans RocksDB, qui travaille sur disque, et ce choix n'est pas modifiable.
- **Correction proposée** : Remplacer « Il garde un état en mémoire » par « Il garde un état entre les messages », et « It keeps state in memory » par « It keeps state between messages ».
- **Preuve** : « the state of an application is stored in RocksDB, an embedded key/value store that keeps its working state on disk » https://docs.aws.amazon.com/managed-flink/latest/java/troubleshooting-checkpoints.html
- **Preuve** : « Calling setStateBackend to set a different backend has no effect. » https://docs.aws.amazon.com/managed-flink/latest/java/reference-flink-settings.title.html
- **Preuve** : « When a checkpoint is taken the state is also uploaded to Amazon S3 » https://docs.aws.amazon.com/managed-flink/latest/java/troubleshooting-checkpoints.html
- **À contrôler aussi** (Flink + état en mémoire) : rien

### faq/analytique/objects/MSK cluster

- **Constat** (misleading) : « more » : « L'accès se contrôle par IAM, mTLS ou SASL/SCRAM » vaut pour MSK Provisioned seulement. La fiche présente aussi le mode serverless, qui impose IAM.
- **Correction proposée** : Écrire « L'accès se contrôle par IAM, mTLS ou SASL/SCRAM avec des brokers dédiés, par IAM uniquement en serverless ». Même ajout en anglais.
- **Preuve** : « MSK Serverless requires IAM access control for all clusters. » https://docs.aws.amazon.com/msk/latest/developerguide/serverless.html
- **Preuve** : « Alternatively, you can use TLS or SASL/SCRAM to authenticate clients, and Apache Kafka ACLs to allow or deny actions. » https://docs.aws.amazon.com/msk/latest/developerguide/kafka_apis_iam.html
- **Preuve** : « existing applications, tooling, and plugins from partners and the Apache Kafka community are supported without requiring changes to application code » https://docs.aws.amazon.com/msk/latest/developerguide/what-is-msk.html
- **Preuve** : « In MSK Serverless, MSK manages the broker nodes used to handle your traffic » https://docs.aws.amazon.com/msk/latest/developerguide/what-is-msk.html
- **Preuve** : « reliably replicate data across Amazon MSK clusters in different or the same AWS Region » https://docs.aws.amazon.com/msk/latest/developerguide/msk-replicator.html
- **À contrôler aussi** (MSK Serverless + SCRAM) : rien
- **Remarque** : La question d1-51 est juste : elle associe MSK Serverless à IAM.

## À vérifier (0)


## Remarques sur des textes validés (31)

- faq/analytique/items/AppFlow ou Glue ? : Glue Studio crée aussi des jobs sans écrire de code : le critère « code » seul ne départage pas les deux services.
- faq/analytique/items/Comment garder l'ordre dans Kinesis ? : Vrai avec les clés de partition gérées par l'utilisateur (par défaut) et une lecture directe du flux ; les files Kinesis et la répartition gérée par le service ne garantissent pas l'ordre.
- faq/analytique/items/Kinesis Data Streams ou Data Firehose ? : Nouveauté : Data Streams livre aussi lui-même vers S3 ou des tables Iceberg, sans transformation. La fiche ne dit pas le contraire.
- faq/analytique/items/OpenSearch : domaine ou serverless ? : On garde des limites de capacité (OCU) à fixer en serverless.
- faq/analytique/items/Redshift Serverless ou provisionné ? : Redshift Serverless propose aussi des réservations de capacité pour les charges stables (« Save more by reserving capacity for steady workloads ») : la remise d'engagement n'est plus propre au provisionné. La fiche ne dit pas le contraire.
- faq/analytique/numbers/L'écriture maximale d'un shard Kinesis, ou 1 000 enregistrements par seconde. : La référence d'API PutRecord annonce 10 MiB par seconde et par shard ; le guide, la FAQ et les tarifs gardent 1 Mo/s. Le chiffre de 10 MiB est ailleurs la taille maximale d'un enregistrement, absorbée par une rafale temporaire.
- faq/analytique/numbers/La conservation des snapshots automatiques de Redshift. : Vaut pour RA3 et RG ; sur les autres types de nœuds, 0 désactive les snapshots automatiques. Le défaut est 1 jour.
- faq/analytique/numbers/La durée maximale par défaut d'un job Glue 5.0 ; 48 heures jusqu'à la version 4.0. : La règle des 8 heures vaut aussi pour les versions après 5.0.
- faq/analytique/numbers/Le quota Amazon MSK par compte, que l'on peut relever. : Même quota de 90 pour les brokers Standard et Express, comptés dans deux tableaux séparés.
- faq/analytique/numbers/Les consommateurs enregistrés par flux ; 50 en mode On-demand Advantage. : Les nouvelles files (queues) de Kinesis comptent aussi dans cette limite.
- faq/analytique/objects/AppFlow flow : Aucune annonce de fermeture d'AppFlow aux nouveaux clients trouvée.
- faq/analytique/objects/Enhanced fan-out : En mode On-demand Advantage, l'enhanced fan-out n'a plus de surcoût par rapport à la lecture classique (« There is no additional charge for using Enhanced Fan-Out ») ; la lecture reste facturée au Go. « Il est payant » reste vrai en modes provisionné et On-demand Standard.
- faq/analytique/objects/Glue crawler : Le lancement à l'arrivée d'un fichier passe par EventBridge et un workflow Glue : le mode « événements S3 » du crawler, lui, lit la file SQS selon l'horaire. Partition projection ne sert qu'à Athena (Redshift Spectrum et EMR l'ignorent). « Gratuit » n'a pas de phrase AWS explicite.
- faq/analytique/objects/Glue Data Catalog : À l'intérieur de ce Data Catalog unique, on peut désormais créer plusieurs catalogues (API CreateCatalog : Redshift, S3 Tables, sources fédérées). La phrase reprend la documentation, mais « un seul » peut tromper sur ce point.
- faq/analytique/objects/Glue Data Quality ruleset : 1 000 est un exemple de seuil choisi par l'auteur, pas une limite AWS.
- faq/analytique/objects/Glue job : Facturation à la seconde avec un minimum d'une minute. AWS conseille de migrer les jobs Python shell vers des options plus récentes, sans les arrêter (seul Python 3.6 est en fin de vie).
- faq/analytique/objects/Glue job bookmark : Les bookmarks ne marchent pas avec les jobs Python shell.
- faq/analytique/objects/Kinesis Client Library (KCL) : AWS admet des machines en plus comme secours. Depuis KCL 3.x, les métadonnées tiennent dans trois tables DynamoDB par défaut, dont la table des baux.
- faq/analytique/objects/MSK Connect connector : L'exemple Debezium MySQL ne marche pas avec l'ajustement automatique : AWS demande le mode provisionné avec un seul worker.
- faq/analytique/objects/On-demand stream : Le mode On-demand Advantage (novembre 2025) nuance « stable = provisionné » : AWS le conseille aussi pour un débit constant proche de son engagement minimal, avec beaucoup de lecteurs ou de flux. Avec l'enhanced fan-out ou une longue rétention, il peut coûter moins cher que le provisionné.
- faq/analytique/objects/OpenSearch domain : Preuve faible : je n'ai trouvé aucune page AWS qui chiffre « coûte bien moins cher » ni qui dise que ce n'est pas la source de vérité. Ce sont des conseils d'architecture plausibles, rien ne les contredit.
- faq/analytique/objects/OpenSearch Serverless collection : Les collections NextGen descendent à 0 OCU après 10 minutes sans trafic ; la fiche limite bien son avertissement aux collections classiques. Le coût d'Aurora pgvector n'est pas prouvé par une page AWS.
- faq/analytique/objects/Partition projection : Athena pour Spark n'en profite pas non plus. AWS confirme que la lecture du catalogue ralentit, sans dire qu'elle dépasse la durée de la requête.
- faq/analytique/objects/Quick Sight SPICE : La suite s'appelle maintenant « Quick » : l'adresse à jour de la page est docs.aws.amazon.com/quick/latest/userguide/spice.html.
- faq/analytique/objects/Redshift cluster : Nouveau depuis mai 2026 : les nœuds RG (Graviton) offrent aussi le stockage séparé et Multi-AZ. La fiche ne dit pas que RA3 est seul.
- faq/analytique/objects/Redshift data sharing : Entre Régions, le transfert de données est payant.
- faq/analytique/objects/Redshift Serverless workgroup : L'unité exacte de la limite est le RPU-heure. Preuve faible pour « coûte souvent moins » : AWS compare la réservation au cluster à la demande, et Serverless a aussi ses réservations (jusqu'à 24 % de remise).
- faq/analytique/objects/Redshift Spectrum : Un metastore Hive est aussi possible. Nouveau : les clusters RG lisent S3 avec leur propre moteur, sans Spectrum ; Redshift Serverless facture ces lectures en RPU.
- faq/analytique/objects/Shard Kinesis : Si une seule clé sature le shard, le découper ne suffit pas : une clé reste dans un seul shard. Il faut alors changer la clé, que la fiche cite en premier.
- faq/analytique/objects/Table Apache Iceberg : « Le fait seul » se lit comme « automatiquement », pas comme une exclusivité. Pour un effacement total, il faut aussi expirer les snapshots, comme le rappelle la question d1-32.
- faq/analytique/objects/UltraWarm et cold storage : Nouveau : un stockage tiède modifiable existe avec les instances OI2 (OpenSearch 3.3 ou plus) ; il est distinct d'UltraWarm, qui reste en lecture seule.
