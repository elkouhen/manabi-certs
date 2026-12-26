# Relecture du 2026-12-26

57 textes relus, 3 lots sur 3.

## Problèmes avec preuve retrouvée (6)

### faq/sagemaker/items/Peut-on descendre à zéro instance ?

- **Constat** (misleading) : Champ `a` : « les requêtes échouent alors » s'applique aux deux modes cités, or en asynchrone elles attendent dans la file jusqu'au redémarrage ; seul le temps réel renvoie une erreur. De plus, « le serverless ne facture rien au repos » est faux avec la concurrence provisionnée, qui se paie.
- **Correction proposée** : « Oui. En asynchrone, les requêtes attendent en file ; en temps réel avec des inference components, elles échouent jusqu'au redémarrage. Le serverless ne facture rien au repos, sauf concurrence provisionnée. » Même correction en anglais.
- **Preuve** : « Requests that are received when there are zero instances are queued for processing once the endpoint scales up. » https://docs.aws.amazon.com/sagemaker/latest/dg/async-inference-autoscale.html
- **Preuve** : « During that time, any attempts to invoke the endpoint will produce an error. » https://docs.aws.amazon.com/sagemaker/latest/dg/endpoint-auto-scaling-zero-instances.html
- **Preuve** : « You pay only for what you use and not for idle time. » https://docs.aws.amazon.com/sagemaker/latest/dg/deploy-model-options.html
- **Preuve** : « For Serverless Inference with Provisioned Concurrency, you pay for the compute capacity used to process inference requests, billed by the millisecond, and the amount of data processed. You also pay for Provisioned Concurrency usage, based on the memory configured, duration provisioned, and the amount of concurrency enabled. » https://docs.aws.amazon.com/sagemaker/latest/dg/serverless-endpoints.html
- **À contrôler aussi** (zéro instance + requêtes + échouent) : rien

### faq/sagemaker/objects/JumpStart

- **Constat** (misleading) : Champ more : « déployé dans ton compte et ton VPC » est faux par défaut ; sans réglage, aucun VPC n'est utilisé.
- **Correction proposée** : Écrire « déployé dans ton compte, et dans ton VPC si tu l'indiques ».
- **Preuve** : « default encryption is used; no Amazon VPC is used » https://docs.aws.amazon.com/sagemaker/latest/dg/jumpstart-deploy.html
- **Preuve** : « For publicly available models, you are charged SageMaker AI infrastructure charges based on the instance used. » https://aws.amazon.com/sagemaker/ai/faqs/
- **À contrôler aussi** (JumpStart + ton VPC) : rien

### faq/sagemaker/objects/Real-time endpoint

- **Constat** (misleading) : Champ more : « 60 secondes de calcul » ne vaut que pour une réponse ordinaire ; AWS accorde 8 minutes à une réponse en streaming.
- **Correction proposée** : Écrire « 60 secondes de calcul (8 minutes en streaming) ».
- **Preuve** : « Real-time inference can support payload sizes up to 25 MB and processing times of 60 seconds for regular responses and 8 min for streaming responses. » https://docs.aws.amazon.com/sagemaker/latest/dg/deploy-model-options.html
- **Preuve** : « we strongly recommend that you deploy multiple instances for each production endpoint » https://docs.aws.amazon.com/sagemaker/latest/dg/deployment-best-practices.html
- **À contrôler aussi** (60 secondes + calcul) : rien

### faq/sagemaker/objects/SageMaker domain

- **Constat** (misleading) : Champ more : « il faut alors des endpoints vers S3 et SageMaker » présente comme obligatoire une option ; une passerelle NAT convient aussi en mode VPC only.
- **Correction proposée** : Écrire « il faut alors des endpoints vers S3 et SageMaker, ou une passerelle NAT ».
- **Preuve** : « you won't be able to run Studio unless your VPC has an interface endpoint to the SageMaker API and runtime, or a NAT gateway with internet access » https://docs.aws.amazon.com/sagemaker/latest/dg/studio-updated-and-internet-access.html
- **Preuve** : « All SageMaker AI traffic is through the specified Amazon VPC and subnets. » https://docs.aws.amazon.com/sagemaker/latest/dg/onboard-vpc.html
- **À contrôler aussi** (VPC only + endpoints) : rien

### faq/sagemaker/objects/SageMaker Pipelines

- **Constat** (wrong) : Champ more : « une étape sans changement est reprise du cache » est faux par défaut ; le cache est désactivé et s'active étape par étape, avec un délai.
- **Correction proposée** : Écrire « si tu actives le cache, une étape sans changement est reprise ».
- **Preuve** : « You must opt in to step caching — it is off by default. » https://docs.aws.amazon.com/sagemaker/latest/dg/pipelines-caching.html
- **Preuve** : « There is no additional charge for SageMaker Pipelines. » https://aws.amazon.com/sagemaker/ai/faqs/
- **À contrôler aussi** (Pipelines + cache) : rien

