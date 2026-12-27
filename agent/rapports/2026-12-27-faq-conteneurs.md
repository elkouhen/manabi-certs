# Relecture du 2026-12-27

32 textes relus, 1 lots sur 1.

## Problèmes avec preuve retrouvée (5)

### faq/conteneurs/items/Que faire si les pods manquent d'adresses IP ?

- **Constat** (misleading) : a : « Ce choix se fait à la création et ne change plus » suit « plage secondaire au VPC, ou nouveau cluster en IPv6 » et semble porter sur les deux. Une plage secondaire s'ajoute aussi après la création ; seule la famille IP est figée.
- **Correction proposée** : Remplacer la fin. FR : « Sous-réseaux épuisés : plage secondaire au VPC, possible même après la création du cluster, ou nouveau cluster en IPv6. La famille IPv4 ou IPv6 d'un cluster se choisit à sa création et ne change plus. » EN : "Subnets exhausted: a secondary range in the VPC, possible even after the cluster is created, or a new IPv6 cluster. A cluster's IPv4 or IPv6 family is chosen when it is created and no longer changes."
- **Preuve** : « You can associate private (RFC 1918) and public (non-RFC 1918) CIDR blocks to your VPC either before or after you create your cluster. » https://docs.aws.amazon.com/eks/latest/userguide/network-reqs.html
- **Preuve** : « You can’t change the family after you create the cluster. » https://docs.aws.amazon.com/eks/latest/userguide/cni-ipv6.html
- **À contrôler aussi** (IPv6 + plage secondaire) : faq/conteneurs/objects/VPC CNI

### faq/conteneurs/objects/IAM Roles for Service Accounts (IRSA)

- **Constat** (misleading) : more : « Dans les deux cas, le pod n'utilise plus le rôle du nœud ». C'est vrai du SDK, mais tant que l'accès à IMDS n'est pas restreint, les conteneurs du pod gardent accès au rôle du nœud.
- **Correction proposée** : Remplacer la dernière phrase. FR : « Avec IRSA comme avec Pod Identity, bloque aussi l'accès des pods aux métadonnées de l'instance (IMDS) : sinon, un pod peut encore prendre le rôle du nœud. » EN : "With both IRSA and Pod Identity, also block pods' access to the instance metadata (IMDS): otherwise, a pod can still take the node's role."
- **Preuve** : « If IMDS is not restricted, the Pod’s containers also have access to the Amazon EKS node IAM role » https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html
- **À contrôler aussi** (rôle du nœud + pod) : faq/conteneurs/items/Comment donner des droits IAM à un pod ?

### faq/conteneurs/objects/Managed node group

- **Constat** (misleading) : what : « Tu choisis encore leur type, à la différence d'Auto Mode ». Auto Mode permet aussi de choisir des types précis (GPU, Spot) avec un NodePool personnalisé ; ce n'est donc pas une différence.
- **Correction proposée** : Remplacer la seconde phrase de what. FR : « Tu choisis leurs types d'instances et tu lances les mises à jour ; EKS Auto Mode fait les deux par défaut. » EN : "You choose their instance types and start the updates; EKS Auto Mode does both by default."
- **Preuve** : « Selecting specific instance types (for example, accelerated processors or EC2 Spot instances). » https://docs.aws.amazon.com/eks/latest/userguide/automode.html
- **Preuve** : « To customize node behavior, you can create additional NodePools or NodeClasses for use cases such as: » https://docs.aws.amazon.com/eks/latest/userguide/automode.html
- **À contrôler aussi** (Auto Mode + type) : d1-44 ; e1-25 ; faq/conteneurs/objects/EKS Auto Mode

### faq/conteneurs/objects/Service ECS

