# Relecture du 2026-12-25

63 textes relus, 3 lots sur 3.

## Problèmes avec preuve retrouvée (11)

### faq/conteneurs/items/À quoi sert un capacity provider ?

- **Constat** (outdated) : Champ a : la liste « Fargate, Fargate Spot ou un groupe Auto Scaling » est incomplète. ECS propose désormais aussi des capacity providers ECS Managed Instances, qu'AWS recommande pour la plupart des nouvelles charges.
- **Correction proposée** : Écrire : « Fargate, Fargate Spot, ECS Managed Instances ou un groupe Auto Scaling, avec une base et des poids. »
- **Preuve** : « Amazon ECS offers three types of capacity providers for your clusters: » https://docs.aws.amazon.com/AmazonECS/latest/developerguide/clusters.html
- **Preuve** : « A cluster can contain a mix of Amazon ECS Managed Instances capacity providers, Auto Scaling group capacity providers, and Fargate capacity providers. » https://docs.aws.amazon.com/AmazonECS/latest/developerguide/clusters.html
- **Preuve** : « The weight value is taken into consideration after the base value, if defined, is satisfied. » https://docs.aws.amazon.com/AmazonECS/latest/APIReference/API_CapacityProviderStrategyItem.html
- **À contrôler aussi** (capacity provider + Fargate Spot + groupe Auto Scaling) : rien

### faq/conteneurs/items/Qu'apporte EKS Auto Mode ?

- **Constat** (wrong) : Champ a : « Tu ne t'occupes que de tes applications » est faux. Le client garde aussi le VPC, la configuration du cluster et la mise à jour des add-ons qu'il installe.
- **Correction proposée** : Remplacer la dernière phrase par : « Tu gardes tes applications, le VPC et la configuration du cluster. »
- **Preuve** : « They also maintain control over VPC infrastructure and EKS cluster configuration. » https://docs.aws.amazon.com/eks/latest/userguide/automode.html
- **Preuve** : « Self-managed add-ons and controllers. » https://docs.aws.amazon.com/eks/latest/userguide/auto-upgrade.html
- **Preuve** : « customers retain responsibility for cluster version management » https://docs.aws.amazon.com/eks/latest/best-practices/automode.html
- **À contrôler aussi** (Auto Mode + que de tes applications) : rien

### faq/conteneurs/items/Que faire si les pods manquent d'adresses IP ?

- **Constat** (wrong) : Champ a : « passe le cluster en IPv6 » est impossible, car la famille d'adresses se choisit à la création du cluster. De plus, la délégation de préfixes augmente le nombre d'IP par nœud ; elle n'ajoute aucune adresse à un sous-réseau épuisé.
- **Correction proposée** : Écrire : « Trop peu d'IP par nœud : délégation de préfixes du VPC CNI. Sous-réseaux épuisés : plage secondaire au VPC, ou nouveau cluster en IPv6. »
- **Preuve** : « You can’t change the family after you create the cluster. » https://docs.aws.amazon.com/eks/latest/userguide/cni-ipv6.html
- **Preuve** : « You must create a new cluster and specify that you want to use the IPv6 family for that cluster. » https://docs.aws.amazon.com/eks/latest/userguide/cni-ipv6.html
- **Preuve** : « Use prefix mode if you are experiencing Pod density issue on the worker nodes. » https://docs.aws.amazon.com/eks/latest/best-practices/prefix-mode-linux.html
- **Preuve** : « If your subnet is very fragmented and has insufficient available IP addresses to create /28 prefixes, avoid using prefix mode. » https://docs.aws.amazon.com/eks/latest/best-practices/prefix-mode-linux.html
- **Preuve** : « adding non-routable Secondary CIDRs to the VPC and configuring the VPC CNI to use this additional IP space » https://docs.aws.amazon.com/eks/latest/best-practices/ip-opt.html
- **À contrôler aussi** (cluster + IPv6) : e1-14 ; faq/conteneurs/objects/VPC CNI

### faq/conteneurs/items/Quel stockage partagé pour des conteneurs ?

- **Constat** (wrong) : Champ a : « Un volume EBS sert à […] un seul pod à la fois » est faux sur EKS. Plusieurs pods d'un même nœud peuvent partager un volume EBS ; la limite habituelle (ReadWriteOnce) porte sur le nœud, pas sur le pod.
- **Correction proposée** : Remplacer la dernière phrase par : « Un volume EBS sert à une seule tâche ECS ou, en général, aux pods d'un seul nœud. »
- **Preuve** : « each node independently mounts its own local EBS device, and all pods on that node share the mount » https://aws.amazon.com/blogs/storage/enhancing-co-located-kubernetes-pod-data-access-with-amazon-ebs-node-local-volumes/
- **Preuve** : « Volume allows read/write by only one node at the same time. » https://aws.amazon.com/blogs/storage/persistent-storage-for-kubernetes/
- **Preuve** : « You can attach at most one Amazon EBS volume to each Amazon ECS task, and it must be a new volume. » https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ebs-volumes.html
- **Preuve** : « including Amazon EC2, Amazon ECS, Amazon EKS, AWS Lambda, and AWS Fargate » https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html
- **À contrôler aussi** (EBS + un seul pod) : rien

