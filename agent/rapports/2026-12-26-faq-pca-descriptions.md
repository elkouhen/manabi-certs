# Relecture du 2026-12-26

264 textes relus, 12 lots sur 12.

## Problèmes avec preuve retrouvée (38)

### faq/gcp-ai/objects/API prête à l'emploi

- **Constat** (outdated) : Champ what : après « Vision, parole, traduction, langage », la fiche envoie vers AutoML pour toute catégorie propre à toi. AutoML n'entraîne plus de modèle de texte depuis le 15 septembre 2024 : pour classer des textes, il faut Gemini, par consigne ou ajustement. AutoML reste valable pour les images et les tableaux.
- **Correction proposée** : Écrire « Pour classer des images selon tes propres catégories, prends AutoML ; pour du texte, Gemini. » et, en anglais, « To classify images into your own categories, use AutoML; for text, use Gemini. »
- **Preuve** : « Powered by Google’s pretrained computer vision ML models, Cloud Vision API is a readily available API (REST and RPC) » https://cloud.google.com/vision
- **Preuve** : « Google has trained these speech recognition models for specific audio types and sources. » https://docs.cloud.google.com/speech-to-text/docs/overview
- **Preuve** : « Training or updating models for Vertex AI AutoML for Text classification, entity extraction, and sentiment analysis objectives will no longer be available. » https://docs.cloud.google.com/vertex-ai/docs/deprecations
- **Preuve** : « you can only customize Text classification, entity extraction, and sentiment analysis objectives by moving to Vertex AI Gemini prompts and tuning » https://docs.cloud.google.com/vertex-ai/docs/deprecations
- **À contrôler aussi** (AutoML + catégories) : rien
- **Remarque** : Même réserve à chercher partout où AutoML est proposé pour du texte ou de la vidéo : AutoML Video n'est plus disponible non plus.

### faq/gcp-ai/objects/GPU ou TPU

- **Constat** (misleading) : Champ what : « GPU : le plus souple, pour tout logiciel » est trop large. Google réserve la « souplesse maximale » (prototype rapide, modèle simple ou petit) aux processeurs ordinaires, et propose le GPU pour des modèles moyens à grands ou avec des opérations particulières.
- **Correction proposée** : Écrire « GPU : plus souple qu'un TPU, pour les modèles avec des opérations particulières. » et, en anglais, « GPU: more flexible than a TPU, for models with special operations. »
- **Preuve** : « Quick prototyping that requires maximum flexibility » https://docs.cloud.google.com/tpu/docs/intro-to-tpu
- **Preuve** : « Models with a significant number of custom PyTorch/JAX operations that must run at least partially on CPUs » https://docs.cloud.google.com/tpu/docs/intro-to-tpu
- **Preuve** : « TPUs efficiently train your models by using hardware designed for performing large matrix operations often found in machine learning algorithms. » https://docs.cloud.google.com/tpu/docs/intro-to-tpu
- **Preuve** : « Official Libtpu releases that guarantees stability across all three frameworks (Jax/Pytorch-XLA/Tensorflow). » https://docs.cloud.google.com/tpu/docs/release-notes
- **Preuve** : « Use Spot VMs to reduce costs for fault-tolerant workloads, such as batch processing jobs or stateless applications. » https://docs.cloud.google.com/compute/docs/instances/spot
- **À contrôler aussi** (GPU + tout logiciel) : rien
- **Remarque** : PyTorch/XLA est abandonné au profit de TorchTPU ; PyTorch sur TPU reste pris en charge.

### faq/gcp-bq/objects/Table BigLake

- **Constat** (misleading) : `what` oppose la table BigLake à BigQuery Omni, comme deux choix séparés. Or Omni lit S3 et Azure au moyen de tables BigLake : à l'examen, on écarterait « Omni et tables BigLake », la bonne réponse de pe1-07.
- **Correction proposée** : Remplacer la seconde phrase par : « Pour des fichiers chez AWS ou Azure, BigQuery Omni s'en sert aussi. » (EN : « For files in AWS or Azure, BigQuery Omni uses them too. »)
- **Preuve** : « BigLake tables let you query structured data in Cloud Storage, Amazon S3, and Blob Storage with access delegation. » https://docs.cloud.google.com/bigquery/docs/biglake-intro
- **Preuve** : « lets you run BigQuery analytics on data stored in Amazon Simple Storage Service (Amazon S3) or Azure Blob Storage by using BigLake tables » https://docs.cloud.google.com/bigquery/docs/omni-introduction
- **Preuve** : « so you grant users access only to the BigLake table, not to the underlying datastore » https://docs.cloud.google.com/bigquery/docs/biglake-intro
- **Preuve** : « Query performance for external tables might be slow compared to querying data in a standard BigQuery table. » https://docs.cloud.google.com/bigquery/docs/external-tables
- **À contrôler aussi** (BigLake + Omni) : pe1-07 ; faq/gcp-bq/objects/BigQuery Omni

### faq/gcp-cicd/objects/Artifact Registry

- **Constat** (misleading) : Champ `what` : « cherche leurs failles » / “looks for vulnerabilities” laisse croire à une analyse d'office des images et des paquets. Il faut activer l'API Container Scanning, et l'analyse des paquets reste désactivée par défaut, dépôt par dépôt.
- **Correction proposée** : Écrire : « et peut chercher leurs failles, si tu actives l'analyse » / “and can look for vulnerabilities, if you enable scanning”.
- **Preuve** : « However, scanning is disabled by default for packages pushed to Artifact Registry repositories. » https://docs.cloud.google.com/artifact-analysis/docs/enable-automatic-scanning
- **Preuve** : « enabling the Container Scanning API activates scanning for all images you push to standard and remote Docker repositories in Artifact Registry. » https://docs.cloud.google.com/artifact-analysis/docs/enable-automatic-scanning
- **Preuve** : « Artifact Registry provides a single location for storing and managing your packages and Docker container images. » https://docs.cloud.google.com/artifact-registry/docs/overview
- **Preuve** : « Remote repositories to cache dependencies from upstream public sources » https://docs.cloud.google.com/artifact-registry/docs/overview
- **Preuve** : « Artifact Registry is the evolution of Container Registry, with support for Docker as well as Maven and npm package formats. » https://docs.cloud.google.com/artifact-registry/docs/release-notes
- **Preuve** : « Group images by team or development stage and control access at the repository level. » https://docs.cloud.google.com/artifact-registry/docs/overview
- **Preuve** : « Artifact Registry cleanup policies let you automate artifact retention and removal across your repositories. » https://docs.cloud.google.com/artifact-registry/docs/repositories/cleanup-policy
- **Preuve** : « A tag points to only one version of an image, but the specific digest that it references can change. » https://docs.cloud.google.com/artifact-registry/docs/docker/names
- **À contrôler aussi** (Artifact Registry + failles) : pe3-04 ; faq/gcp-run/objects/Binary Authorization
- **Remarque** : Une étiquette ne change pas de contenu si le dépôt impose les étiquettes immuables.

### faq/gcp-cicd/objects/Config Connector

- **Constat** (misleading) : Champ `more` : « Kubernetes corrige tout écart » / “corrects any drift” est trop absolu. C'est Config Connector qui corrige, par passages réguliers ; les champs immuables ne se corrigent pas sans recréer la ressource, et la correction peut être désactivée.
- **Correction proposée** : Écrire : « et Config Connector corrige régulièrement les écarts » / “and Config Connector regularly corrects drift”. Dans `what`, « régulièrement » serait aussi plus exact que « en continu ».
- **Preuve** : « Some fields in a resource are immutable, and can't be reconciled without deleting, then re-creating the target resource. » https://docs.cloud.google.com/config-connector/docs/concepts/reconciliation
- **Preuve** : « You can set the reconciliation interval to 0 to disable drift correction for a resource » https://docs.cloud.google.com/config-connector/docs/concepts/reconciliation
- **Preuve** : « the DR pairs will skip drift correction when a failover or switchover occurs. » https://docs.cloud.google.com/config-connector/docs/reference/resource-docs/sql/sqlinstance
- **Preuve** : « Config Connector is an open source Kubernetes add-on that lets you manage Google Cloud resources through Kubernetes. » https://docs.cloud.google.com/config-connector/docs/overview
- **Preuve** : « In general, to configure and manage Google Cloud infrastructure using code, use the Terraform provider for Google Cloud. » https://docs.cloud.google.com/docs/terraform/iac-overview
- **À contrôler aussi** (Config Connector + tout écart) : rien

### faq/gcp-cicd/objects/Dépôt distant

- **Constat** (misleading) : Champ `more` : « Les paquets sont aussi analysés » / “The packages are also scanned” est présenté comme un fait. L'analyse demande l'API Container Scanning, et elle est désactivée par défaut pour les paquets comme npm ou PyPI. La question pe5-18 dit juste : « où l'on peut activer une analyse ».
- **Correction proposée** : Écrire : « Tu peux aussi activer leur analyse. » / “You can also enable scanning for them.”
- **Preuve** : « However, scanning is disabled by default for packages pushed to Artifact Registry repositories. » https://docs.cloud.google.com/artifact-analysis/docs/enable-automatic-scanning
- **Preuve** : « Artifact Registry remote repositories let you cache and serve artifacts from external sources, such as Docker Hub, Maven Central, and PyPI » https://docs.cloud.google.com/artifact-registry/docs/repositories/remote-overview
- **Preuve** : « Standard repositories are regular Artifact Registry repositories for your private artifacts. » https://docs.cloud.google.com/artifact-registry/docs/repositories
- **Preuve** : « Cached artifacts are also still available if the external public repository is offline due to an outage or other issue. » https://docs.cloud.google.com/artifact-registry/docs/repositories/remote-overview
- **Preuve** : « Virtual repositories to group remote and private repositories behind a single endpoint. » https://docs.cloud.google.com/artifact-registry/docs/overview
- **À contrôler aussi** (paquets + analysés) : rien
- **Remarque** : Si la source tombe, seuls les paquets déjà téléchargés restent disponibles, ce que précise pe5-18.

### faq/gcp-cicd/objects/Migration de base compatible

- **Constat** (misleading) : Champ `more` : « Sans cela, revenir en arrière est impossible » / “rolling back is impossible” est trop absolu. Google parle d'un retour délicat, où il faut aussi défaire le schéma, et qui laisse sinon un ancien programme non testé avec le nouveau schéma.
- **Correction proposée** : Écrire : « Sans cela, revenir en arrière devient risqué : il faut aussi défaire la base. » / “Without this, rolling back becomes risky: you must also undo the database change.”
- **Preuve** : « Inevitably, there are going to be times when a rollback is not straightforward. » https://cloud.google.com/blog/products/gcp/reliable-releases-and-rollbacks-cre-life-lessons
- **Preuve** : « you can roll back to a previous version without having to also roll back the schema. » https://cloud.google.com/blog/products/gcp/reliable-releases-and-rollbacks-cre-life-lessons
- **À contrôler aussi** (revenir en arrière + impossible) : rien
- **Remarque** : Constat mineur. La page `doc` ne traite pas des migrations de base ; le billet SRE cité est ancien mais toujours en ligne.