- **Constat** (misleading) : more : après avoir cité les mises à jour progressive, blue/green et canary, la fiche dit d'activer le circuit breaker pour revenir seul en arrière. Le circuit breaker ne marche qu'avec la mise à jour progressive, et le retour arrière est une option à activer en plus.
- **Correction proposée** : Remplacer la dernière phrase. FR : « Avec la mise à jour progressive, active le circuit breaker et son option de retour arrière ; en blue/green ou canary, le retour arrière automatique passe par des alarmes CloudWatch. » EN : "With rolling updates, enable the circuit breaker and its rollback option; with blue/green or canary, automatic rollback relies on CloudWatch alarms."
- **Preuve** : « The deployment circuit breaker can only be used for services using the rolling update (ECS) deployment type. » https://docs.aws.amazon.com/AmazonECS/latest/APIReference/API_DeploymentConfiguration.html
- **Preuve** : « Implement CloudWatch alarms to automatically detect issues and trigger rollbacks. » https://docs.aws.amazon.com/AmazonECS/latest/developerguide/blue-green-deployment-implementation.html
- **Preuve** : « Configure CloudWatch alarms to automatically trigger rollback if the canary version shows degraded performance. » https://docs.aws.amazon.com/AmazonECS/latest/developerguide/canary-deployment.html
- **À contrôler aussi** (circuit breaker) : d4-21 ; d5-13 ; d5-24 ; e5-24 ; pe1-29 ; faq/conteneurs/items/Comment arrêter un déploiement ECS raté ? ; faq/cicd/items/Comment revenir en arrière automatiquement ? ; faq/cicd/objects/Automatic rollback ; faq/cicd/objects/Deployment circuit breaker ; faq/couts/objects/Budget ; faq/gcp-ops/items/Comment éviter qu'une panne se propage ?

### faq/conteneurs/objects/Task placement strategy

- **Constat** (misleading) : more : « Cela concerne les tâches sur EC2 ; avec Fargate, AWS choisit l'emplacement ». ECS Managed Instances, que le lot présente comme des instances EC2, n'accepte pas non plus les stratégies de placement : le lecteur croira pouvoir y utiliser binpack.
- **Correction proposée** : Remplacer la dernière phrase. FR : « Ces stratégies valent pour les instances EC2 que tu gères ; avec Fargate ou ECS Managed Instances, AWS choisit l'emplacement. » EN : "These strategies apply to EC2 instances you manage; with Fargate or ECS Managed Instances, AWS chooses the location."
- **Preuve** : « Amazon ECS Managed Instances does not support task placement strategies. » https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task-placement.html
- **Preuve** : « Task placement strategies and constraints aren't supported for tasks using the Fargate. » https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task-placement.html
- **À contrôler aussi** (placement + Managed Instances) : rien

## À vérifier (1)

### faq/conteneurs/objects/ECS Anywhere external instance

