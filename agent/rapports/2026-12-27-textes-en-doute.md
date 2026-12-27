# Textes en doute ou jamais relus

## Lot aws


16 textes relus, 1 lots sur 1.

### Problèmes avec preuve retrouvée (3)

### faq/agents/objects/Token vault

- **Constat** (misleading) : Champ more : « Le jeton n'est remis qu'à l'agent et à l'utilisateur concernés » laisse croire que l'utilisateur reçoit le jeton. Le coffre le remet à l'agent, qui agit pour cet utilisateur. Le renouvellement est prouvé, mais seulement si le fournisseur donne un refresh token.
- **Correction proposée** : Remplacer « Le jeton d'un utilisateur n'est remis qu'à l'agent et à l'utilisateur concernés. » par « Le jeton d'un utilisateur n'est remis qu'à l'agent autorisé, et seulement quand l'agent agit pour cet utilisateur. » Remplacer « car le jeton est renouvelé. » par « car le jeton est renouvelé si le fournisseur donne un refresh token. » EN : remplacer « A user's token is only given to the agent and the user concerned. » par « A user's token is only given to the authorized agent, and only when the agent acts for that user. » Remplacer « because the token is renewed. » par « because the token is renewed if the provider gives a refresh token. »
- **Preuve** : « For user-specific credentials such as OAuth 2.0 tokens, agents are restricted to accessing them solely on behalf of the associated user » https://aws.amazon.com/blogs/security/securing-ai-agents-with-amazon-bedrock-agentcore-identity/
- **Preuve** : « AgentCore automatically stores and uses refresh tokens when available from OAuth2 providers, reducing the frequency of user reauthorization prompts. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/identity-authentication.html
- **Preuve** : « Don't store sensitive information such as API keys, secrets, or credentials in system prompts. » https://aws.amazon.com/blogs/security/designing-for-the-inevitable-system-prompt-leakage-and-mitigations-in-generative-ai-applications/
- **À contrôler aussi** (jeton + agent et à l'utilisateur) : rien

### faq/detection/objects/Home Region Security Hub

- **Constat** (misleading) : Champ what : la home Region ne réunit pas les findings « de toutes les autres » Régions, mais ceux des Régions liées que l'on a choisies, où Security Hub CSPM est actif. Le reste est prouvé, dont la règle EventBridge unique et Config dans chaque Région.
- **Correction proposée** : Remplacer « La Région qui réunit les findings de toutes les autres. » par « La Région qui réunit les findings des Régions que tu lui as liées. » EN : remplacer « The Region that gathers findings from all the others. » par « The Region that gathers findings from the Regions you linked to it. »
- **Preuve** : « When you enable cross-Region aggregation, you choose to specify one or more linked Regions if you wish. » https://docs.aws.amazon.com/securityhub/latest/userguide/finding-aggregation-enable.html
- **Preuve** : « Security Hub CSPM only aggregates data from Regions where an account has Security Hub CSPM enabled. » https://docs.aws.amazon.com/securityhub/latest/userguide/finding-aggregation.html
- **Preuve** : « AWS Config must be enabled for your account in each AWS Region where Security Hub CSPM is enabled. » https://docs.aws.amazon.com/securityhub/latest/userguide/securityhub-setup-prereqs.html
- **Preuve** : « In an aggregation Region, the event feed includes events for findings from the aggregation Region and the linked Regions. » https://docs.aws.amazon.com/securityhub/latest/userguide/securityhub-cwe-integration-types.html
- **À contrôler aussi** (home Region + toutes les autres) : rien

### faq/elb/objects/Security policy

- **Constat** (misleading) : Champ more : « Une politique récente refuse TLS 1.0 et 1.1 » est faux pour ELBSecurityPolicy-TLS13-1-0-PQ-2025-09, politique de 2025 qui accepte encore TLS 1.0 et 1.1. C'est la version minimale écrite dans le nom qui compte, pas la date.
- **Correction proposée** : Remplacer « Une politique récente refuse TLS 1.0 et 1.1. » par « Une politique TLS13-1-2 refuse TLS 1.0 et 1.1 ; une politique TLS13-1-0, même récente, les accepte encore. » EN : remplacer « A recent policy refuses TLS 1.0 and 1.1. » par « A TLS13-1-2 policy refuses TLS 1.0 and 1.1; a TLS13-1-0 policy, even a recent one, still accepts them. »
- **Preuve** : « ELBSecurityPolicy-TLS13-1-0-PQ-2025-09 Yes Yes Yes Yes » https://docs.aws.amazon.com/elasticloadbalancing/latest/application/describe-ssl-policies.html
- **À contrôler aussi** (politique récente + TLS 1.0) : rien

### À vérifier (1)

### faq/migration/objects/Application dependency map

- **Constat** (sans preuve) : chiffres sans preuve : 30
- **Correction proposée** : aucune
- **Preuve** : « Four weeks should be enough. However, for batch applications that run only once a quarter, you'll need to plan accordingly » https://docs.aws.amazon.com/prescriptive-guidance/latest/migration-retiring-applications/faq.html
- **Preuve** : « Port number to which the data/request is to be sent » https://docs.aws.amazon.com/application-discovery/latest/userguide/discovery-agent.html
- **Preuve** : « Failing to identify dependencies that are latency sensitive can introduce performance issues that result in unacceptable response times or transaction times. » https://docs.aws.amazon.com/prescriptive-guidance/latest/migration-microsoft-workloads-aws/windows-environment-discovery.html
- **Preuve** : « In a wave plan, you group similar applications together, accounting for infrastructure and application dependencies (such as a shared database), the priority of the applications, similarity of application architecture, and business functionality. » https://docs.aws.amazon.com/prescriptive-guidance/latest/large-migration-portfolio-playbook/wave-planning.html
- **Preuve** : « Understanding these server dependencies helps you plan how to group together the needed resources to support an application for migration to AWS. » https://docs.aws.amazon.com/migrationhub/latest/ug/network-diagram.html
- **Preuve** : « Server connections are visually mapped for you in the network diagram, which you can modify to organize your server inventory into groups for application migration. » https://docs.aws.amazon.com/migrationhub/latest/ug/network-diagram.html
- **Remarque** : 30 ms est un exemple de l'auteur, pas un seuil AWS. Les quatre semaines viennent d'un guide AWS sur le retrait d'applications.

### Remarques sur des textes validés (5)

- faq/elb/numbers/La charge utile maximale d'une REST ou HTTP API, hors streaming de réponse. : Le streaming de réponse n'existe que pour les REST API, et il ne lève la limite que pour la réponse.
- faq/hybride/numbers/Les routes annoncées par le site sur une private ou transit VIF, réglable jusqu'à 1 000. : La limite vaut 100 pour IPv4 et 100 pour IPv6, séparément.
- faq/migration/numbers/Le service MGN sans frais pour chaque serveur, hors EC2 et EBS utilisés pour la copie. : Les instances de test et de bascule sont facturées aussi. Le passage 2 parle de ces instances, pas de la copie.
- faq/step-functions/objects/Distributed Map : L'ordre de grandeur « des millions » n'est pas écrit sur la page state-map-distributed.
- faq/systems-manager/numbers/Le débit de lecture par défaut de Parameter Store ; 10 000 pour GetParameter en débit élevé, payant. : Les 40 par seconde sont partagés entre GetParameter, GetParameters et GetParametersByPath.

## Lot gcp


4 textes relus, 1 lots sur 1.

### Problèmes avec preuve retrouvée (1)

### faq/gcp-nosql/objects/Memorystore for Valkey

- **Constat** (misleading) : Champ more : « la plupart des applications Redis s'y connectent sans changement » est trompeur, car la fiche conseille Valkey pour découper le cache, et ce mode cluster exige un client compatible cluster. Valkey est aussi un fork du code de Redis, pas sa « suite ».
- **Correction proposée** : Remplacer « Valkey est la suite libre de Redis : la plupart des applications Redis s'y connectent sans changement. En mode cluster, les données sont réparties en fragments, que l'on ajoute quand la charge monte. » par « Valkey est un projet libre issu du code de Redis, et les bibliothèques clientes Redis fonctionnent avec Valkey. En mode cluster, il faut un client compatible cluster : les données sont réparties en fragments, que l'on ajoute quand la charge monte. » EN : remplacer « Valkey is the open source successor of Redis: most Redis applications connect to it without changes. In cluster mode, data is split into shards, which you add as the load rises. » par « Valkey is an open source project forked from the Redis code, and Redis client libraries work with Valkey. In cluster mode, you need a cluster-aware client: data is split into shards, which you add as the load rises. »
- **Preuve** : « To migrate to a Cluster Mode Enabled instance, you must use a cluster aware client » https://docs.cloud.google.com/memorystore/docs/valkey/cluster-mode-enabled-and-disabled
- **Preuve** : « Valkey is a high-performance, open-source project fork of the Redis codebase. » https://docs.cloud.google.com/memorystore/docs/memcached/deprecation/migrate-to-valkey
- **Preuve** : « This ensures that all existing Redis client libraries and commands work seamlessly. » https://docs.cloud.google.com/memorystore/docs/memcached/deprecation/migrate-to-valkey
- **Preuve** : « you must provision enough shards to serve the keyspace of your entire application. » https://docs.cloud.google.com/memorystore/docs/valkey/product-overview
- **À contrôler aussi** (Valkey + sans changement) : rien
- **Remarque** : Deux pages Google se contredisent sur les commandes : « all existing Redis client libraries and commands work seamlessly » (https://docs.cloud.google.com/memorystore/docs/memcached/deprecation/migrate-to-valkey) et « supports a subset of the total Valkey command library » (https://docs.cloud.google.com/memorystore/docs/valkey/product-overview).

### À vérifier (2)

### faq/gcp-sec/items/Comment changer un mot de passe de base sans arrêt ?

- **Constat** (sans preuve) : Champ a : aucune page Google Cloud trouvée ne décrit la méthode des deux utilisateurs. Google recommande de créer un nouveau secret sans invalider l'ancien, de déployer la nouvelle version, puis de désactiver et détruire l'ancienne.
- **Correction proposée** : Remplacer toute la réponse par « Crée un nouveau secret dans la base sans invalider l'ancien, ajoute une version dans Secret Manager, puis déploie la version. Désactive ensuite l'ancienne version, vérifie, et détruis-la. » EN : « Create a new secret in the database without invalidating the old one, add a version in Secret Manager, then roll the version out. Next, disable the old version, check, and destroy it. »
- **Preuve** : « Ensure that this doesn't invalidate existing secrets so that existing workloads are not affected. » https://docs.cloud.google.com/secret-manager/docs/rotation-recommendations
- **Preuve** : « Disable the old secret version in Secret Manager and verify that applications don't break » https://docs.cloud.google.com/secret-manager/docs/rotation-recommendations
- **Remarque** : La rotation automatique des secrets Cloud SQL ne gère qu'un jeu d'identifiants et peut causer une courte coupure : https://docs.cloud.google.com/secret-manager/regional-secrets/autorotation-of-cloudsql-secrets-rs

### faq/gcp-vpc/numbers/Une connexion TCP inactive est coupée après ce délai, non réglable.

- **Constat** (sans preuve) : chiffres sans preuve : 10
- **Correction proposée** : aucune
- **Preuve** : « VPC networks automatically drop idle TCP connections after ten minutes. » https://docs.cloud.google.com/vpc/docs/quota
- **Preuve** : « You can't change this limit, but you can use TCP keepalives to prevent connections to instances from becoming idle. » https://docs.cloud.google.com/vpc/docs/quota

### Remarques sur des textes validés (0)



## Lot q


2 textes relus, 1 lots sur 1.

### Problèmes avec preuve retrouvée (2)

### d1-47

- **Constat** (wrong_explanation) : Le champ takeaway dit « Les images expirent dans les 24 heures » sans le point de départ. AWS compte ces 24 heures à partir du moment où l'image remplit les critères de la politique ; ici, une image sans étiquette reste d'abord trois jours. La clé d reste juste.
- **Correction proposée** : Remplacer « Les images expirent dans les 24 heures. » par « Une image expire dans les 24 heures après avoir rempli les critères. », et « Images expire within 24 hours. » par « An image expires within 24 hours after it meets the criteria. »
- **Preuve** : « you should expect that images become expired within 24 hours after they meet the expiration criteria » https://docs.aws.amazon.com/AmazonECR/latest/userguide/LifecyclePolicies.html
- **Preuve** : « With countType = imageCountMoreThan, images are sorted from youngest to oldest based on pushed_at_time and then all images greater than the specified count are expired or archived. » https://docs.aws.amazon.com/AmazonECR/latest/userguide/LifecyclePolicies.html
- **Preuve** : « With countType = sinceImagePushed, all images whose pushed_at_time is older than the specified number of days based on countNumber are expired or archived. » https://docs.aws.amazon.com/AmazonECR/latest/userguide/LifecyclePolicies.html
- **Preuve** : « A lifecycle policy contains one or more rules, and each rule defines an action for Amazon ECR. » https://docs.aws.amazon.com/AmazonECR/latest/userguide/LifecyclePolicies.html
- **Preuve** : « The following example creates a repository with a lifecycle policy. » https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-resource-ecr-repository.html
- **Preuve** : « You can prevent image tags from being overwritten by turning on tag immutability in a repository. » https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-tag-mutability.html
- **À contrôler aussi** (ECR + expirent + 24 heures) : rien
- **Remarque** : L'âge se compte depuis l'envoi de l'image, pas depuis la perte de son étiquette.
- **Réponse à l'aveugle** : d ; corrigé : d

### pe3-23

- **Constat** (wrong_explanation) : Le champ twist (français et anglais) parle d'un « bucket » sans dire lequel. Dans cette question, le bucket est un bucket de journaux, or Sensitive Data Protection inspecte Cloud Storage, BigQuery et Datastore, pas un bucket de journaux. La clé a et d reste juste.
- **Correction proposée** : Remplacer « un bucket à accès restreint » par « un bucket Cloud Storage à accès restreint », et « a bucket with restricted access » par « a Cloud Storage bucket with restricted access ».
- **Preuve** : « Each log view contains a filter that determines which log entries that are visible in the view. » https://docs.cloud.google.com/logging/docs/logs-views
- **Preuve** : « You can apply the negation operator to a data source, a log ID, or to a resource type. » https://docs.cloud.google.com/logging/docs/logs-views
- **Preuve** : « Sensitive Data Protection can detect and classify sensitive data stored in a Cloud Storage location, Datastore kind, or BigQuery table. » https://docs.cloud.google.com/sensitive-data-protection/docs/inspecting-storage
- **Preuve** : « A job trigger automates the creation of Sensitive Data Protection jobs on a periodic basis. » https://docs.cloud.google.com/sensitive-data-protection/docs/dlp-gcs
- **Preuve** : « Cloud Logging sinks route log entries from your Google Cloud project to destinations such as log buckets, Cloud Storage buckets, BigQuery datasets, or Pub/Sub topics » https://docs.cloud.google.com/logging/docs/export/configure_export_v2
- **À contrôler aussi** (Sensitive Data Protection + bucket + journaux) : rien
- **Remarque** : Lue comme un bucket Cloud Storage, la phrase est exacte : c'est une précision manquante. Aucune page trouvée ne dit en toutes lettres qu'un bucket de journaux est exclu ; cela se déduit de la liste des sources. Filtrer par nom du journal suppose que les entrées sensibles sont dans un journal à part ; sinon, un filtre flexible peut comparer d'autres champs.
- **Réponse à l'aveugle** : a,d ; corrigé : a,d

### À vérifier (0)


### Remarques sur des textes validés (0)



## Lot tcp


0 textes relus, 0 lots sur 1.

### Problèmes avec preuve retrouvée (0)


### À vérifier (0)


### Remarques sur des textes validés (0)



## Lot s1


4 textes relus, 1 lots sur 1.

### Problèmes avec preuve retrouvée (0)


### À vérifier (0)


### Remarques sur des textes validés (1)

- faq/elb/objects/Security policy : Colonnes du tableau : TLS 1.3, 1.2, 1.1, 1.0.

## Lot s2


2 textes relus, 1 lots sur 1.

### Problèmes avec preuve retrouvée (1)

### faq/gcp-sec/items/Comment changer un mot de passe de base sans arrêt ?

- **Constat** (misleading) : Champ a : il manque une étape de Google, retirer l'ancien accès de la base. Détruire la version dans Secret Manager n'invalide pas l'ancien mot de passe. « Secret dans la base » prête aussi à confusion avec un secret de Secret Manager.
- **Correction proposée** : Remplacer toute la réponse. FR : « Crée un nouvel accès à la base sans couper l'ancien, et déploie une nouvelle version du secret. Désactive l'ancienne version, vérifie les applications, retire l'ancien accès de la base, puis détruis l'ancienne version. » EN : « Create a new database credential without cutting off the old one, then roll out a new secret version. Disable the old version, check the apps, remove the old credential from the database, then destroy the old version. »
- **Preuve** : « Remove or unregister the old secret version from the external system. » https://docs.cloud.google.com/secret-manager/docs/rotation-recommendations
- **Preuve** : « Ensure that this doesn't invalidate existing secrets so that existing workloads are not affected. » https://docs.cloud.google.com/secret-manager/docs/rotation-recommendations
- **Preuve** : « Disable the old secret version in Secret Manager and verify that applications don't break » https://docs.cloud.google.com/secret-manager/docs/rotation-recommendations
- **Preuve** : « Obtain or create a new secret in the external system (for example, database, API provider). » https://docs.cloud.google.com/secret-manager/docs/rotation-recommendations
- **Preuve** : « Destroy the old secret version in Secret Manager » https://docs.cloud.google.com/secret-manager/docs/rotation-recommendations
- **À contrôler aussi** (Secret Manager + ancienne version + détruis) : rien
- **Remarque** : L'oubli vient de la correction proposée à la première relecture.

### À vérifier (0)


### Remarques sur des textes validés (1)

- faq/gcp-nosql/objects/Memorystore for Valkey : Selon product-overview, Memorystore for Valkey ne gère qu'une partie des commandes Valkey ; la fiche ne parle que des bibliothèques clientes.

## Lot s3


1 textes relus, 1 lots sur 1.

### Problèmes avec preuve retrouvée (0)


### À vérifier (0)


### Remarques sur des textes validés (1)

- d1-47 : L'âge se compte depuis l'envoi de l'image, pas depuis la perte de son étiquette. Seconde relecture par le même relecteur, qui connaissait déjà la clé : les réponses ne sont pas à l'aveugle.

## Lot s4


1 textes relus, 1 lots sur 1.

### Problèmes avec preuve retrouvée (0)


### À vérifier (0)


### Remarques sur des textes validés (1)

- pe3-23 : Filtrer par nom du journal suppose que les entrées sensibles sont dans un journal à part ; sinon, un filtre flexible peut comparer d'autres champs. Seconde relecture par le même relecteur, qui connaissait déjà la clé : les réponses ne sont pas à l'aveugle.

## Lot s8


1 textes relus, 1 lots sur 1.

### Problèmes avec preuve retrouvée (0)


### À vérifier (0)


### Remarques sur des textes validés (1)

- faq/gcp-sec/items/Comment changer un mot de passe de base sans arrêt ? : Les étapes suivent l'ordre de la page.
