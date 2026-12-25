# Relecture du 2026-12-25

76 textes relus, 4 lots sur 4.

## Problèmes avec preuve retrouvée (6)

### faq/dynamodb/items/Comment restaurer une table effacée par erreur ?

- **Constat** (misleading) : `a` : une fois la table supprimée, on ne choisit plus un instant dans la fenêtre de 35 jours. On restaure la sauvegarde système créée à la suppression, gardée 35 jours, qui ne contient que l'état juste avant la suppression.
- **Correction proposée** : « Si la restauration à un instant précis était activée, DynamoDB garde 35 jours une sauvegarde système, prise juste avant la suppression. Tu la restaures dans une nouvelle table. » Même correction en anglais.
- **Preuve** : « Once a table with point-in-time recovery enabled is deleted, you can use system backup to restore that table to a single point in time. » https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/PointInTimeRecovery_Howitworks.html
- **Preuve** : « DynamoDB automatically creates a backup snapshot called a system backup and retains it for 35 days (at no additional cost). » https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/PointInTimeRecovery_Howitworks.html
- **À contrôler aussi** (effacée + 35 jours) : rien

### faq/dynamodb/items/ElastiCache ou MemoryDB ?

- **Constat** (outdated) : Champ a : réduire ElastiCache à « un cache devant une base » n'est plus vrai. Avec la durabilité, il sert aussi de stockage persistant, et AWS le recommande plutôt que MemoryDB pour les nouvelles charges.
- **Correction proposée** : Écrire « ElastiCache : un cache devant une base, et aussi un stockage durable avec Valkey sur des nœuds ; AWS le recommande pour une nouvelle charge. MemoryDB : […] », et de même en anglais.
- **Preuve** : « With durability, ElastiCache now supports both caching and use cases that require a persistent data store with zero data loss. » https://aws.amazon.com/memorydb/faqs/
- **Preuve** : « We recommend using ElastiCache for new workloads. » https://aws.amazon.com/memorydb/faqs/
- **Preuve** : « MemoryDB can be used as a high-performance primary database for your microservices applications » https://docs.aws.amazon.com/memorydb/latest/devguide/what-is-memorydb.html
- **Preuve** : « MemoryDB also stores data durably across multiple Availability Zones (AZs) using a Multi-AZ transactional log » https://docs.aws.amazon.com/memorydb/latest/devguide/what-is-memorydb.html
- **À contrôler aussi** (ElastiCache + MemoryDB + cache) : d1-50 ; e4-24 ; e4-27 ; faq/dynamodb/objects/MemoryDB cluster
- **Remarque** : La fiche « ElastiCache peut-il garder les données durablement ? » du même lot dit déjà que oui. La partie MemoryDB est juste.

### faq/dynamodb/items/Valkey, Redis OSS ou Memcached ?

- **Constat** (misleading) : Champ a : « Memcached : […] sans réplication des données » est faux pour ElastiCache Serverless for Memcached, qui réplique les données sur plusieurs AZ. Ce n'est vrai que pour un cluster Memcached à base de nœuds.
- **Correction proposée** : Écrire « Memcached : cache simple, multithread, sans réplication des données sur des nœuds (le mode serverless réplique entre AZ) », et de même en anglais.
- **Preuve** : « Now you can get up to 99.99 percent availability SLA and data replication across multiple Availability Zones. » https://aws.amazon.com/blogs/aws/amazon-elasticache-serverless-for-redis-and-memcached-now-generally-available/
- **Preuve** : « ElastiCache Serverless caches automatically replicate data across multiple availability zones » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/RegionsAndAZs.html
- **Preuve** : « Because node-based clusters do not support replication, a node failure will always result in some data loss from your cluster. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/disaster-recovery-resiliency.html
- **Preuve** : « Since Memcached is multithreaded, it can make use of multiple processing cores. » https://aws.amazon.com/elasticache/redis-vs-memcached/
- **À contrôler aussi** (Memcached + réplication) : rien
- **Remarque** : Le reste de la fiche est juste ; la formule reste le bon réflexe d'examen pour un cluster à base de nœuds.