### faq/gcp-cost/architectures/Voir la dépense par équipe

- **Constat** (misleading) : Champ `what` : « L'export détaillé descend à chaque ressource » (« to each resource ») est trop absolu. Le détail ne couvre qu'une liste de services, certains coûts en sont exclus, et GKE demande d'activer en plus la répartition des coûts.
- **Correction proposée** : Écrire : « L'export détaillé descend à la ressource pour les principaux services. » et en anglais « The detailed export goes down to the resource for the main services. »
- **Preuve** : « The detailed export includes granular cost information about several services. » https://docs.cloud.google.com/billing/docs/how-to/export-data-bigquery
- **Preuve** : « To view a breakdown of GKE cluster costs in a detailed data export, you must also enable cost allocation for GKE. » https://docs.cloud.google.com/billing/docs/how-to/export-data-bigquery-tables/detailed-usage
- **Preuve** : « Google Cloud billing data is added retroactively for the current and previous month » https://docs.cloud.google.com/billing/docs/how-to/export-data-bigquery-setup
- **À contrôler aussi** (export détaillé + chaque ressource) : rien
- **Remarque** : Le schéma finit par « Looker » : la documentation de facturation (https://docs.cloud.google.com/billing/docs/concepts) cite Data Studio, l'ancien Looker Studio, qui est un autre produit que Looker. Looker reste possible.

### faq/gcp-cost/objects/Budget et alertes

- **Constat** (misleading) : Champ `what` : « Il ne coupe rien » (« It cuts nothing off ») est écrit pour tout budget, alors qu'un budget de type plafond de dépense (spend cap) met en pause les services pris en charge. Le champ `more` le dit, donc la fiche se contredit.
- **Correction proposée** : Écrire : « Un budget d'alerte ne coupe rien ; un quota, lui, bloque. » et en anglais « An alert budget cuts nothing off; a quota blocks. »
- **Preuve** : « When a spend cap budget is enforced, usage of your specified services is automatically paused for the remainder of the budget period unless you manually lift the spend cap. » https://docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps
- **Preuve** : « Setting an alerts-only budget doesn't automatically cap Google Cloud or Google Maps Platform usage or spending. » https://docs.cloud.google.com/billing/docs/how-to/budgets
- **Preuve** : « When your actual costs or forecasted costs exceed a percentage of your budget (based on the rules you set), alert emails are sent to the recipients you specify. » https://docs.cloud.google.com/billing/docs/how-to/budgets
- **Preuve** : « Spend caps don't pause any on-going, fixed usage associated with persistent resources (such as compute and storage services), which remain active and continue to accrue charges. » https://docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps
- **À contrôler aussi** (budget + ne coupe rien) : rien
- **Remarque** : À ce jour, le plafond couvre Gemini API, Agent Platform (ex-Vertex AI), Cloud Run et Cloud Run functions, sur un seul projet et un seul service.

### faq/gcp-cost/objects/Indicateur de réussite (KPI)

- **Constat** (contradiction) : Le `what` oppose le KPI, chiffre métier, au SLI, mesure technique. Mais le seul exemple chiffré du `more`, « moins d'une seconde pour 95 % des clients », est justement un objectif posé sur un SLI de latence (un SLO), pas un chiffre métier.
- **Correction proposée** : Remplacer l'exemple du `more` par un chiffre métier : « « 10 % de commandes en plus en six mois » se mesure ; « le site est moderne » non », dans les deux langues.
- **Preuve** : « metrics like latency and error rates quantify how well a service is performing » https://docs.cloud.google.com/architecture/framework/perspectives/fsi/operational-excellence
- **Preuve** : « an SLO might state that 99.9% of requests must have a latency that's less than 200 milliseconds » https://docs.cloud.google.com/architecture/framework/perspectives/fsi/operational-excellence
- **À contrôler aussi** (KPI + moins d'une seconde + 95 %) : rien
- **Remarque** : Deux pages de Google divergent : le cadre d'architecture (https://docs.cloud.google.com/architecture/framework/printable) range la latence parmi les KPI, la page FSI (https://docs.cloud.google.com/architecture/framework/perspectives/fsi/operational-excellence) la range parmi les SLI. L'opposition métier / technique est un raccourci courant, mais l'exemple doit alors la respecter.

### faq/gcp-cost/objects/Quota

- **Constat** (misleading) : Champ `what` : « Un budget, lui, ne fait que prévenir » (« A budget only warns ») est trop absolu : un budget de type plafond de dépense (spend cap) met en pause les services pris en charge. La fiche « Budget et alertes » le dit elle-même.
- **Correction proposée** : Écrire : « Un budget d'alerte, lui, ne fait que prévenir. » et en anglais « An alert budget only warns. »
- **Preuve** : « When a spend cap budget is enforced, usage of your specified services is automatically paused for the remainder of the budget period unless you manually lift the spend cap. » https://docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps
- **Preuve** : « when you attempt to consume more of a resource than its quota allows, the system blocks access to the resource » https://docs.cloud.google.com/docs/quotas/overview
- **Preuve** : « To restrict usage of a particular resource, create a quota override by changing the quota value to a value less than the default quota value. » https://docs.cloud.google.com/docs/quotas/view-manage
- **Preuve** : « Quotas don't guarantee that resources are always available. » https://docs.cloud.google.com/compute/resource-usage
- **À contrôler aussi** (budget + ne fait que prévenir) : faq/couts/objects/Budget action

### faq/gcp-flux/objects/Abonnement d'export

- **Constat** (misleading) : `what` envoie toute transformation vers Dataflow. Or Pub/Sub fait lui-même les changements légers, message par message, avec les Single Message Transforms, y compris sur un abonnement d'export. Même raccourci dans `more` (« quand rien n'est à transformer ») et dans l'à-retenir de p1-23.
- **Correction proposée** : Écrire : « Pour regrouper ou enrichir en route, prends Dataflow ; une retouche simple se fait dans Pub/Sub (SMT). » Même correction en anglais.
- **Preuve** : « For lightweight modifications on messages, you can attach a Single Message Transform to your BigQuery subscription. » https://docs.cloud.google.com/pubsub/docs/bigquery
- **Preuve** : « SMTs eliminate the need for additional data processing steps or separate data transformation products. » https://docs.cloud.google.com/pubsub/docs/smts/smts-overview
- **Preuve** : « a Dataflow pipeline is recommended for Pub/Sub systems where more complex data transformation is required » https://docs.cloud.google.com/pubsub/docs/bigquery
- **Preuve** : « To forward such undeliverable messages, configure a dead-letter topic on the BigQuery subscription. » https://docs.cloud.google.com/pubsub/docs/bigquery
- **Preuve** : « You don't need to configure a separate subscriber client. » https://docs.cloud.google.com/pubsub/docs/cloudstorage
- **À contrôler aussi** (Pub/Sub + transformer + Dataflow) : rien
- **Remarque** : L'export vers Bigtable existe aussi, en préversion.

### faq/gcp-flux/objects/Cloud Data Fusion

- **Constat** (wrong) : `what` affirme que Dataflow demande d'écrire du code. Google fournit un éditeur visuel (job builder) et des modèles prêts à l'emploi, qui s'utilisent sans code.
- **Correction proposée** : Écrire : « Dataflow et Spark servent surtout à exécuter du code. » (EN : « Dataflow and Spark are mainly for running code. »)
- **Preuve** : « The job builder is a visual UI for building and running Dataflow pipelines in the Google Cloud console, without writing code. » https://docs.cloud.google.com/dataflow/docs/guides/job-builder
- **Preuve** : « You can deploy these templates without knowing any Apache Beam programming concepts. » https://docs.cloud.google.com/dataflow/docs/overview
- **Preuve** : « Visual point-and-click interface enabling code-free deployment of ETL/ELT data pipelines » https://cloud.google.com/data-fusion
- **Preuve** : « Dataform is a free service. There may be associated costs from other services when using the product. » https://cloud.google.com/dataform
- **À contrôler aussi** (Dataflow + code) : p1-15 ; faq/gcp-bq/objects/Dataform ; faq/gcp-flux/items/Dataflow ou Spark ? ; faq/gcp-flux/items/Dataform, Dataflow ou Data Fusion ? ; faq/gcp-flux/objects/Abonnement d'export ; faq/gcp-flux/objects/Pipeline Dataflow ; faq/gcp-flux/objects/Modèle Dataflow ; faq/gcp-flux/objects/Managed Service for Apache Spark

### faq/gcp-gce/objects/Image de machine

- **Constat** (misleading) : Champ `what` (et `more`) : « tous les disques » est trop absolu. L'image de machine est impossible si la VM a un volume Hyperdisk, disque des séries récentes, et elle ne sauvegarde pas le Local SSD.
- **Correction proposée** : Dans `more`, ajouter « Piège : impossible si la VM a un volume Hyperdisk ; le Local SSD n'est pas copié ». Dans `what`, dire « ses disques durables » plutôt que « tous les disques ». Même ajout en anglais.
- **Preuve** : « You can't create machine images from source Compute Engine instances that » https://docs.cloud.google.com/compute/docs/machine-images/create-machine-images
- **Preuve** : « Don't have any attached disks. Have any attached Hyperdisk volumes. » https://docs.cloud.google.com/compute/docs/machine-images/create-machine-images
- **Preuve** : « You can't back up Local SSD disks with snapshots, clones, machine images, or images. » https://docs.cloud.google.com/compute/docs/disks/local-ssd
- **Preuve** : « A standard disk snapshot can only backup a single disk at a time. » https://docs.cloud.google.com/compute/docs/machine-images
- **À contrôler aussi** (image de machine + disques) : rien
- **Remarque** : Deux pages divergent : https://docs.cloud.google.com/compute/docs/machine-images parle de « all disks that are attached to a VM instance », alors que https://docs.cloud.google.com/compute/docs/machine-images/create-machine-images refuse les VM avec un volume Hyperdisk et que https://docs.cloud.google.com/compute/docs/disks/local-ssd exclut le Local SSD.

### faq/gcp-gce/objects/Remise d'usage soutenu

- **Constat** (misleading) : Champ `what` : « une remise plus faible que le CUD » est faux pour N1, série citée par la fiche. Sur un mois complet, l'usage soutenu atteint 30 %, contre 28 % pour l'engagement flexible d'un an. La même réserve vaut pour « un engagement fait mieux pour une charge stable ».
- **Correction proposée** : Écrire « une remise plus faible qu'un engagement par ressources », et dans `more` « un engagement par ressources fait mieux ». En anglais : « a smaller discount than a resource-based CUD ».
- **Preuve** : « you can get up to a 30% net discount off of the resource cost for virtual machine (VM) instances that run the entire month » https://docs.cloud.google.com/compute/docs/sustained-use-discounts
- **Preuve** : « A 28% discount over your committed hourly spend amount for a 1-year commitment » https://cloud.google.com/compute/vm-instance-pricing
- **Preuve** : « The E2 machine series doesn't offer sustained use discounts (SUDs); however, it provides consistently low on-demand and committed-use pricing. » https://docs.cloud.google.com/compute/docs/general-purpose-machines
- **Preuve** : « SUDs don't apply to the resource usage that is already covered by committed use discounts (CUDs). » https://docs.cloud.google.com/compute/docs/sustained-use-discounts
- **À contrôler aussi** (usage soutenu + engagement + plus faible) : rien
- **Remarque** : Le CUD par ressources reste toujours devant sur N1 : jusqu'à 37 % sur un an, contre 30 %.

### faq/gcp-gcs/objects/Classe Standard

- **Constat** (wrong) : `what` : « pas de frais de lecture ni de durée minimale, à la différence des autres classes » est faux. La classe Rapid, présentée dans le même tableau, n'a elle non plus ni durée minimale ni frais de lecture.
- **Correction proposée** : Remplacer « des autres classes » par « de Nearline, Coldline et Archive » ; en anglais « unlike Nearline, Coldline and Archive ».
- **Preuve** : « RAPID None None >99.95% in zones Standard storage STANDARD None None » https://docs.cloud.google.com/storage/docs/storage-classes
- **Preuve** : « A retrieval fee applies when you read, copy, move, or rewrite object data or metadata that is stored using Nearline storage, Coldline storage, or Archive storage. » https://docs.cloud.google.com/storage/pricing
- **Preuve** : « Standard storage is best for data that is frequently accessed ("hot" data), as well as data that is stored for only brief periods of time. » https://docs.cloud.google.com/storage/docs/storage-classes
- **Preuve** : « a 30-day minimum storage duration, and costs for data access are acceptable trade-offs » https://docs.cloud.google.com/storage/docs/storage-classes
- **À contrôler aussi** (Standard + autres classes) : rien
- **Remarque** : Rapid n'existe que dans les buckets zonaux (Rapid Bucket) ; le reste de la fiche est juste.

### faq/gcp-gke/objects/Autopilot

- **Constat** (misleading) : Champ `what` : « tu paies ce que demandent tes pods » ne vaut que pour les pods ordinaires. Avec un GPU ou une série de machines choisie, cas que `more` cite, Autopilot facture le nœud entier plus un supplément.
- **Correction proposée** : Dans `more`, écrire « Il accepte les pods Spot, et les GPU : le nœud entier est alors facturé ». En anglais : « It accepts Spot pods, and GPUs: the whole node is then billed ».
- **Preuve** : « you are charged in one-second increments for the CPU, memory, and ephemeral storage resources that your running Pods request » https://cloud.google.com/kubernetes-engine/pricing
- **Preuve** : « Autopilot creates nodes that have at least the requested compute capacity for the workload and bills you for the entire node » https://cloud.google.com/kubernetes-engine/pricing
- **Preuve** : « In this model, you pay for the underlying hardware and a node management premium. » https://docs.cloud.google.com/kubernetes-engine/docs/concepts/autopilot-overview
- **Preuve** : « Autopilot clusters are the recommended way to use GKE, because the entire cluster uses Google's best practices by default. » https://docs.cloud.google.com/kubernetes-engine/docs/concepts/autopilot-overview
- **Preuve** : « Autopilot blocks privileged containers by default. » https://docs.cloud.google.com/kubernetes-engine/docs/concepts/autopilot-security
- **À contrôler aussi** (Autopilot + paies + pods) : faq/gcp-gke/objects/Standard
- **Remarque** : La question liée p1-07 reprend le même raccourci à juste titre : charge sans matériel particulier.

### faq/gcp-gke/objects/Standard

- **Constat** (misleading) : Champ `what` : le besoin de matériel n'impose pas Standard. Autopilot laisse choisir GPU, série de machines ou Arm avec une ComputeClass. Le raccourci mènerait à Standard pour une simple charge GPU, et contredit la fiche Autopilot.
- **Correction proposée** : Écrire « À choisir si tu dois régler le système des nœuds ou lancer des pods privilégiés ». En anglais : « Choose it if you must tune the node system or run privileged pods ».
- **Preuve** : « You control the cluster infrastructure and can change most settings. » https://docs.cloud.google.com/kubernetes-engine/docs/concepts/choose-cluster-mode
- **Preuve** : « you're billed for the nodes' underlying Compute Engine instances according to Compute Engine's pricing, until the nodes are deleted » https://cloud.google.com/kubernetes-engine/pricing
- **Preuve** : « or you can select specific hardware for your workloads by using a ComputeClass » https://docs.cloud.google.com/kubernetes-engine/docs/concepts/autopilot-overview
- **Preuve** : « You can configure Pods in any way that you want, such as by enabling privileged mode. » https://docs.cloud.google.com/kubernetes-engine/docs/concepts/choose-cluster-mode
- **Preuve** : « If your cluster is a Standard cluster, you can run specific workloads in Autopilot mode. » https://docs.cloud.google.com/kubernetes-engine/docs/concepts/choose-cluster-mode
- **À contrôler aussi** (Standard + matériel) : d4-06 ; pe2-08

### faq/gcp-hyb/objects/Zone d'appairage DNS

- **Constat** (wrong) : what (français et anglais) : « La zone de transfert, elle, vise un serveur DNS hors de Google » est faux. Sa cible peut être une VM Google Cloud ou un répartiteur réseau interne à transfert direct du même VPC, pas seulement un serveur hors de Google.
- **Correction proposée** : Remplacer par « La zone de transfert, elle, vise l'adresse d'un serveur DNS, souvent sur ton site. » / « A forwarding zone targets the address of a DNS server, often on your site. »
- **Preuve** : « An internal IP address of a Google Cloud VM or an internal passthrough Network Load Balancer in the same VPC network that is authorized to use the forwarding zone. » https://docs.cloud.google.com/dns/docs/zones/zones-overview
- **Preuve** : « A peering zone is a Cloud DNS private zone that lets you send DNS requests between Cloud DNS zones in different VPC networks. » https://docs.cloud.google.com/dns/docs/zones/zones-overview
- **Preuve** : « Peering zones don't depend on VPC Network Peering. » https://docs.cloud.google.com/dns/docs/zones/zones-overview
- **Preuve** : « To configure outbound forwarding to the same DNS servers for multiple VPC networks, you must use DNS peering. » https://docs.cloud.google.com/dns/docs/best-practices
- **À contrôler aussi** (zone de transfert + hors de Google) : rien

### faq/gcp-iam/objects/Project

- **Constat** (misleading) : `what` : « Le dossier ne fait que regrouper des projets » (« A folder only groups projects ») est une exclusivité fausse. Un dossier contient aussi d'autres dossiers et porte des politiques allow, deny et d'organisation héritées, comme le dit la fiche Folder du même lot.
- **Correction proposée** : Écrire « Le dossier, au-dessus, regroupe des projets et leur transmet ses règles. » / « A folder sits above, groups projects and passes its policies down. »
- **Preuve** : « folders can contain projects, other folders, or a combination of both under an organization resource » https://docs.cloud.google.com/resource-manager/docs/creating-managing-folders
- **Preuve** : « Like organization and project resources, folder resources act as a policy inheritance point for allow, deny, and organization policies. » https://docs.cloud.google.com/resource-manager/docs/cloud-platform-resource-hierarchy
- **Preuve** : « It is essential for creating, enabling, and using all Google Cloud services, managing APIs, enabling billing, adding and removing collaborators, and managing permissions. » https://docs.cloud.google.com/resource-manager/docs/cloud-platform-resource-hierarchy
- **Preuve** : « Project owners can restore a deleted project within the 30-day recovery period that begins when the project is shut down. » https://docs.cloud.google.com/resource-manager/docs/delete-restore-projects
- **Preuve** : « Some services such as Cloud Storage or Pub/Sub might delete data sooner than 30 days. » https://docs.cloud.google.com/resource-manager/docs/delete-restore-projects
- **À contrôler aussi** (dossier + ne fait que) : rien

### faq/gcp-iam/objects/Service account key

- **Constat** (misleading) : `what` : « la fédération, sans fichier » (« federation, with no file ») est faux. Workload Identity Federation évite la clé, mais les bibliothèques clientes utilisent un fichier de configuration d'identifiants à télécharger : le lecteur écarterait la bonne réponse qui le cite.
- **Correction proposée** : Écrire « sans clé » / « with no key » au lieu de « sans fichier » / « with no file ».
- **Preuve** : « You can then download a credential configuration file to set up Application Default Credentials (ADC) for client libraries. » https://docs.cloud.google.com/iam/docs/workload-download-cred-and-grant-access
- **Preuve** : « by using federated identities instead of service account keys » https://docs.cloud.google.com/iam/docs/workload-identity-federation
- **Preuve** : « By default, when you create a user-managed service account key, the key never expires. » https://docs.cloud.google.com/iam/docs/service-account-creds
- **Preuve** : « If your organization was created on or after May 3, 2024, this constraint is enforced by default. » https://docs.cloud.google.com/iam/docs/keys-create-delete
- **À contrôler aussi** (fédération + sans fichier) : rien
- **Remarque** : « Un fichier permanent » et « marche jusqu'à sa suppression » valent par défaut : une contrainte d'organisation peut fixer une expiration, et une clé peut aussi être désactivée.

### faq/gcp-lb/objects/Règle de sécurité Cloud Armor

- **Constat** (wrong) : `what` (français et anglais) : les règles WAF préconfigurées ne sont pas « écrites par Google ». Google les fournit, mais leurs signatures viennent de standards open source (OWASP Core Rule Set). De plus, elles s'ajoutent dans cette même politique : ce n'est pas un objet opposé.
- **Correction proposée** : `what` : « Tes règles : adresse, pays, en-tête. Elle peut aussi contenir les règles WAF préconfigurées, fournies par Google à partir d'OWASP. » / “Your rules: address, country, header. It can also hold preconfigured WAF rules, supplied by Google from OWASP.”
- **Preuve** : « Google Cloud Armor preconfigured WAF rules are complex web application firewall (WAF) rules with dozens of signatures that are compiled from open source industry standards. » https://docs.cloud.google.com/armor/docs/waf-rules
- **Preuve** : « The following table lists the preconfigured preconfigured WAF rules available for use in a Cloud Armor security policy. » https://docs.cloud.google.com/armor/docs/waf-rules
- **Preuve** : « The rules can filter traffic based on conditions such as an incoming request's IP address, IP range, region code, or request headers. » https://docs.cloud.google.com/armor/docs/security-policy-overview
- **Preuve** : « Cloud Armor security policies allow you to permit or deny access to your deployment at the Google Cloud edge, close to the traffic source. » https://docs.cloud.google.com/armor/docs/cloud-armor-overview
- **Preuve** : « Direct requests to the run.app URL from the internet are not allowed. » https://docs.cloud.google.com/run/docs/securing/ingress
- **À contrôler aussi** (WAF + écrites par Google) : rien
- **Remarque** : Le nom français « Règle » et l'anglais « policy » ne se valent pas : l'objet attaché au service de backend est la politique, qui contient des règles.

### faq/gcp-lb/objects/Règles WAF préconfigurées

- **Constat** (wrong) : `what` (français et anglais) : « signatures écrites par Google » est faux. Elles sont compilées à partir de standards open source, et `more` dit lui-même qu'elles viennent d'OWASP.
- **Correction proposée** : `what` : remplacer « écrites par Google » par « prêtes à l'emploi, tirées d'OWASP » / “Ready-made signatures, taken from OWASP, against SQL injection…”.
- **Preuve** : « Google Cloud Armor preconfigured WAF rules are complex web application firewall (WAF) rules with dozens of signatures that are compiled from open source industry standards. » https://docs.cloud.google.com/armor/docs/waf-rules
- **Preuve** : « These rules are based on the OWASP ModSecurity Core Rule Set (CRS) » https://docs.cloud.google.com/armor/docs/waf-rules
- **Preuve** : « Alerts about anomalous traffic (potential attacks), which include the signatures of the attacks, appear in the Adaptive Protection event dashboard » https://docs.cloud.google.com/armor/docs/adaptive-protection-overview
- **Preuve** : « start with sensitivity level 1 in preview mode to understand how rules affect your application » https://docs.cloud.google.com/armor/docs/waf-rules
- **Preuve** : « You can tune these preconfigured rules to disable noisy or unnecessary signatures. » https://docs.cloud.google.com/armor/docs/cloud-armor-overview
- **À contrôler aussi** (WAF + écrites par Google) : rien

### faq/gcp-lb/objects/Service de backend

- **Constat** (misleading) : `what` (français et anglais) : « C'est la carte d'URL qui le choisit » n'est vrai que pour un Application Load Balancer. Un Network Load Balancer a aussi un service de backend, mais pas de carte d'URL : la règle de transfert (passthrough) ou le proxy cible y mène.
- **Correction proposée** : `what` : « Pour du HTTP, c'est la carte d'URL qui le choisit. » / “For HTTP, the URL map chooses it.”
- **Preuve** : « The regional internal forwarding rules point to the load balancer's regional internal backend service. » https://docs.cloud.google.com/load-balancing/docs/forwarding-rule-concepts
- **Preuve** : « Forwarding rules specify either a backend service, target proxy, or target pool. » https://docs.cloud.google.com/load-balancing/docs/forwarding-rule-concepts
- **Preuve** : « A URL map is a set of Google Cloud configuration resources that direct requests for URLs to backend services or backend buckets. » https://docs.cloud.google.com/load-balancing/docs/url-map-concepts
- **Preuve** : « A backend service defines how Cloud Load Balancing distributes traffic. » https://docs.cloud.google.com/load-balancing/docs/backend-service
- **Preuve** : « Connection draining is a process that ensures that existing, in-progress requests are given time to complete when a virtual machine (VM) instance is removed from an instance group » https://docs.cloud.google.com/load-balancing/docs/enabling-connection-draining
- **Preuve** : « 502 errors occur when Pods are terminated before existing connections close » https://docs.cloud.google.com/kubernetes-engine/docs/troubleshooting/load-balancing
- **À contrôler aussi** (service de backend + carte d'URL) : faq/gcp-lb/objects/Carte d'URL
- **Remarque** : 502 pendant une réduction : la preuve porte sur GKE ; « souvent » n'est pas chiffré par Google.

### faq/gcp-mig/objects/Database Migration Service

- **Constat** (wrong) : Champ `what` : « Datastream, lui, ne fait que suivre les changements » (« only follows changes ») est faux : Datastream copie aussi les données déjà présentes (backfill). En plus, la liste placée après « base gérée » laisse croire qu'Oracle est une cible, alors qu'il n'est qu'une source.
- **Correction proposée** : Écrire : « Déménage une base MySQL, PostgreSQL, SQL Server ou Oracle vers Cloud SQL ou AlloyDB, puis s'arrête. Datastream, lui, alimente BigQuery en continu. » Même correction en anglais.
- **Preuve** : « Each stream can backfill historical data and stream ongoing changes into the destination. » https://docs.cloud.google.com/datastream/docs/behavior-overview
- **Preuve** : « The service supports database migrations into Cloud SQL and AlloyDB for PostgreSQL instances. » https://docs.cloud.google.com/database-migration/docs/overview
- **Preuve** : « in heterogeneous migrations, such as Oracle to Cloud SQL for PostgreSQL, the database technology of the source and destination are different » https://docs.cloud.google.com/database-migration/docs/overview
- **À contrôler aussi** (Datastream + changements) : pe1-06 ; faq/gcp-sql/objects/Database Migration Service ; faq/gcp-sql/objects/Datastream ; faq/gcp-nosql/objects/Flux de changements ; faq/gcp-bq/items/Comment suivre Cloud SQL presque en direct ? ; faq/gcp-mig/items/Database Migration Service ou Datastream ? ; faq/gcp-mig/objects/Datastream

### faq/gcp-nosql/objects/Index Firestore

- **Constat** (misleading) : Champ `more` (français et anglais) : « Retire l'index automatique d'un champ comme une date de création » est donné sans condition. Google le réserve à un champ que l'on n'interroge pas : en Standard, toute requête a besoin d'un index, donc un tri par date échouerait. La limite ne gêne qu'au-delà de 500 écritures par seconde.
- **Correction proposée** : « Si aucune requête ne s'en sert, retire l'index automatique d'un champ qui augmente toujours, comme une date de création : il limite la collection à 500 écritures par seconde. » Même correction en anglais.
- **Preuve** : « If you don't query based on the field with sequential values, you can exempt the field from indexing to bypass this limit. » https://docs.cloud.google.com/firestore/native/docs/best-practices
- **Preuve** : « Firestore Standard edition helps provide high query performance by using indexes for all queries. » https://docs.cloud.google.com/firestore/native/docs/concepts/index-overview
- **Preuve** : « By default, Firestore Standard edition automatically creates single-field indexes for each field present within a collection. » https://docs.cloud.google.com/firestore/native/docs/concepts/index-overview
- **Preuve** : « Firestore Enterprise edition databases don't strictly require indexes to run queries and don't create automatic indexes by default. » https://docs.cloud.google.com/firestore/native/docs/migrate-standard-to-enterprise
- **À contrôler aussi** (index automatique + date de création) : rien
- **Remarque** : Le champ `what` est juste. Google appelle maintenant ces index « automatic » et « manual », au lieu de « single-field » et « composite ».

### faq/gcp-nosql/objects/Memorystore for Redis

- **Constat** (translation) : Champ `what` anglais : « no backup » veut dire « sans sauvegarde », alors que le français « sans secours » veut dire sans nœud de relais. C'est faux en anglais : Basic accepte des sauvegardes par snapshot, comme le dit d'ailleurs le champ `more`.
- **Correction proposée** : Écrire « Basic: a single node, no standby. » comme dans le champ `more`.
- **Preuve** : « You can also use the snapshots to automate the backup and recovery of Basic Tier instances. » https://docs.cloud.google.com/memorystore/docs/redis/rdb-snapshots
- **Preuve** : « by replicating data to one or more replicas, and by providing fast, automatic failover to a replica » https://docs.cloud.google.com/memorystore/docs/redis/high-availability-for-memorystore-for-redis
- **Preuve** : « It is not possible to upgrade from Basic Tier to Standard Tier or the other way around. » https://docs.cloud.google.com/memorystore/docs/redis/redis-tiers
- **À contrôler aussi** (Basic + no backup) : rien
- **Remarque** : « Pour du neuf, prends Valkey » n'est pas prouvé non plus : même constat que la fiche Memorystore for Valkey, à corriger ensemble.

### faq/gcp-nosql/objects/Stockage SSD ou HDD

- **Constat** (outdated) : Champ `what` : le seuil de 10 To a disparu de la page actuelle de Google, mise à jour le 21 décembre 2026. HDD demande maintenant de remplir tous ces critères : charge surtout en écriture, insensible à la latence, sans utilisateur direct, faite de lots et de parcours.
- **Correction proposée** : « HDD : moins cher, pour de gros volumes traités par lots, sans besoin de vitesse ni d'utilisateur qui attend. » Retirer « plus de 10 To ».
- **Preuve** : « Your batch workloads consist mainly of scans and writes with occasional random reads of a small number of rows or point reads. » https://docs.cloud.google.com/bigtable/docs/choosing-ssd-hdd
- **Preuve** : « HDD storage is suitable for use cases that meet all of the following criteria: » https://docs.cloud.google.com/bigtable/docs/choosing-ssd-hdd
- **Preuve** : « is the most efficient and cost-effective choice for most use cases » https://docs.cloud.google.com/bigtable/docs/choosing-ssd-hdd
- **Preuve** : « your choice of SSD or HDD storage for the instance is permanent » https://docs.cloud.google.com/bigtable/docs/choosing-ssd-hdd
- **À contrôler aussi** (HDD + 10 To) : rien
- **Remarque** : Le seuil de 10 To figurait dans l'ancienne version de la page, dont des copies traduites circulent encore : la page anglaise actuelle ne le contredit pas mot pour mot, elle l'a remplacé. Pour des données froides, le stockage hiérarchisé des instances SSD est une autre option (docs.cloud.google.com/bigtable/docs/tiered-storage).

### faq/gcp-ops/objects/Bucket de journaux

- **Constat** (misleading) : Champ `what` : « dans une région » / “in one region” n'est pas vrai de tout bucket. _Required et _Default sont en « global » par défaut, donc dans n'importe quel centre de données, et il existe aussi les multirégions eu et us. À l'examen, on croirait la résidence des données déjà assurée.
- **Correction proposée** : Écrire : « dans la région que tu choisis, ou en “global” par défaut » / “in the region you choose, or ‘global’ by default”.
- **Preuve** : « Logging automatically creates two log buckets: _Required and _Default, which are in the global location. » https://docs.cloud.google.com/logging/docs/region-support
- **Preuve** : « Logs stored in any data centers in the world. » https://docs.cloud.google.com/logging/docs/store-log-entries
- **Preuve** : « Log entries in this log bucket are retained for 400 days; you can't change this retention period. » https://docs.cloud.google.com/logging/docs/store-log-entries
- **Preuve** : « The _Default log bucket stores log entries that aren't automatically stored in the _Required log bucket. » https://docs.cloud.google.com/logging/docs/store-log-entries
- **Preuve** : « After you create your log bucket, you can't change your bucket's region. » https://docs.cloud.google.com/logging/docs/buckets
- **À contrôler aussi** (Bucket de journaux + dans une région) : rien
- **Remarque** : L'emplacement des nouveaux _Required et _Default peut être fixé par les réglages par défaut de l'organisation ou du dossier.

### faq/gcp-ops/objects/Error Reporting

- **Constat** (misleading) : Champ what : « Une règle d'alerte, elle, attend qu'un seuil soit passé » est faux en général. Une règle sur les journaux prévient dès la première ligne qui correspond, et une condition d'absence n'a pas de seuil ; la fiche « Règle d'alerte » cite d'ailleurs cette condition d'absence.
- **Correction proposée** : Écrire « Une règle d'alerte, elle, surveille une condition que tu as écrite. » et, en anglais, « An alerting policy watches a condition that you wrote. »
- **Preuve** : « aggregating application error events into error groups based on their root cause » https://docs.cloud.google.com/error-reporting/docs/grouping-errors
- **Preuve** : « When an error event can't be grouped with existing errors, indicating a new issue. » https://docs.cloud.google.com/error-reporting/docs/notifications
- **Preuve** : « Log-based alerting policies notify you when a particular message appears in your logs. » https://docs.cloud.google.com/monitoring/alerts
- **Preuve** : « Metric-absence conditions are met when a monitored time series has no data for a specific period, called the trigger absence time. » https://docs.cloud.google.com/monitoring/alerts
- **À contrôler aussi** (règle d'alerte + seuil) : rien
- **Remarque** : Le « nombre de personnes touchées » du champ more n'a pas été retrouvé dans les pages ouvertes (elles citent le nombre d'occurrences et l'historique) : à vérifier. Error Reporting prévient aussi quand une erreur marquée résolue revient, et il faut d'abord choisir les canaux de notification.

### faq/gcp-ops/objects/État personnalisé des services

- **Constat** (misleading) : Champ `what` (français et anglais) : l'opposition avec les règles d'alerte est fausse. Une règle d'alerte de Cloud Monitoring peut signaler un incident de Google par les journaux Service Health ; `more` et la bonne réponse de pe6-03 le disent d'ailleurs. C'est `what` qui a tort.
- **Correction proposée** : Remplacer par : « Tes propres métriques, elles, surveillent ton application. » / “Your own metrics watch your application.”
- **Preuve** : « The Service Health dashboard in the Google Cloud console shows incidents that are relevant to your project » https://docs.cloud.google.com/service-health/docs/overview
- **Preuve** : « To receive alerts on your mobile device, you can configure an alerting policy. » https://docs.cloud.google.com/service-health/docs/overview
- **Preuve** : « Personalized Service Health logs Service Health events in Cloud Logging, and lets you set up alerts based on these logs. » https://docs.cloud.google.com/service-health/docs/overview
- **À contrôler aussi** (règles d'alerte + surveillent ton application) : rien
- **Remarque** : Une alerte exige d'activer l'API Service Health ; le tableau de bord, non.

### faq/gcp-ops/objects/Règle d'alerte

- **Constat** (misleading) : Champ what : la fiche limite la règle d'alerte à « tes propres mesures » et l'oppose à l'état personnalisé des services. Une règle surveille aussi des journaux ou un résultat SQL, et c'est justement une règle d'alerte sur les journaux de Personalized Service Health qui prévient d'un incident de Google.
- **Correction proposée** : Écrire « Une condition sur tes mesures ou tes journaux, et qui prévenir. Elle peut aussi te prévenir d'un incident de Google, signalé par l'état personnalisé des services. » et aligner l'anglais.
- **Preuve** : « Alerting policies in Cloud Monitoring detect application and infrastructure issues by evaluating metric, log, or SQL query results. » https://docs.cloud.google.com/monitoring/alerts
- **Preuve** : « You can set up alerts for conditions such as when new incidents are reported, when existing incidents are updated, or when incidents for specific Google Cloud products or locations are created or updated. » https://docs.cloud.google.com/service-health/docs/overview
- **Preuve** : « To receive alerts on your mobile device, you can configure an alerting policy. » https://docs.cloud.google.com/service-health/docs/overview
- **Preuve** : « A list of notification channels that describe who to notify when action is required. » https://docs.cloud.google.com/monitoring/alerts
- **Preuve** : « Metric-absence conditions are met when a monitored time series has no data for a specific period, called the trigger absence time. » https://docs.cloud.google.com/monitoring/alerts
- **À contrôler aussi** (règle d'alerte + incident de Google) : rien
- **Remarque** : La durée ne concerne que les conditions sur métrique : une règle sur les journaux se déclenche dès qu'une ligne correspond.

### faq/gcp-run/objects/Fonction Cloud Run

- **Constat** (misleading) : `what` : « Avec un service, tu fournis l'image toi-même » est faux comme opposition. Un service se déploie aussi depuis le code source, et Google construit alors le conteneur (buildpacks ou Dockerfile).
- **Correction proposée** : Dire « Tu écris seulement une fonction, Google construit le conteneur. Avec un service, tu écris le serveur HTTP entier, en code source ou en image. L'ex-Cloud Functions. » et corriger l'anglais de même.
- **Preuve** : « In fact, building container images is optional. » https://docs.cloud.google.com/run/docs/overview/what-is-cloud-run
- **Preuve** : « This option uses Google Cloud's buildpacks and Cloud Build to automatically build container images from your source code » https://docs.cloud.google.com/run/docs/deploying-source-code
- **Preuve** : « You can deploy a service from a container, repository, or source code. » https://docs.cloud.google.com/run/docs/resource-model
- **À contrôler aussi** (service + l'image toi-même) : rien

### faq/gcp-run/objects/Pool de workers

- **Constat** (misleading) : `more` : « un service avec Pub/Sub push descend à zéro et coûte moins » est donné sans condition. Or la seconde de vCPU d'un pool coûte moins de la moitié de celle d'un service facturé à la requête (0,000011244 $ contre 0,000024 $, tarif par défaut) : avec un flux continu, c'est le pool qui peut coûter moins.
- **Correction proposée** : Écrire « … descend à zéro et coûte moins quand les messages sont irréguliers » ; en anglais « … scales to zero and costs less when messages come irregularly ».
- **Preuve** : « CPU (per vCPU-second) Active time $0.000024 » https://cloud.google.com/run/pricing
- **Preuve** : « CPU (per vCPU-second) $0.000011244 » https://cloud.google.com/run/pricing
- **Preuve** : « Worker pools are designed for workloads that don't rely on handling HTTP requests. » https://docs.cloud.google.com/run/docs/overview/what-is-cloud-run
- **Preuve** : « worker pools do not have a load balanced endpoint/URL and do not support autoscaling » https://docs.cloud.google.com/run/docs/deploy-worker-pools
- **À contrôler aussi** (Pub/Sub push + coûte moins) : rien
- **Remarque** : Le reste, dont la description, est juste. Une mise à l'échelle intégrée selon le processeur existe en préversion (https://docs.cloud.google.com/run/docs/configuring/workerpools/cpu-autoscaling), ce qui ne contredit pas « par défaut, tu fixes toi-même ».

### faq/gcp-sql/objects/Database Migration Service

- **Constat** (misleading) : Champ `what` (français et anglais) : « une fois, avec peu d'arrêt » associe deux options opposées. Chez Google, la migration « one-time » impose un arrêt ; c'est la migration continue qui le réduit, et l'opposition à Datastream « en continu » laisse croire que DMS ne copie pas en continu.
- **Correction proposée** : « Déplace une base vers Cloud SQL ou AlloyDB : il copie les changements en continu jusqu'à la bascule, avec peu d'arrêt. Datastream, lui, alimente l'analyse sans fin. » Même correction en anglais.
- **Preuve** : « Any applications that depend on the source database can experience downtime during the migration process because there can be no new writes to this database while the migration is in progress. » https://docs.cloud.google.com/database-migration/docs/overview
- **Preuve** : « Data replication is a continuous operation because it tracks and copies any changes made to the original database in real-time. » https://docs.cloud.google.com/database-migration/docs/overview
- **Preuve** : « The service supports database migrations into Cloud SQL and AlloyDB for PostgreSQL instances. » https://docs.cloud.google.com/database-migration/docs/overview
- **À contrôler aussi** (Database Migration Service + une fois) : faq/gcp-mig/objects/Database Migration Service

### faq/gcp-sql/objects/Instance Cloud SQL

- **Constat** (misleading) : `what` et `more` : après « une seule machine qui écrit », « Au-delà : AlloyDB » laisse croire qu'AlloyDB lève cette limite. Or un cluster AlloyDB n'a lui aussi qu'une instance primaire qui écrit ; il ne multiplie que les lectures. Même défaut en anglais.
- **Correction proposée** : `what` : « … une seule machine qui écrit. Plus de performance en PostgreSQL : AlloyDB. Écritures réparties ou monde entier : Spanner. » `more`, dernière phrase : « AlloyDB va plus vite mais garde une seule machine qui écrit ; seul Spanner répartit les écritures. » Reporter en anglais.
- **Preuve** : « Primary instance: provides read and write access to your data. Every cluster has exactly one primary instance. » https://docs.cloud.google.com/alloydb/docs/overview
- **Preuve** : « Read pool instance: provides read-only access to scale your workloads. » https://docs.cloud.google.com/alloydb/docs/overview
- **Preuve** : « Cloud SQL is a fully managed relational database service for MySQL, PostgreSQL, and SQL Server. » https://docs.cloud.google.com/sql/docs/introduction
- **Preuve** : « Spanner seamlessly handles growing datasets and demanding workloads with its horizontal read and » https://docs.cloud.google.com/spanner/docs/overview
- **À contrôler aussi** (AlloyDB + écri) : p1-10 ; pe1-02 ; faq/gcp-sql/items/Cloud SQL, AlloyDB ou Spanner ? ; faq/gcp-sql/objects/Cluster AlloyDB

### faq/gcp-vpc/objects/Cloud NGFW Enterprise

- **Constat** (misleading) : Champ `what`, en français et en anglais : « ne voient que ports et adresses » est faux. Une règle ordinaire filtre aussi selon le protocole, et désigne ses sources et ses cibles par tag réseau ou compte de service, ce que l'examen demande souvent.
- **Correction proposée** : Écrire « Les règles de pare-feu ordinaires ne lisent pas le contenu. » / « Ordinary firewall rules do not read the content. » Dans `more`, écrire « lit les adresses, le protocole et les ports ».
- **Preuve** : « The components enable you to target certain types of traffic, based on the traffic's protocol, destination ports, sources, and destinations. » https://docs.cloud.google.com/firewall/docs/firewalls
- **Preuve** : « One or more service accounts that identify network interfaces of VM instances in the same VPC network as the firewall rule. » https://docs.cloud.google.com/firewall/docs/firewalls
- **Preuve** : « the packets are sent to the firewall endpoint for Layer 7 inspection » https://docs.cloud.google.com/firewall/docs/about-intrusion-prevention
- **Preuve** : « Cloud IDS detects and alerts on threats, but it does not take action to prevent attacks or repair damage. » https://docs.cloud.google.com/intrusion-detection-system/docs/overview
- **À contrôler aussi** (pare-feu + ports + adresses) : faq/vpc/objects/AWS Network Firewall ; faq/gcp-lb/items/Cloud Armor ou pare-feu VPC ?
- **Remarque** : Le reste de la fiche est juste. Cloud Armor protège aussi des ressources sans répartiteur, comme des VM à IP externe.

### faq/gcp-vpc/objects/Private Service Connect

- **Constat** (misleading) : `what` (français et anglais) : « mène à un seul service » est faux pour les API de Google. Un seul endpoint y donne accès à un lot d'API (all-apis ou vpc-sc), ce que `more` laisse deviner (« aux API de Google »).
- **Correction proposée** : `what` : « Une adresse de ton réseau qui mène à un service publié ou aux API de Google, sans relier les réseaux. » / “An address in your network that leads to a published service or to Google APIs, without linking the networks.”
- **Preuve** : « Endpoints let you target a bundle of global Google APIs, or a regional or multi-regional Google API. » https://docs.cloud.google.com/vpc/docs/private-service-connect
- **Preuve** : « The all-apis bundle provides access to most Google APIs and services » https://docs.cloud.google.com/vpc/docs/about-accessing-google-apis-endpoints
- **Preuve** : « Traffic between consumer and producers uses NAT so that no IP address coordination or other shared resource dependencies exist between the consumer and producer VPC networks. » https://docs.cloud.google.com/vpc/docs/private-service-connect
- **Preuve** : « Consumer traffic that accesses producer services is unidirectional and can only access the service IP address, rather than having access to an entire peered VPC network. » https://docs.cloud.google.com/vpc/docs/private-service-connect
- **À contrôler aussi** (Private Service Connect + seul service) : pe1-37 ; faq/gcp-vpc/items/Peering ou Private Service Connect ?
- **Remarque** : Le reste est juste. Les questions liées p1-03 et pe1-37 parlent d'un service publié : « seul ce service » y est exact.

## À vérifier (2)

### faq/gcp-hyb/items/Combien de temps pour un Dedicated Interconnect ?

- **Constat** (sans preuve) : « Bien plus qu'un VPN » : aucune page officielle trouvée ne donne ni ne compare ce délai.
- **Correction proposée** : aucune
- **Preuve** : « You must send these LOA-CFAs to your vendor so that they can install your connections. » https://docs.cloud.google.com/network-connectivity/docs/interconnect/how-to/dedicated/retrieving-loas
- **Remarque** : La commande et le câblage sont prouvés. Aucune page trouvée ne donne la durée d'un Dedicated Interconnect, ne la compare à celle d'un VPN, ni ne conseille un HA VPN en attendant. La page Cross-Cloud Interconnect annonce « 1-4 weeks », mais pour un autre produit.

### faq/gcp-nosql/objects/Memorystore for Valkey

- **Constat** (misleading) : Champ `what` : aucune page ne réserve Valkey au neuf ni Memorystore for Redis à l'existant. Google recommande Valkey pour des besoins précis (copie entre régions, durabilité maximale) et s'engage à faire évoluer les deux. « Découpé en fragments » ne vaut qu'en mode cluster : sans lui, il n'y a qu'un fragment.
- **Correction proposée** : « Le cache en mémoire ouvert, compatible Redis : en mode cluster, il se découpe en fragments. À prendre s'il faut grandir ou copier vers une autre région, ce que Memorystore for Redis ne fait pas. »
- **Preuve** : « Google Cloud launches Memorystore for Valkey, a 100% open-source key-value service » https://cloud.google.com/blog/products/databases/announcing-memorystore-for-valkey
- **Preuve** : « Valkey 7.2 is fully compatible with Redis 7.2 and the most popular Redis clients » https://cloud.google.com/blog/products/databases/announcing-memorystore-for-valkey
- **Preuve** : « It lets you partition your data across multiple shards and is useful for applications with high volume or velocity of data. » https://docs.cloud.google.com/memorystore/docs/valkey/cluster-mode-enabled-and-disabled
- **Preuve** : « you must provision enough shards to serve the keyspace of your entire application » https://docs.cloud.google.com/memorystore/docs/valkey/product-overview
- **À contrôler aussi** (Valkey + neuf) : p6-06
- **Remarque** : Voir docs.cloud.google.com/memorystore/docs/redis/general-best-practices (Valkey conseillé pour la copie entre régions et la durabilité) et cloud.google.com/blog/products/databases/announcing-general-availability-of-memorystore-for-valkey (nouvelles fonctions promises aussi pour Memorystore for Redis).

## Remarques sur des textes validés (124)

- faq/gcp-ai/objects/Agent Search : « Tout régler » est un raccourci : le moteur RAG est configurable mais reste géré. Les recommandations personnalisées hors médias sont en préversion.
- faq/gcp-ai/objects/Ancrage (grounding) : « pas les faits » est un repère : l'ajustement adapte aussi les poids à un domaine. L'opposition vaut pour des faits qui changent, ce que confirme le billet Google cité, moins solide qu'une page de documentation.
- faq/gcp-ai/objects/AutoML et entraînement sur mesure : AutoML ne couvre plus le texte ni la vidéo (https://docs.cloud.google.com/vertex-ai/docs/deprecations), alors que https://docs.cloud.google.com/vertex-ai/docs/beginner/bqml cite encore la vidéo : les deux pages se contredisent. Le paiement pendant le seul entraînement vaut pour les jobs à la demande, pas pour un cluster réservé.
- faq/gcp-ai/objects/Débit réservé : La garantie et le prix fixe ne couvrent que le débit acheté : par défaut, le trafic en plus passe au paiement à l'usage.
- faq/gcp-ai/objects/Document AI : La relecture humaine est un bon conseil, mais la fonction intégrée « Human in the Loop » figure dans la liste des fonctions abandonnées de Document AI : elle se construit à part.
- faq/gcp-ai/objects/Gemini : Ne pas confondre Gemini Enterprise, l'assistant, avec Gemini Enterprise Agent Platform, nouveau nom de la plateforme Vertex AI. À partir du 12 janvier 2027, l'écriture du cache des modèles récents sera facturée 1,25 fois le prix d'entrée : le gain suppose des réutilisations.
- faq/gcp-ai/objects/Recherche vectorielle : La page ne donne pas l'ordre de grandeur « millions », seulement « massive datasets ». Le moteur RAG peut ranger ses vecteurs ailleurs que dans Vector Search, par exemple dans une base Spanner gérée.
- faq/gcp-ai/objects/Traitement par lots : Le paiement à l'usage Flex offre aussi environ 50 % de réduction : la moitié du prix n'est pas propre aux lots.
- faq/gcp-bq/objects/BigQuery Omni : Omni passe lui aussi par des tables BigLake ; la phrase reste juste, mais il serait utile de le dire (voir la fiche Table BigLake).
- faq/gcp-bq/objects/Paiement à la demande : Les éditions ne servent pas qu'à un usage stable : avec une base à 0 et l'ajustement automatique, elles suivent aussi un usage variable (docs.cloud.google.com/bigquery/docs/best-practices-costs).
- faq/gcp-bq/objects/Sécurité par colonne : Le masquage ne vaut que pour ceux qui ont le rôle Masked Reader ; sans aucun rôle, l'accès reste refusé (page column-data-masking-intro).
- faq/gcp-bq/objects/Table partitionnée : On peut aussi partitionner sur l'heure d'arrivée des données, ce qui reste un découpage par date.
- faq/gcp-bq/objects/Voyage dans le temps : Pour les sept jours de plus, le support ouvre désormais un accès temporaire et c'est toi qui restaures la table par une copie (page time-travel).
- faq/gcp-bq/objects/Vue matérialisée : Les deux notions ne s'excluent pas : une vue matérialisée peut aussi être autorisée (page authorized-views).
- faq/gcp-cicd/objects/API Gateway : Pour les quotas, la page d'API Gateway renvoie à celle de Cloud Endpoints, citée ici.
- faq/gcp-cicd/objects/Apigee : Transformation des formats : la liste des règles Apigee contient JSONtoXML et XMLtoJSON (reference-overview-policy), intitulés trop courts pour servir de citation.
- faq/gcp-cicd/objects/Cloud Build : Cloud Build sait aussi déployer (« build, test, and deploy ») ; la fiche ne le nie pas, elle réserve la promotion à Cloud Deploy.
- faq/gcp-cicd/objects/Cloud Deploy : En anglais, « release » désigne chez Cloud Deploy un objet qu'il crée lui-même ; Cloud Build construit l'image. « version » ou « image » éviterait l'ambiguïté.
- faq/gcp-cicd/objects/Drapeau de fonctionnalité : La page `doc` de la fiche ne parle pas de drapeaux de fonctionnalité : préférer app-lifecycle-manager/docs/overview. Le conseil de retirer les vieux drapeaux n'a pas de preuve Google trouvée.
- faq/gcp-cicd/objects/Gemini Cloud Assist : Depuis le 10 avril 2026, lancer une enquête (Investigations) est réservé aux clients Premium Support ou à ceux qui en ont demandé l'accès (cloud-assist/investigations). À mentionner éventuellement.
- faq/gcp-cicd/objects/Infrastructure Manager : L'aperçu (plan) est une étape à demander, pas un passage obligé avant chaque application.
- faq/gcp-cost/objects/Centre FinOps : « Tous les projets » se limite à un compte de facturation et aux projets autorisés. Les économies faites n'incluent pas l'arrêt des ressources inactives.
- faq/gcp-cost/objects/Étiquette (label) : L'opposition est un peu forcée : les tags sont eux aussi repris dans l'export de facturation (page tags-overview, ligne « Cloud Billing integration »), et poser un label demande aussi un droit IAM sur la ressource. La vraie différence est la condition dans les politiques.
- faq/gcp-cost/objects/Recommandations (Active Assist) : Le `what` ne parle que d'économies ; le `more` précise bien la sécurité et la fiabilité. Certaines recommandations (engagements CUD, projet abandonné) ne visent pas une ressource seule.
- faq/gcp-flux/objects/Clé d'ordre : Il faut aussi activer l'ordre sur l'abonnement, à sa création ; la clé seule ne suffit pas.
- faq/gcp-flux/objects/Cloud Scheduler : Aucune page ne dit mot pour mot que Cloud Scheduler ignore les dépendances entre étapes ; cela se déduit de son rôle : envoyer une requête à une cible selon un horaire.
- faq/gcp-flux/objects/Cloud Tasks : « Tous les abonnés » vaut pour tous les abonnements : plusieurs receveurs d'un même abonnement pull se partagent les messages.
- faq/gcp-flux/objects/Eventarc : Eventarc accepte aussi des événements d'applications maison et de services tiers, pas seulement de Google Cloud ; la fiche n'écrit pas d'exclusivité.
- faq/gcp-flux/objects/Livraison unique : Livraison unique et ordre peuvent s'activer ensemble sur un même abonnement pull.
- faq/gcp-flux/objects/Managed Service for Apache Spark : « Pour du neuf, prends Dataflow » est un conseil, pas une règle, et la preuve ne couvre que le flux : la page managed-spark/docs/concepts/overview recommande aussi le mode sans serveur pour de nouvelles applications Spark.
- faq/gcp-flux/objects/Pipeline Dataflow : Dataflow exécute toujours du Beam, mais on peut s'en servir sans écrire de code : modèles fournis par Google et éditeur visuel (job builder).
- faq/gcp-gce/objects/Autoscaler : 60 % est un exemple, la page donne 75 %. L'horaire doit être avancé du temps de démarrage : les VM ne sont pas prêtes à l'heure de début. Le conseil sur l'image personnalisée n'a pas de citation.
- faq/gcp-gce/objects/Disque régional : L'absence de protection contre une suppression ou une erreur se déduit de la réplication synchrone, sans phrase directe. La garantie vaut quand les deux répliques sont synchronisées.
- faq/gcp-gce/objects/Famille de machines : « Équilibre » pour N4 est une preuve faible : Google parle de souplesse et de coût. Certaines séries acceptent aussi une taille personnalisée.
- faq/gcp-gce/objects/Hyperdisk : Régler IOPS et débit tous les deux vaut pour Hyperdisk Balanced. Sur Extreme, seul l'IOPS se règle ; sur Throughput et ML, seul le débit.
- faq/gcp-gce/objects/Réservation : Google parle d'un « high level of assurance », pas d'une garantie absolue.
- faq/gcp-gce/objects/Snapshot : Le renvoi vers l'image de machine a une limite, détaillée dans le verdict de la fiche Image de machine : VM avec Hyperdisk exclues.
- faq/gcp-gce/objects/Type de machine personnalisé : La page machine-resource ne cite que les séries N et E, mais la page de création d'une VM personnalisée ajoute la série G2 de la famille accélérateur : https://docs.cloud.google.com/compute/docs/machine-resource et https://docs.cloud.google.com/compute/docs/instances/creating-instance-with-custom-machine-type
- faq/gcp-gcs/objects/Autoclass : Deux exceptions non dites : un objet de moins de 128 Kio reste toujours en Standard, et l'activation sur un bucket existant peut facturer lecture et suppression anticipée une fois.
- faq/gcp-gcs/objects/Cycle de vie : La preuve du « jamais » est le tableau des transitions permises, qui ne va que vers des classes plus froides. La durée de 90 jours est un exemple de l'auteur ; celui de Google prend 365 jours.
- faq/gcp-gcs/objects/NetApp Volumes : « Ne fait que NFS » : la page Filestore ne liste que NFSv3 et NFSv4.1 ; aucune phrase n'écrit l'exclusion mot pour mot.
- faq/gcp-gcs/objects/Transfer Appliance : Les durées sont théoriques, à débit plein. Le mode en ligne de l'appareil permet aussi d'envoyer les données par le réseau.
- faq/gcp-gke/items/Autopilot accepte-t-il un pod privilégié ? : La liste n'est plus réservée aux partenaires : « Eligible GKE customers can also create allowlists for customer-owned privileged workloads » (https://docs.cloud.google.com/kubernetes-engine/docs/how-to/run-autopilot-partner-workloads). La page https://docs.cloud.google.com/kubernetes-engine/docs/concepts/autopilot-security ne cite encore que les partenaires.
- faq/gcp-gke/objects/Autoscaling horizontal (HPA) : Les demandes ne sont nécessaires que pour une cible en pourcentage, pas pour une métrique externe.
- faq/gcp-gke/objects/Autoscaling vertical (VPA) : Exceptions : autoscaling multidimensionnel (HPA sur le processeur, VPA sur la mémoire) et HPA rightsizing, en préversion.
- faq/gcp-gke/objects/Config Sync : « Refusait » et « en fin de vie » font croire que Policy Controller est déjà arrêté : il est déprécié depuis le 12 novembre 2026, mais pris en charge jusqu'au 31 décembre 2027 (GKE 1.39 ne l'accepte plus). L'anglais « deprecated » est plus exact ; « déprécié » conviendrait en français.
- faq/gcp-gke/objects/Fenêtre de maintenance : GKE peut passer outre la fenêtre et l'exclusion pour une faille critique ; la question liée pe2-06 le dit, pas la fiche.
- faq/gcp-gke/objects/GKE Sandbox : Les pages officielles divergent : https://docs.cloud.google.com/kubernetes-engine/docs/concepts/sandbox-pods décrit désormais deux technologies au choix, gVisor et microVM (GKE 1.37 et plus), alors que https://docs.cloud.google.com/kubernetes-engine/docs/best-practices/enterprise-multitenancy ne cite que gVisor. « Il place gVisor » reste vrai pour le type classique ; « le plus souvent gVisor » serait plus durable.
- faq/gcp-gke/objects/Règle réseau Kubernetes : La phrase sur la règle de pare-feu VPC n'a pas de citation directe.
- faq/gcp-hyb/objects/Chiffrement sur Interconnect : Avec Partner Interconnect, la figure 2 de la page MACsec montre un chiffrement entre Google et le routeur de l'opérateur, pas jusqu'à ton routeur.
- faq/gcp-hyb/objects/Cross-Cloud Interconnect : Il existe aussi Partner Cross-Cloud Interconnect, par un opérateur ou un cloud partenaire, à ne pas confondre avec Partner Interconnect.
- faq/gcp-hyb/objects/HA VPN : « Prêt en peu de temps » n'a pas de phrase officielle dédiée. HA VPN peut aussi passer par Interconnect.
- faq/gcp-hyb/objects/Hub Network Connectivity Center : Des plages qui se chevauchent sont tolérées si on les exclut de l'export vers le hub (exclude export ranges).
- faq/gcp-hyb/objects/Partner Interconnect : « Débit plus petit » vaut pour la connexion : un rattachement VLAN va de 50 Mbit/s à 50 Gbit/s dans les deux produits.
- faq/gcp-hyb/objects/Zone de transfert : « Vers le site » décrit l'usage hybride courant ; la cible peut aussi être un serveur DNS du même VPC ou une adresse joignable par internet (zones-overview).
- faq/gcp-hyb/objects/Zone privée : Depuis le site, une zone privée est aussi joignable à travers le VPC autorisé, avec une règle de serveur entrant. Avec un VPC partagé, la documentation offre aussi la liaison entre projets (cross-project binding) depuis un projet de service.
- faq/gcp-hyb/objects/Zone publique : La citation sur le TTL vient d'une page sur la bascule d'un répartiteur, pas sur le déplacement d'un site.
- faq/gcp-iam/objects/Allow policy : « Il faut une deny policy » : les Unified Access Policies savent aussi interdire (https://docs.cloud.google.com/iam/docs/unified-access-policies), mais elles sont en Preview, donc hors examen. Une principal access boundary bloque aussi l'accès, par le périmètre et non par la permission.
- faq/gcp-iam/objects/Basic role : `what` ne cite que les trois anciens noms (Owner, Editor, Viewer) ; `more` rétablit les noms actuels.
- faq/gcp-iam/objects/Folder : Un dossier peut aussi contenir d'autres dossiers ; la fiche ne le dit pas, sans le nier.
- faq/gcp-iam/objects/IAM recommender : Il peut aussi proposer de retirer le rôle, pas seulement de le réduire.
- faq/gcp-iam/objects/Policy Troubleshooter : Il lit aussi les principal access boundaries, mais cette partie est en Preview.
- faq/gcp-iam/objects/Service agent : « Tu ne crées pas ce compte » : on peut en déclencher la création à l'avance (https://docs.cloud.google.com/iam/docs/create-service-agents), et il faut alors lui donner ses rôles soi-même. « Après l'activation d'une API » : Google précise que le moment de création peut changer.
- faq/gcp-iam/objects/Tag : « posées avec un droit IAM » n'est pas ce qui distingue le tag : la même page dit que poser un label demande aussi un rôle IAM. La vraie différence est la lecture par les politiques et l'héritage.
- faq/gcp-iam/objects/Workload Identity Federation : « en OIDC ou en SAML » n'est pas complet : il existe aussi un type de fournisseur propre à AWS et l'authentification par certificat X.509.
- faq/gcp-lb/items/Un NEG sans serveur a-t-il un contrôle de santé ? : Les deux moyens demandent un Application Load Balancer externe mondial ou interne entre régions, et la santé de service une sonde readiness. La détection d'anomalies écarte la plupart des nouvelles demandes, pas toutes.
- faq/gcp-lb/objects/Application Load Balancer interne : « Les deux externes » désigne le mondial et le régional de la fiche. Google liste aussi un troisième mode externe, le classique : à préciser si la fiche est lue seule.
- faq/gcp-lb/objects/Carte d'URL : Elle peut aussi choisir un bucket de backend, comme le dit l'exemple de `more`.
- faq/gcp-lb/objects/Clé de cache : Vrai pour un service de backend, où le protocole compte aussi par défaut. Pour un bucket, la clé par défaut omet l'hôte, le protocole et la plupart des paramètres.
- faq/gcp-lb/objects/Cookie signé : La phrase sur l'URL signée figure maintenant deux fois, dans `what` et dans `more`.
- faq/gcp-lb/objects/Network Load Balancer passthrough : Il accepte aussi ESP, GRE et ICMP. La documentation décrit en plus une version externe mondiale, plus seulement régionale : la fiche ne dit pas le contraire.
- faq/gcp-lb/objects/Network Load Balancer proxy : « Toujours un Application Load Balancer » : la documentation le recommande, sans l'imposer.
- faq/gcp-lb/objects/Protection adaptative : Sans Cloud Armor Enterprise, l'alerte de base ne contient ni signature ni règle proposée : la règle citée dans `what` dépend donc aussi de cet abonnement.
- faq/gcp-mig/numbers/Moins que cela pour recevoir un Transfer Appliance et y copier 300 To. Puis il faut le renvoyer. : Les données sont ensuite accessibles sous 10 jours ouvrés de plus. Le mode en ligne évite d'attendre le renvoi pour la copie.
- faq/gcp-mig/objects/BigQuery Migration Service : Le service de validation des données est encore en préversion (Preview). Google parle de « cas d'usage » plutôt que de rapports.
- faq/gcp-mig/objects/Datastream : Datastream copie aussi l'existant au départ (backfill) ; la fiche ne le dit pas, sans le nier.
- faq/gcp-mig/objects/Déplacer et améliorer (replatform) : Google distingue aussi « re-architect » (découper un monolithe en microservices) de « refactor » ; la fiche réunit les deux, ce qui reste juste en gros.
- faq/gcp-mig/objects/Google Cloud VMware Engine : « Plus cher que des VM ajustées » n'a pas de preuve officielle directe dans les pages lues.
- faq/gcp-mig/objects/Migrate to Virtual Machines : Le réseau isolé du clone de test est un conseil, sans preuve dans les pages lues.
- faq/gcp-mig/objects/Outil gcloud storage : La commande gcloud sait aussi reprendre après une erreur : la reprise n'est pas réservée à Storage Transfer Service.
- faq/gcp-mig/objects/Transfer Appliance : Le seuil de Google est plus bas que « des mois » : la page Transfer Appliance le conseille dès qu'un envoi réseau prendrait plus d'une semaine. Il existe aussi un mode en ligne sans attendre le renvoi.
- faq/gcp-mig/objects/Transformer ou reconstruire (refactor, rebuild) : « Le plus cher » : preuve indirecte (temps et effort) ; la page dit aussi qu'un rachat en SaaS peut coûter bien plus cher.
- faq/gcp-nosql/items/Comment éviter un cache périmé ? : Preuve indirecte : ces pages parlent des caches d'Apigee et de Cloud CDN, pas de Memorystore, et la seconde donne la règle dans l'autre sens (contenu stable, expiration longue).
- faq/gcp-nosql/items/Un cluster ou plusieurs pour Bigtable ? : Avec un routage vers un seul cluster, la bascule vers le secours est manuelle : à préciser si la place le permet.
- faq/gcp-nosql/objects/Document et collection : Le conseil de ranger les gros fichiers dans Cloud Storage est cohérent avec la limite de taille d'un document, mais aucune page citable ne l'énonce.
- faq/gcp-nosql/objects/Instance et cluster Bigtable : « Quelques gigaoctets » est un repère d'examen : la page citée ne donne plus de volume minimal.
- faq/gcp-ops/items/Comment vérifier un plan de reprise ? : « Pour de vrai » ne veut pas dire en production : la même page préfère un environnement de préproduction ou de test qui copie la production.
- faq/gcp-ops/objects/Agent Ops : L'agent collecte aussi les traces. La page cite « memory metrics » parmi ses métriques, passage trop court pour servir de citation.
- faq/gcp-ops/objects/Budget d'erreur : L'arrêt des nouveautés est une politique d'équipe, pas un effet du service ; Google parle de ralentir ou d'arrêter les mises en production.
- faq/gcp-ops/objects/Filtre d'exclusion : Exclure les VPC Flow Logs de Logging fait payer leur génération, d'après la page des tarifs. Les journaux d'administration ne s'excluent pas de _Required, mais un récepteur personnalisé peut les écarter de sa propre destination.
- faq/gcp-ops/objects/Indicateur (SLI) : « Deux ou trois, pas vingt » est un conseil d'usage, sans chiffre trouvé dans la documentation Google Cloud.
- faq/gcp-ops/objects/Objectif (SLO) : `what` dit « souvent moins strict », `more` l'affirme sans nuance ; Google écrit « normally ». La plupart du temps vrai, à harmoniser au besoin.
- faq/gcp-ops/objects/Récepteur de journaux : Exception : vers un bucket de journaux du même projet, Cloud Logging autorise le récepteur sans compte de service. « Même futurs » se déduit de « all of its child resources », sans phrase explicite.
- faq/gcp-ops/objects/Secours froid, tiède ou chaud : Google parle de ressources minimales en secours froid (sauvegardes, réseau), pas de rien du tout. Les durées « en heures » et « en minutes » sont des ordres de grandeur : Google situe la reprise tiède entre une heure et un jour (page disaster-recovery).
- faq/gcp-run/objects/Cloud Tasks : « Sans régler le rythme » est déduit de deux pages (Eventarc s'appuie sur Pub/Sub, et Pub/Sub ne contrôle pas le débit) ; aucune page ne l'écrit telle quelle.
- faq/gcp-run/objects/Concurrence : La fiche ne dit pas que la concurrence est un plafond, que Cloud Run peut ne pas atteindre : « Le nombre maximal de requêtes… » serait plus exact.
- faq/gcp-run/objects/Identité du service : « Souvent trop puissant » vaut surtout pour les organisations anciennes : depuis le 3 mai 2024, une nouvelle organisation ne donne plus le rôle Éditeur à ce compte.
- faq/gcp-run/objects/Instances minimales : « Sans démarrage à froid » vaut pour les instances du plancher : au-delà, une nouvelle instance démarre encore à froid.
- faq/gcp-run/objects/Réglage d'entrée : Désactiver l'adresse run.app est une autre façon de fermer le contournement ; le « sinon » reste juste avec les réglages par défaut.
- faq/gcp-sec/architectures/Un mot de passe jamais dans le code : Avec une variable d'environnement, le secret est lu au démarrage de l'instance : il faut alors redéployer, sans toucher au code.
- faq/gcp-sec/items/Secret Manager change-t-il le mot de passe seul ? : La fonction est en disponibilité générale selon les notes de version (https://docs.cloud.google.com/secret-manager/docs/release-notes), qui ne citent que PostgreSQL et SQL Server, pas MySQL. Le secret doit être créé avec le type « Cloud SQL DB credentials ».
- faq/gcp-sec/objects/Access Transparency : « Qui » veut dire lieu, employeur et métier de l'employé Google, pas son nom.
- faq/gcp-sec/objects/Chemin d'attaque : Les chemins d'attaque demandent Security Command Center Premium ou Enterprise activé au niveau de l'organisation.
- faq/gcp-sec/objects/Clé gérée par le client (CMEK) : L'arrêt n'est pas immédiat (délai de propagation), et certains services peuvent perdre les données si la clé reste désactivée trop longtemps (https://docs.cloud.google.com/kms/docs/cmek).
- faq/gcp-sec/objects/Cloud External Key Manager : Pour l'accès par VPC, Google parle de disponibilité : « plus fiable » serait plus exact que « plus sûr » (« safer »).
- faq/gcp-sec/objects/Cloud HSM : La page Cloud HSM (https://docs.cloud.google.com/kms/docs/hsm) cite aussi FIPS 140-3 niveau 3 pour une partie des modules.
- faq/gcp-sec/objects/Découverte des données : « Elle ne masque rien » se déduit de la séparation des services ; aucune page ne le dit mot pour mot.
- faq/gcp-sec/objects/Google Security Operations : La plateforme comprend aussi un volet SOAR (dossiers et playbooks), que la fiche résume par « répond aux incidents ».
- faq/gcp-sec/objects/Jeton réversible : Masquage définitif : dans le tableau de la page, la colonne « Can Reverse » est vide pour CharacterMaskConfig ; la citation ne montre que le remplacement par un caractère fixe.
- faq/gcp-sec/objects/Rotation de secret : La rotation automatique pour Cloud SQL est en disponibilité générale selon les notes de version.
- faq/gcp-sec/objects/Sensitive Data Protection : L'opposition n'est pas étanche : Model Armor s'appuie sur Sensitive Data Protection pour repérer les données sensibles dans les échanges.
- faq/gcp-sql/numbers/Cloud SQL Enterprise Plus en haute disponibilité, maintenance comprise. Et Spanner dans une région. : « maintenance comprise » : la page editions-intro affiche « 99.99% (includes maintenance) », trop court pour être cité.
- faq/gcp-sql/objects/Cluster AlloyDB : « Écrire partout » simplifie : dans Spanner multi-région, l'application peut écrire de partout, mais chaque écriture passe par la région leader (docs.cloud.google.com/spanner/docs/instance-configurations). L'absence de MySQL et de SQL Server se déduit de « PostgreSQL-compatible » ; aucune page ne l'écrit en négatif.
- faq/gcp-sql/objects/Datastream : Pour SQL Server, Datastream peut aussi lire des tables de changements au lieu du journal (docs.cloud.google.com/datastream/docs/sources-sqlserver).
- faq/gcp-sql/objects/Haute disponibilité : L'interdiction de lecture est écrite sur la page MySQL ; la page PostgreSQL décrit la même architecture sans cette phrase.
- faq/gcp-sql/objects/Instance Spanner : « Cloud SQL coûte moins » est un conseil d'examen, sans citation : la documentation ne compare pas les deux prix. Le multi-région demande l'édition Enterprise Plus.
- faq/gcp-sql/objects/Regroupement de connexions : 500 instances est un exemple de l'auteur. PgBouncer n'est pas cité dans les pages lues.
- faq/gcp-vpc/objects/Connectivity Tests : Dans certains cas, l'outil envoie aussi de vrais paquets de sonde (analyse du plan de données). Les Flow Logs ne montrent qu'un échantillon de ce qui a circulé. La fiche ne dit pas le contraire.
- faq/gcp-vpc/objects/Network Connectivity Center : Le passage entre sites demande d'activer le transfert de site à site, et toutes ces branches doivent être dans le même VPC.
- faq/gcp-vpc/objects/Périmètre VPC Service Controls : Le périmètre ne protège que les services pris en charge et déclarés dedans.
- faq/gcp-vpc/objects/Private services access : « Private Service Connect n'en demande pas » : preuve indirecte (l'option --allocated-ip-range-name de Cloud SQL est refusée avec Private Service Connect). L'endpoint prend tout de même une adresse dans un sous-réseau du client. Cloud SQL recommande désormais Private Service Connect plutôt que private services access.
- faq/gcp-vpc/objects/Service attachment : Une adresse par endpoint est la valeur par défaut ; on peut en régler deux.
- faq/gcp-vpc/objects/VPC Flow Logs : Deux pages officielles semblent se contredire sur les paquets entrants refusés : https://docs.cloud.google.com/vpc/docs/flow-logs dit qu'ils ne sont pas échantillonnés, https://docs.cloud.google.com/vpc/docs/about-flow-logs-records décrit un enregistrement séparé pour ces rejets. La fiche concilie les deux.
- faq/gcp-vpc/objects/VPC partagé : Seule exception entre organisations : le temps d'une migration de projets.