### faq/sagemaker/objects/Shadow variant

- **Constat** (contradiction) : Champ more : « ses réponses sont seulement enregistrées » est inexact : AWS laisse le choix de les écarter ou de les journaliser. La question e1-08 (« écartées ou journalisées ») a raison.
- **Correction proposée** : Écrire « ses réponses sont écartées ou enregistrées ».
- **Preuve** : « You can choose to discard or log » https://docs.aws.amazon.com/sagemaker/latest/dg/shadow-tests.html
- **Preuve** : « Only the responses of the production variant are returned to the calling application. » https://docs.aws.amazon.com/sagemaker/latest/dg/shadow-tests.html
- **À contrôler aussi** (shadow + enregistrées) : rien

## À vérifier (1)

### faq/sagemaker/objects/Model

- **Constat** (sans preuve) : Champ more : ni « la créer ne coûte rien » ni « se crée d'ordinaire depuis le Model Registry » n'a de preuve trouvée.
- **Correction proposée** : Écrire « elle peut se créer depuis le Model Registry ».
- **Preuve** : « you specify the Docker image that contains inference code, artifacts (from prior training), and a custom environment map » https://docs.aws.amazon.com/sagemaker/latest/APIReference/API_CreateModel.html
- **Preuve** : « Use this API to create a model if you want to use SageMaker hosting services or run a batch transform job. » https://docs.aws.amazon.com/sagemaker/latest/APIReference/API_CreateModel.html
- **Remarque** : Le reste de la fiche est prouvé (image, artefacts, rôle IAM, endpoint ou batch transform). Aucune page ne dit que la créer ne coûte rien ni qu'elle se crée d'ordinaire depuis le Model Registry : AWS décrit cette voie comme une possibilité parmi d'autres.

## Remarques sur des textes validés (19)

- faq/sagemaker/architectures/Modèle exposé à une application : C'est un choix d'architecture : un client signé avec IAM peut aussi appeler InvokeEndpoint directement.
- faq/sagemaker/intro : La surveillance passe désormais par des solutions open source pour les nouveaux clients, Model Monitor leur étant fermé.
- faq/sagemaker/items/Comment détecter la dérive d'un modèle ? : Nouveauté distincte : une surveillance en ligne managée existe pour les modèles de langage (SageMaker AI optimizer). Elle ne remplace pas la détection de dérive prédictive.
- faq/sagemaker/items/Comment garder l'entraînement privé ? : Sur les instances Nitro à stockage local, on ne peut pas demander de clé KMS pour le volume : il est chiffré par le matériel.
- faq/sagemaker/items/Comment héberger plusieurs grands modèles ? : « S'ajuste seul » veut dire indépendamment des autres modèles (l'anglais est clair) ; l'ajustement automatique demande une politique de scaling par composant.
- faq/sagemaker/items/JumpStart ou Bedrock ? : Exception : pour les modèles de Bedrock Marketplace, on choisit le type et le nombre d'instances de l'endpoint.
- faq/sagemaker/items/Quelles limites pour chaque mode ? : Les 60 secondes valent pour une réponse classique ; une réponse en streaming peut durer 8 minutes.
- faq/sagemaker/items/Training job ou HyperPod ? : « Ponctuel » n'est prouvé qu'indirectement, par contraste avec le cluster persistant. Le remplacement automatique dépend du réglage de récupération des nœuds (Automatic, recommandé).
- faq/sagemaker/numbers/Les limites d'un appel en temps réel. : Les 60 secondes valent pour une réponse classique ; une réponse en streaming peut durer 8 minutes.
- faq/sagemaker/objects/Endpoint configuration : La clé KMS ne chiffre pas le stockage local de certaines instances Nitro, que le matériel chiffre déjà.
- faq/sagemaker/objects/HyperPod cluster : La reprise automatique du job suppose que l'auto-resume est activé.
- faq/sagemaker/objects/Inference component : Le nombre de copies ne varie seul que si un auto scaling est configuré.
- faq/sagemaker/objects/Inference Recommender : Aucune phrase AWS trouvée pour « les instances d'essai sont payées ».
- faq/sagemaker/objects/Model Registry : L'événement ne déploie rien seul : il faut une règle ou un pipeline CI/CD qui y réagit.
- faq/sagemaker/objects/Notebook instance : La comparaison d'AWS porte sur Studio Classic, l'ancienne interface.
- faq/sagemaker/objects/Processing job : L'entrée peut aussi venir d'Athena ou de Redshift.
- faq/sagemaker/objects/SageMaker Clarify : AWS cite SHAP, pandas et scikit-learn comme remplaçants ; Fairlearn n'y figure pas.
- faq/sagemaker/objects/Serverless endpoint : La provisioned concurrency se paie même sans appel : « pas d'appel, pas de facture » vaut pour le mode à la demande.
- faq/sagemaker/objects/Training job : Exception : un warm pool, activé sur demande, garde les instances allumées et facturées après l'entraînement.