### faq/dynamodb/numbers/Le maximum d'un cluster ElastiCache en cluster mode activé, avec 5 réplicas par shard.

- **Constat** (wrong) : `what` : un cluster ElastiCache est limité à 500 nœuds. 500 shards supposent donc zéro réplica ; avec 5 réplicas par shard, le maximum est de 83 shards.
- **Correction proposée** : Remplacer « avec 5 réplicas par shard » par « sans réplica ; 83 shards avec 5 réplicas chacun ». Même correction en anglais.
- **Preuve** : « For example, you can choose to configure a 500 node cluster that ranges between 83 shards (one primary and 5 replicas per shard) and 500 shards (single primary and no replicas). » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Shards.html
- **À contrôler aussi** (500 shards + 5 réplicas) : faq/dynamodb/items/ElastiCache : cluster mode activé ou non ?

### faq/dynamodb/objects/MemoryDB cluster

- **Constat** (outdated) : Champ more : « ElastiCache est un cache devant une base ; MemoryDB peut être la base elle-même » est périmé. ElastiCache for Valkey a maintenant une durabilité par journal Multi-AZ, et AWS le recommande pour les nouveaux projets, même durables.
- **Correction proposée** : Écrire : « ElastiCache sert d'abord de cache ; depuis Valkey 9.0, en nœuds, il peut aussi être durable, et AWS le conseille pour un nouveau projet. À l'examen, Redis durable désigne encore souvent MemoryDB. » Même nuance à porter dans la question d1-50 (a_retenir).
- **Preuve** : « This capability enables you to use ElastiCache for both caching and data store workloads with microsecond read latency. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/durability.html
- **Preuve** : « We recommend using ElastiCache for new workloads. With durability, ElastiCache now supports both caching and use cases that require a persistent data store with zero data loss. » https://aws.amazon.com/memorydb/faqs/
- **Preuve** : « which enables you to achieve microsecond read and single-digit millisecond write latency and high throughput. » https://docs.aws.amazon.com/memorydb/latest/devguide/what-is-memorydb.html
- **Preuve** : « For Valkey 9.0+ clusters with durability enabled, replication is mediated through the Multi-AZ transactional log rather than direct primary-to-replica streaming. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Replication.html
- **À contrôler aussi** (ElastiCache + MemoryDB + durable) : d1-50 ; e4-27 ; faq/dynamodb/items/ElastiCache ou MemoryDB ?

### faq/dynamodb/objects/Replication group ElastiCache

- **Constat** (misleading) : Champ more : « Memcached n'a rien de tout cela » et « haute disponibilité mène à Valkey ou Redis OSS » sont trop absolus. ElastiCache Serverless accepte Memcached, et tous ses caches sont Multi-AZ avec réplication automatique.
- **Correction proposée** : Écrire : « Un cluster Memcached en nœuds n'a rien de tout cela (seul Serverless le réplique) ». Au passage, ajouter « par défaut » à « La copie est asynchrone » : Valkey propose aussi une durabilité synchrone, sans perte.
- **Preuve** : « All ElastiCache Serverless caches run Multi-AZ. » https://aws.amazon.com/elasticache/faqs/
- **Preuve** : « ElastiCache Serverless is compatible with Valkey 7.2 and later, Memcached 1.6.22 and later, and Redis OSS 7.1. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html
- **Preuve** : « Because the data is updated on the replica nodes asynchronously, there may be some data loss due to latency in updating the replica nodes. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Replication.html
- **Preuve** : « With synchronous writes, no acknowledged data is lost during failover. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Replication.html
- **À contrôler aussi** (Memcached + haute disponibilité) : rien

## À vérifier (0)


## Remarques sur des textes validés (20)