### faq/conteneurs/items/Tâche ou service ECS ?

- **Constat** (misleading) : Champ a : « derrière un load balancer » est présenté comme faisant partie d'un service ECS, alors que c'est facultatif. Un worker qui lit une file SQS est aussi un service, sans load balancer.
- **Correction proposée** : Écrire « au besoin derrière un load balancer » (en anglais : « optionally behind a load balancer »).
- **Preuve** : « You can also optionally run your service behind a load balancer. » https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ecs_services.html
- **Preuve** : « This helps maintain your desired number of tasks in the service. » https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ecs_services.html
- **Preuve** : « A standalone task is suitable for processes such as batch jobs that perform work and then stop. » https://docs.aws.amazon.com/AmazonECS/latest/developerguide/scheduling_tasks.html
- **À contrôler aussi** (Service + derrière un load balancer) : rien

### faq/conteneurs/objects/Capacity provider

- **Constat** (outdated) : Champ `what` : la liste « Fargate, Fargate Spot ou Auto Scaling group » est fermée et oublie ECS Managed Instances, que le champ `more` cite pourtant.
- **Correction proposée** : Écrire « La source de capacité ECS : Fargate, Fargate Spot, Auto Scaling group ou Managed Instances. » (idem en anglais).
- **Preuve** : « A cluster can contain a mix of Amazon ECS Managed Instances capacity providers, Auto Scaling group capacity providers, and Fargate capacity providers. » https://docs.aws.amazon.com/AmazonECS/latest/developerguide/clusters.html
- **Preuve** : « A capacity provider strategy can only contain Amazon ECS Managed Instances capacity providers, Auto Scaling group capacity providers, or Fargate capacity providers. » https://docs.aws.amazon.com/AmazonECS/latest/developerguide/clusters.html
- **Preuve** : « The base value designates how many tasks, at a minimum, to run on the specified capacity provider for each service. » https://docs.aws.amazon.com/AmazonECS/latest/APIReference/API_CapacityProviderStrategyItem.html
- **Preuve** : « Amazon ECS then manages the scale-in and scale-out actions based on the resource utilization that your tasks use. » https://docs.aws.amazon.com/AmazonECS/latest/developerguide/cluster-auto-scaling.html
- **À contrôler aussi** (Fargate Spot + Auto Scaling group + capacity provider) : faq/conteneurs/items/À quoi sert un capacity provider ?

### faq/conteneurs/objects/ECR replication rule

- **Constat** (outdated) : `more` dit que la règle « ne copie que les images envoyées après sa création ». C'est seulement le comportement par défaut : le rattrapage (replication backfill) copie désormais les images déjà présentes.
- **Correction proposée** : Remplacer par : « Par défaut, elle ne copie que les images envoyées après sa création ; pour les anciennes, lance un rattrapage (replication backfill). » Même correction en anglais.
- **Preuve** : « Amazon ECR supports both cross-Region and cross-account replication. » https://docs.aws.amazon.com/AmazonECR/latest/userguide/replication.html
- **Preuve** : « Replication backfill allows you to replicate images that you pushed before you configured replication. » https://docs.aws.amazon.com/AmazonECR/latest/userguide/replication-backfill.html
- **Preuve** : « To replicate preexisting images, use replication backfill. » https://docs.aws.amazon.com/AmazonECR/latest/userguide/replication.html
- **Preuve** : « For cross-account replication to occur, the destination account must configure a registry permissions policy to allow replication from the source registry to occur. » https://docs.aws.amazon.com/AmazonECR/latest/userguide/replication.html
- **Preuve** : « Repository settings aren't replicated by default, you can replicate the repository settings using repository creation templates. » https://docs.aws.amazon.com/AmazonECR/latest/userguide/replication.html
- **À contrôler aussi** (réplication + ECR + images envoyées après) : rien

### faq/conteneurs/objects/ECR repository