- **Constat** (misleading) : more : « Il lui suffit d'un accès sortant vers AWS ». Le passage 3 ne parle que du SSM Agent, et aucune page trouvée ne le dit pour l'agent ECS. La page ECS Anywhere demande au contraire que les domaines du service puissent envoyer du trafic vers l'instance.
- **Correction proposée** : FR : « Il lui faut un accès sortant vers AWS, pour l'agent ECS et le SSM Agent. » EN : "It needs outbound access to AWS, for the ECS agent and the SSM Agent."
- **Preuve** : « There are Amazon ECS service domains in each Region and must be allowed to send traffic to your external instances. » https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ecs-anywhere.html
- **À contrôler aussi** (ECS Anywhere + sortant) : rien
- **Remarque** : Pages en tension : https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ecs-anywhere.html (trafic à autoriser vers l'instance) et https://docs.aws.amazon.com/systems-manager/latest/userguide/troubleshooting-ssm-agent.html (aucun trafic entrant à ouvrir, pour le SSM Agent seul).

## Remarques sur des textes validés (14)

- faq/conteneurs/items/Qu'apporte EKS Auto Mode ? : « Tu gardes tes applications, le VPC et la configuration du cluster » n'a pas de passage joint ; la page automode.html le prouve : « They also maintain control over VPC infrastructure and EKS cluster configuration. »
- faq/conteneurs/items/Quel stockage partagé pour des conteneurs ? : Nouveauté : S3 Files est aussi un système de fichiers partagé, accepté par ECS sur Fargate et Managed Instances (using_data_volumes.html). EFS reste juste, mais n'est plus la seule réponse.
- faq/conteneurs/objects/ECR replication rule : Le passage 4 est inutile. Preuve plus nette sur la même page : « Repository settings aren't replicated by default ».
- faq/conteneurs/objects/ECS Express Mode : Page relue. Deux points cachés : il faut aussi deux rôles IAM (task execution role et infrastructure role), et la stratégie de déploiement (canary) comme la configuration du load balancer ne se changent pas.
- faq/conteneurs/objects/ECS Managed Instances : Limite utile non dite : chaque instance vit 14 jours au plus, donc pas de tâche plus longue, et pas d'AMI personnalisée.
- faq/conteneurs/objects/EKS add-on : « fourni et testé par AWS » vaut pour les add-ons AWS ; la même page décrit aussi des add-ons Marketplace, soutenus par un partenaire, et communautaires, dont AWS ne valide que la compatibilité de version.
- faq/conteneurs/objects/EKS Auto Mode : La comparaison avec le managed node group n'a pas de passage joint ; automode.html la prouve : « core components that would otherwise have to be managed as add-ons ».
- faq/conteneurs/objects/EKS Capabilities : Page relue. « Un EKS add-on s'installe sur tes nœuds » n'est pas prouvé par le passage 12 ; joindre capabilities.html : « Unlike traditional Kubernetes add-ons that consume cluster resources, capabilities run in EKS rather than on your worker nodes. » Limite cachée : Argo CD exige IAM Identity Center, sans utilisateurs locaux (create-argocd-capability.html).
- faq/conteneurs/objects/EKS Hybrid Nodes : Page relue : juste. Les passages 6 à 8 ne couvrent qu'une panne de tout le cluster ou de sa seule zone. Meilleure preuve générale : « pods running on those nodes before the network disconnection continue to run during the disconnection ». Si le cluster a d'autres nœuds sains, il lance aussi des remplaçants après environ 5 minutes, et un nœud redémarré pendant la coupure ne relance pas ses pods.
- faq/conteneurs/objects/EKS Pod Identity : Avec EKS Auto Mode, l'agent est déjà là. Deux pages se contredisent sur les nœuds hybrides : https://docs.aws.amazon.com/eks/latest/userguide/pod-identities.html (seulement Linux sur EC2) et https://docs.aws.amazon.com/eks/latest/userguide/hybrid-nodes-overview.html (Pod Identity accepté).
- faq/conteneurs/objects/Horizontal Pod Autoscaler (HPA) : « une métrique à toi » n'a pas de passage joint (preuve : best-practices/application.html, « You can use custom or external metrics »). Karpenter ou Cluster Autoscaler ne sont pas à ajouter avec EKS Auto Mode, qui crée lui-même les nœuds.
- faq/conteneurs/objects/Pull through cache rule : Limite non dite : avec un interface endpoint ECR, le premier tirage demande une route vers Internet.
- faq/conteneurs/objects/Task : « partagent le réseau » n'est prouvé que pour le mode awsvpc, celui de Fargate ; sur EC2 Linux, le mode par défaut est bridge.
- faq/conteneurs/objects/Vertical Pod Autoscaler (VPA) : « Beaucoup d'équipes » repose sur un seul billet, qui le conseille pour un premier déploiement.

## Seconde relecture, après correction


9 textes relus, 1 lots sur 1.

## Problèmes avec preuve retrouvée (1)

### faq/conteneurs/objects/EKS Capabilities

- **Constat** (misleading) : more : dans « à partir d'un dépôt Git ; on s'y connecte avec IAM Identity Center », « y » (« it » en anglais) peut désigner le dépôt Git. Identity Center sert à se connecter à Argo CD, pas au dépôt. Plus loin, « AWS les installe » suit « plusieurs ressources » et peut viser ces ressources.
- **Correction proposée** : FR : « Argo CD déploie les applications à partir d'un dépôt Git. Pour se connecter à Argo CD, IAM Identity Center est obligatoire. » puis « AWS installe ces trois outils, les met à jour et les adapte à la charge ; tu paies à l'heure. » EN : "Argo CD deploys applications from a Git repository. To sign in to Argo CD, IAM Identity Center is required." puis "AWS installs, updates and scales these three tools; you pay by the hour."
- **Preuve** : « Required for Argo CD authentication (local users are not supported) » https://docs.aws.amazon.com/eks/latest/userguide/create-argocd-capability.html
- **À contrôler aussi** (Argo CD + Identity Center) : rien

## À vérifier (0)


## Remarques sur des textes validés (4)

- faq/conteneurs/objects/ECS Anywhere external instance : Le passage 3 ne prouve que le SSM Agent et le passage 5 parle du sens inverse. La preuve ajoutée ici couvre l'agent ECS : la joindre à la fiche.
- faq/conteneurs/objects/IAM Roles for Service Accounts (IRSA) : Le passage 7 vient de la page IRSA ; la preuve ajoutée ici dit la même chose pour Pod Identity.
- faq/conteneurs/objects/Managed node group : Les passages 7 et 8 prouvent la personnalisation d'Auto Mode, pas « fait les deux par défaut ». Joindre les deux preuves ajoutées ici.
- faq/conteneurs/objects/Service ECS : Un hook de cycle de vie en échec ou le dépassement de 24 heures d'une étape déclenche aussi un retour arrière en canary ; la phrase reste juste pour l'examen.

## Dernier contrôle


1 textes relus, 1 lots sur 1.

## Problèmes avec preuve retrouvée (0)


## À vérifier (0)


## Remarques sur des textes validés (0)