- faq/dynamodb/items/À la demande ou provisionné ? : Le trafic imprévisible est cité par AWS parmi les cas du mode à la demande ; le cas du trafic nouveau n'est pas prouvé par la citation. AWS recommande désormais ce mode par défaut pour la plupart des charges (capacity-mode.html).
- faq/dynamodb/items/À quoi servent les DynamoDB Streams ? : La notification est prouvée. Alimenter un index ou un cache n'est couvert que par « perform many other actions ».
- faq/dynamodb/items/Comment analyser une table sans la ralentir ? : L'export vers S3 exige d'activer PITR sur la table, ce que la fiche ne dit pas.
- faq/dynamodb/items/Comment donner accès à un autre compte ? : « son compte » (« its account ») est ambigu : le rôle se crée dans le compte propriétaire de la table, pas dans l'autre compte.
- faq/dynamodb/items/ElastiCache : cluster mode activé ou non ? : 500 est un maximum obtenu par relèvement de quota, avec Valkey 7.2 ou Redis OSS 5.0.6 au moins, et sans réplica.
- faq/dynamodb/items/ElastiCache peut-il garder les données durablement ? : Il faut Valkey 9.0 ou plus récent ; en asynchrone, jusqu'à 10 secondes d'écritures peuvent être perdues.
- faq/dynamodb/items/Le TTL supprime-t-il à l'heure exacte ? : Avec une table globale, la suppression répliquée consomme de la capacité d'écriture répliquée dans les autres Régions (page TTL).
- faq/dynamodb/items/Quand choisir DocumentDB ? : La préférence pour DynamoDB est un conseil : AWS présente aussi DocumentDB comme « serverless » dans sa FAQ, et la compatibilité MongoDB n'est pas totale.
- faq/dynamodb/objects/ElastiCache Serverless cache : AWS écrit « peut coûter moins cher », pas « souvent » : même à charge constante, Serverless gagne si la mémoire des nœuds est peu remplie.
- faq/dynamodb/objects/Global secondary index (GSI) : Cohérente avec la question liée d1-85.
- faq/dynamodb/objects/Global table : En cohérence forte, la troisième Région peut être un simple témoin, qui n'accepte ni lecture ni écriture.
- faq/dynamodb/objects/Neptune cluster : La ressemblance avec Aurora est déduite de la description du volume de cluster ; la page de Neptune ne nomme pas Aurora.
- faq/dynamodb/objects/On-demand backup : Preuve indirecte pour « sans AWS Backup, elle reste dans le même compte et la même Région » : AWS ne présente la copie qu'avec AWS Backup. La restauration native peut, elle, créer la table dans une autre Région.
- faq/dynamodb/objects/On-demand mode : Le provisionné n'est moins cher que si la capacité est bien utilisée : AWS situe le seuil vers 35 % d'utilisation.
- faq/dynamodb/objects/Partition key : Ces plafonds sont des unités : lectures fortes de 4 Ko (le double en lecture à terme) et écritures de 1 Ko. Préchauffer la table ou laisser DynamoDB scinder une partition aide si la charge touche plusieurs clés.
- faq/dynamodb/objects/Point-in-time recovery : La liste qui suit la phrase citée sur la table restaurée nomme les politiques d'auto scaling, les alarmes CloudWatch, les étiquettes et le TTL. PITR est désactivé par défaut : « il ne l'est pas toujours » est vague.
- faq/dynamodb/objects/Provisioned mode : La capacité réservée ne vaut que pour la classe de table Standard.
- faq/dynamodb/objects/Time to Live (TTL) : Sans frais vaut pour la table elle-même. Sur une table globale, chaque suppression répliquée consomme de la capacité d'écriture, facturée dans la Région de destination (page global-tables-mrec).
- faq/dynamodb/objects/Timestream for InfluxDB : Pas de citation pour la compression des mesures ni pour le conseil CloudWatch ou Managed Prometheus. La fiche décrit InfluxDB 2 ; InfluxDB 3 se déploie en cluster et AWS le vise pour les nouveaux projets.
- faq/dynamodb/objects/Transaction : Une table globale à cohérence forte (MRSC) refuse les API de transaction ; la fiche Global table le dit.