- **Constat** (wrong) : `what` appelle le dépôt (repository) « registre d'une image ». Chez AWS, le registre appartient au compte et contient les dépôts ; les deux ont des politiques différentes.
- **Correction proposée** : `what` : « Le dépôt d'une image dans le registre du compte, avec ses versions et sa politique d'accès. » En anglais : « The store for an image inside the account's registry, with its versions and access policy. »
- **Preuve** : « You can use your private registry to manage private image repositories consisting of Docker and Open Container Initiative (OCI) images and artifacts. » https://docs.aws.amazon.com/AmazonECR/latest/userguide/Registries.html
- **Preuve** : « Each AWS account is provided with a default private Amazon ECR registry. » https://docs.aws.amazon.com/AmazonECR/latest/userguide/Registries.html
- **Preuve** : « You can apply a repository policy that allows additional access to your repository. » https://docs.aws.amazon.com/AmazonECR/latest/userguide/repository-policies.html
- **Preuve** : « You can prevent image tags from being overwritten by turning on tag immutability in a repository. » https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-tag-mutability.html
- **Preuve** : « Amazon ECS tasks hosted on Fargate using platform version 1.4.0 or later require both Amazon ECR VPC endpoints and the Amazon S3 gateway endpoints. » https://docs.aws.amazon.com/AmazonECR/latest/userguide/vpc-endpoints.html
- **Preuve** : « The gateway endpoint is required because Amazon ECR uses Amazon S3 to store your image layers. » https://docs.aws.amazon.com/AmazonECR/latest/userguide/vpc-endpoints.html
- **À contrôler aussi** (registre d'une image) : rien
- **Remarque** : L'autre compte a aussi besoin d'une politique IAM avec ecr:GetAuthorizationToken. L'immuabilité accepte des exceptions par filtre.

### faq/conteneurs/objects/EKS add-on

- **Constat** (misleading) : `what` dit que le composant est « mis à jour par AWS », alors qu'EKS ne met pas un add-on à jour sans demande. Le champ `more` de la même fiche dit d'ailleurs le contraire.
- **Correction proposée** : `what` : « Un composant du cluster fourni et testé par AWS, comme CoreDNS, que tu mets à jour par l'API EKS. » Même correction en anglais.
- **Preuve** : « To update an add-on for an existing cluster, you must initiate the update. » https://docs.aws.amazon.com/eks/latest/userguide/updating-an-add-on.html
- **Preuve** : « Amazon EKS doesn’t automatically update an add-on when new versions are released or after you update your cluster to a new Kubernetes minor version. » https://docs.aws.amazon.com/eks/latest/userguide/updating-an-add-on.html
- **Preuve** : « All Amazon EKS add-ons include the latest security patches, bug fixes, and are validated by AWS to work with Amazon EKS. » https://docs.aws.amazon.com/eks/latest/userguide/eks-add-ons.html
- **Preuve** : « EKS Auto Mode includes Kubernetes and AWS cloud features as core components that would otherwise have to be managed as add-ons. » https://docs.aws.amazon.com/eks/latest/userguide/automode.html
- **Preuve** : « The Amazon EBS CSI plugin requires IAM permissions to make calls to AWS APIs on your behalf. » https://docs.aws.amazon.com/eks/latest/userguide/ebs-csi.html
- **À contrôler aussi** (add-on + mis à jour par AWS) : rien
- **Remarque** : En Auto Mode, ces fonctions sont intégrées au service et ne sont plus des add-ons ; un add-on ajouté en plus reste à mettre à jour soi-même.

### faq/conteneurs/objects/EKS Hybrid Nodes

- **Constat** (misleading) : Champ `more` : « rien ne peut être replanifié » est trop absolu. Seuls les nœuds coupés sont figés : si le cluster garde des nœuds joignables (autre site, cloud), EKS y replanifie les pods après environ cinq minutes.
- **Correction proposée** : Remplacer par « les pods continuent, mais rien ne peut être replanifié sur les nœuds coupés » (idem en anglais).
- **Preuve** : « new pods are scheduled on healthy nodes in the remaining zones » https://docs.aws.amazon.com/eks/latest/best-practices/hybrid-nodes-kubernetes-pod-failover.html
- **Preuve** : « pods running on those nodes before the network disconnection continue to run during the disconnection, assuming no other failures cause them to shut down » https://docs.aws.amazon.com/eks/latest/best-practices/hybrid-nodes-kubernetes-pod-failover.html
- **Preuve** : « EKS Hybrid Nodes must have a reliable connection between your on-premises environment and AWS. » https://docs.aws.amazon.com/eks/latest/userguide/hybrid-nodes-overview.html
- **À contrôler aussi** (Hybrid Nodes + replanifié) : rien
- **Remarque** : La question liée e1-12 est juste.

### faq/conteneurs/objects/Task definition

- **Constat** (outdated) : Champ `more` : « sinon deux tâches peuvent être différentes ». Par défaut, ECS fige désormais l'empreinte de l'image au début du déploiement : toutes les tâches d'un service tournent avec la même image, même avec « latest ». L'écart n'apparaît qu'entre deux déploiements ou entre tâches isolées.
- **Correction proposée** : Remplacer par « sinon deux déploiements de la même révision peuvent lancer des images différentes » (et corriger l'anglais de même).
- **Preuve** : « This leads to all tasks in a service always running identical container images, resulting in version consistency for your software. » https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-type-ecs.html
- **Preuve** : « By default, Amazon ECS resolves container image tags specified in the task definition to container image digests. » https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-type-ecs.html
- **Preuve** : « To establish updated image digests, you can force a new deployment. » https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-type-ecs.html
- **À contrôler aussi** (latest + image + différentes) : rien

## À vérifier (0)


## Remarques sur des textes validés (20)

- faq/conteneurs/architectures/Kubernetes avec des droits par application : L'isolement complet demande de restreindre l'accès à IMDS : sinon le pod peut encore obtenir le rôle du nœud.
- faq/conteneurs/items/Combien de temps une version d'EKS est-elle prise en charge ? : Vrai avec la politique EXTENDED, qui est le défaut. Seul le plan de contrôle est mis à niveau, pas les nœuds gérés.
- faq/conteneurs/items/Comment éviter les limites de Docker Hub ? : Pour Docker Hub, la règle exige des identifiants dans Secrets Manager.
- faq/conteneurs/items/Comment ouvrir un shell dans un conteneur ? : La question dit « un conteneur » sans préciser ECS ; la réponse ne vaut que pour ECS.
- faq/conteneurs/items/Comment partager des images entre comptes ? : La réplication exige aussi une politique de registre dans le compte de destination ; la fiche ne le dit pas.
- faq/conteneurs/items/IRSA ou EKS Pod Identity ? : Réserve : Pod Identity ne couvre pas les pods Fargate, son agent étant un DaemonSet ; IRSA reste alors la réponse.
- faq/conteneurs/numbers/La puissance d'une tâche Fargate sous Linux. : Citations tirées des cellules voisines du tableau des tailles.
- faq/conteneurs/numbers/Le quota d'images par dépôt ECR, que l'on peut relever. : Citation tirée d'une ligne de tableau ; « Yes » est la colonne Adjustable, donc quota relevable.
- faq/conteneurs/objects/Access entry : Elle sert aussi aux nœuds. L'exclusion des droits AWS des pods n'a pas de citation directe : elle se déduit de la définition, l'entrée donnant des droits Kubernetes à un principal IAM.
- faq/conteneurs/objects/AWS Load Balancer Controller : Les étiquettes de sous-réseau ne servent pas si l'on donne les identifiants de sous-réseaux en annotation. Depuis la version 2.14, un Gateway Kubernetes crée aussi un ALB.
- faq/conteneurs/objects/ECR lifecycle policy : Aucune page ne dit mot pour mot que la règle ignore si une image sert encore : cela se déduit des critères possibles (nombre, date d'envoi, dernier tirage, date d'archivage). Une règle peut aussi archiver une image au lieu de la supprimer. Elle s'applique à un dépôt, pas à tout le registre.
- faq/conteneurs/objects/ECS Anywhere external instance : Preuve faible pour « il lui suffit » : la page confirme la sortie HTTPS du SSM Agent, mais aucune page lue n'affirme qu'aucun accès entrant n'est nécessaire.
- faq/conteneurs/objects/EKS Pod Identity : Les pods sur des nœuds Windows ne sont pas pris en charge non plus. En Auto Mode, l'agent est déjà là.
- faq/conteneurs/objects/Fargate profile : Les étiquettes sont facultatives : un namespace suffit.
- faq/conteneurs/objects/Horizontal Pod Autoscaler (HPA) : Le Metrics Server sert au CPU et à la mémoire ; une métrique à soi passe par une autre source. La page AWS dit « a metrics source (such as the Kubernetes metrics server) ».
- faq/conteneurs/objects/IAM Roles for Service Accounts (IRSA) : Le SDK prend bien les droits du service account, mais le rôle du nœud reste accessible au pod tant que l'accès à IMDS n'est pas restreint.
- faq/conteneurs/objects/Pull through cache rule : La source peut aussi être un registre privé ECR d'un autre compte ou d'une autre Région. Avec des interface endpoints, le premier tirage demande encore un accès à internet par NAT.
- faq/conteneurs/objects/Service ECS : Le retour arrière du circuit breaker est une option à activer en plus.
- faq/conteneurs/objects/Task : « Partagent le réseau » est prouvé pour awsvpc (localhost commun). En mode bridge, les conteneurs ne sont reliés que par le réseau Docker de l'hôte.
- faq/conteneurs/objects/VPC CNI : Les préfixes augmentent le nombre de pods par nœud ; ils n'ajoutent pas d'adresses au sous-réseau et réservent des blocs /28. Contre l'épuisement du VPC, AWS recommande la plage secondaire ou IPv6.
