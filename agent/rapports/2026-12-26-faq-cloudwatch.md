# Relecture du 2026-12-26

71 textes relus, 3 lots sur 3.

## Problèmes avec preuve retrouvée (8)

### faq/cloudwatch/items/Comment surveiller plusieurs comptes ?

- **Constat** (wrong) : Champ a : « sans les copier » est faux pour les traces. X-Ray copie les traces de chaque compte source vers les comptes de surveillance (cinq au plus) ; la première copie est gratuite, les suivantes sont facturées.
- **Correction proposée** : Remplacer la fin par « un compte central lit métriques, logs et traces des autres. Seules les traces sont copiées. » et corriger l'anglais de même (« Only traces are copied. »).
- **Preuve** : « Traces are copied from each source account to up to five monitoring accounts. » https://docs.aws.amazon.com/xray/latest/devguide/xray-console-crossaccount.html
- **Preuve** : « A monitoring account is a central AWS account that can view and interact with observability data generated from source accounts. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-Unified-Cross-Account.html
- **Preuve** : « allows you to query logs in place across accounts without copying data » https://docs.aws.amazon.com/AmazonS3/latest/userguide/sal-cw-enabling.html
- **À contrôler aussi** (traces + sans les copier) : d5-16

### faq/cloudwatch/objects/CloudWatch agent

- **Constat** (misleading) : « more » : « Sans lui, ni mémoire, ni disque, ni fichiers de logs dans CloudWatch ». Exclusivité fausse : Fluent Bit envoie aussi des fichiers de logs de l'hôte à CloudWatch Logs, et un collecteur OpenTelemetry peut y envoyer métriques et logs.
- **Correction proposée** : « Par défaut, EC2 n'envoie ni mémoire, ni disque, ni fichiers de logs : l'agent est la réponse habituelle. » Même correction en anglais.
- **Preuve** : « Logs from /var/log/dmesg, /var/log/secure, and /var/log/messages » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/Container-Insights-setup-logs-FluentBit.html
- **Preuve** : « You need to configure your OpenTelemetry collector to start sending metrics to CloudWatch. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-OTLPEndpoint.html
- **Preuve** : « collects metrics, logs, and traces from your Amazon EC2 instances, on-premises servers, and containerized applications » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/Install-CloudWatch-Agent.html
- **Preuve** : « Attach CloudWatchAgentServerPolicy to the role or user on every instance that runs the agent. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/create-iam-roles-for-cloudwatch-agent-commandline.html
- **À contrôler aussi** (CloudWatch agent + Sans lui) : rien
- **Remarque** : Le guide EC2 Auto Scaling dit bien qu'il « faut » l'agent pour la mémoire : à l'examen, l'agent reste la bonne réponse. Seule la phrase absolue est à corriger.

### faq/cloudwatch/objects/Embedded metric format (EMF)

- **Constat** (misleading) : more : « Un metric filter fait de même à partir de logs existants » laisse croire qu'il relit les logs déjà stockés. Il ne compte que les événements reçus après sa création, comme le disent la fiche Metric filter et la question d5-47.
- **Correction proposée** : Écrire : « Un metric filter fait de même sans changer le format des logs, mais seulement pour les nouveaux. » Même correction en anglais.
- **Preuve** : « Filters do not retroactively filter data. Filters only publish the metric data points for events that happen after the filter was created. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/MonitoringLogData.html
- **Preuve** : « CloudWatch automatically extracts the custom metrics so that you can visualize and alarm on them » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Embedded_Metric_Format.html
- **Preuve** : « In CloudWatch, there are two metric ingestion mechanisms: EMF (async) and PutMetricData API (sync). » https://docs.aws.amazon.com/powertools/python/latest/core/metrics/
- **À contrôler aussi** (metric filter + logs existants) : rien
- **Remarque** : Le reste est juste et s'accorde avec e5-10. AWS conseille maintenant OpenTelemetry pour la plupart des nouveaux usages ; EMF garde son intérêt sur Lambda.

### faq/cloudwatch/objects/Internet Monitor

- **Constat** (misleading) : « more » : « Tu lui donnes tes VPC, load balancers ou distributions ». Parmi les load balancers, AWS n'accepte que les Network Load Balancers ; un ALB ne s'ajoute pas comme ressource, il se suit par son VPC.
- **Correction proposée** : Remplacer « load balancers » par « Network Load Balancers » (EN : « Network Load Balancers »).
- **Preuve** : « The resources that you add, Amazon Virtual Private Cloud VPCs, Network Load Balancers (NLBs), CloudFront distributions, or WorkSpaces directories, provide the information for Internet Monitor » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-IM-get-started.html
- **Preuve** : « Internet Monitor stores internet measurements for pairs of your client locations and ASNs, or city-networks. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-InternetMonitor.what-is-cwim.html
- **Preuve** : « Internet Monitor uses the connectivity data that AWS captures from its global networking footprint » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-InternetMonitor.html
- **Preuve** : « You can also get suggestions for ways to reduce latency for your application, by using different Regions or AWS services, like Amazon CloudFront. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-InternetMonitor.what-is-cwim.html
- **À contrôler aussi** (Internet Monitor + load balancers) : rien
- **Remarque** : Question e5-32 : elle met VPC et distribution CloudFront dans un même moniteur. La page de démarrage dit « You can add only one type of resource to a single monitor », mais la référence d'API UpdateMonitor autorise la combinaison VPC + CloudFront : les pages AWS divergent, à ne pas corriger sans vérification. « Sans rien installer » : aucune page lue ne demande d'agent, mais aucune ne le dit mot pour mot.

### faq/cloudwatch/objects/Log class

- **Constat** (outdated) : « what » dit qu'Essentials sert à « stocker moins cher », alors que le stockage coûte pareil dans les deux classes : seule l'ingestion baisse. « more » réserve à Standard les logs qui déclenchent une alarme, alors qu'une Log Alarm évalue une requête Logs Insights sans metric filter.
- **Correction proposée** : what : « Standard pour tout faire, Essentials pour ingérer moins cher. » (EN : « Essentials to ingest for less »). more : « garde Standard pour les logs suivis par un metric filter ».
- **Preuve** : « For charges, the Standard and Essentials (formerly Infrequent Access) log classes differ in ingestion costs only. Storage charges and CloudWatch Logs Insights charges are the same in each log class. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CloudWatch_Logs_Log_Classes.html
- **Preuve** : « Unlike metric alarms that require metric filters as an intermediate step, Log Alarms evaluate directly on log data using the same Logs Insights query language you use for ad-hoc analysis. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/alarm-log.html
- **Preuve** : « After a log group is created, its log class can't be changed. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CloudWatch_Logs_Log_Classes.html
- **À contrôler aussi** (Essentials + stocker moins cher) : rien
- **Remarque** : L'absence de metric filter et de Live Tail dans Essentials est exacte (tableau de la page). Le tableau accepte Logs Insights et Scheduled Queries dans Essentials, les deux briques d'une Log Alarm ; aucune page ne dit en toutes lettres « Log Alarm sur Essentials ». L'erreur sur le stockage, elle, est certaine.

### faq/cloudwatch/objects/Observability sink

- **Constat** (contradiction) : « more » : « On voit alors métriques, logs et traces de tous, sans rien copier ». Les traces sont copiées dans le compte de supervision, comme le dit la question d5-16, qui a raison. Le conseil final est aussi dépassé : les règles de centralisation de CloudWatch Logs font une copie centrale sans subscription filter.
- **Correction proposée** : « … de tous, sans changer de compte ; seules les traces sont copiées. » Et : « Pour garder une vraie copie centrale des logs, utilise une règle de centralisation, ou un subscription filter vers S3. » Même correction en anglais.
- **Preuve** : « Traces are copied from each source account to up to five monitoring accounts. » https://docs.aws.amazon.com/xray/latest/devguide/xray-console-crossaccount.html
- **Preuve** : « You define the rules that automatically replicate log data from multiple accounts and AWS Regions into a centralized account within your organization. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CloudWatchLogs_Centralization.html
- **Preuve** : « Each account can have one sink per Region. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-Unified-Cross-Account.html
- **Preuve** : « Source accounts can link to the sink to share observability data. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-Unified-Cross-Account.html
- **À contrôler aussi** (traces + sans rien copier) : rien

### faq/cloudwatch/objects/Subscription filter

- **Constat** (outdated) : more : « 2 au plus par log group » est périmé, la limite est de 5. « C'est la façon de réunir les logs de tous les comptes » est aussi trop exclusif : la centralisation native de CloudWatch Logs copie les logs des comptes et des Régions avec AWS Organizations.
- **Correction proposée** : Écrire « Il y en a 5 au plus par log group » et « C'est une façon de réunir… ; la centralisation de CloudWatch Logs le fait aussi, sans filtre ». Même correction en anglais.
- **Preuve** : « Each log group can have up to five subscription filters associated with it. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/Subscriptions.html
- **Preuve** : « You define the rules that automatically replicate log data from multiple accounts and AWS Regions into a centralized account within your organization. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CloudWatchLogs_Centralization.html
- **Preuve** : « Each account can have one account-level subscription filter per Region. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/Subscriptions.html
- **Preuve** : « There is a risk of causing an infinite log recursion with subscription filters » https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/Subscriptions-recursion-prevention.html
- **À contrôler aussi** (subscription filter + 2 + log group) : d5-40 ; e2-44
- **Remarque** : Un filtre peut aussi viser OpenSearch Service ou un point OTLP. La question d5-17 reste juste.

### faq/cloudwatch/objects/Trace X-Ray

- **Constat** (misleading) : « more » : « API Gateway et Lambda l'activent d'une case ; ailleurs, il faut instrumenter ». Faux pour Step Functions et AppSync, qui s'activent aussi par une simple option dans leur console.
- **Correction proposée** : « API Gateway, Lambda, Step Functions et AppSync l'activent d'une case ; dans ton propre code, il faut instrumenter, de préférence avec OpenTelemetry. » Même correction en anglais.
- **Preuve** : « You can enable X-Ray tracing when creating a new state machine by selecting Enable X-Ray tracing on the Specify details page. » https://docs.aws.amazon.com/step-functions/latest/dg/concepts-xray-tracing.html
- **Preuve** : « You can enable X-Ray tracing for a GraphQL API through the AWS AppSync console. » https://docs.aws.amazon.com/appsync/latest/devguide/x-ray-tracing.html
- **Preuve** : « You can use the Amazon API Gateway console to enable active tracing on an API stage. » https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-enabling-xray.html
- **Preuve** : « The sampling decision and trace ID are added to HTTP requests in tracing headers named X-Amzn-Trace-Id. » https://docs.aws.amazon.com/xray/latest/devguide/xray-concepts.html
- **À contrôler aussi** (X-Ray + ailleurs, il faut instrumenter) : rien
- **Remarque** : La page API Gateway citée ne concerne que les API REST.

## À vérifier (0)


## Remarques sur des textes validés (30)

- faq/cloudwatch/architectures/Journaux vers un compte central : Alternative récente si l'on veut les logs dans CloudWatch Logs et non dans S3 : les règles de centralisation.
- faq/cloudwatch/architectures/Supervision de tous les comptes : Le sink et les liens valent par Région.
- faq/cloudwatch/items/Combien de temps les métriques sont-elles gardées ? : Les points de moins de 60 secondes ne sont gardés que 3 heures : la fiche n'en parle pas.
- faq/cloudwatch/items/Comment créer une métrique à partir des logs ? : Le format EMF exige lui aussi la classe Standard (tableau de la page Log classes) ; la fiche ne le dit que pour les filtres, ce qui peut laisser croire l'inverse.
- faq/cloudwatch/items/Comment masquer des données sensibles dans les logs ? : La politique peut aussi se poser sur tout le compte, et ne masque pas les logs reçus avant sa création.
- faq/cloudwatch/items/Comment réduire le coût des logs ? : Essentials ne baisse que l'ingestion (stockage au même prix) et n'accepte pas les subscription filters : l'archivage continu vers S3 par Firehose demande la classe Standard.
- faq/cloudwatch/items/La mémoire d'une instance est-elle mesurée ? : Exception : la mémoire des GPU est mesurée sans agent sur certaines instances (GPUMemoryUtilization).
- faq/cloudwatch/items/Quand utiliser Prometheus et Grafana gérés ? : Depuis 2026, CloudWatch accepte aussi PromQL sur les métriques OpenTelemetry : PromQL seul ne suffit plus à écarter CloudWatch.
- faq/cloudwatch/items/Que faire des données manquantes d'une alarme ? : La page parle d'une métrique émise en continu, pas du mot « heartbeat ».
- faq/cloudwatch/items/Quelles actions pour une alarme ? : Liste non exhaustive (OpsItem, incident, arrêt ou résiliation existent aussi) ; les actions EC2 et Auto Scaling sont réservées aux alarmes de métrique.
- faq/cloudwatch/items/Subscription filter ou metric filter ? : Un metric filter peut aussi extraire une valeur numérique du log, pas seulement compter.
- faq/cloudwatch/items/Tout tracer avec X-Ray ? : Garder plus de traces d'erreurs demande l'échantillonnage adaptatif (SamplingRateBoost) : une règle simple décide au début de la requête. Les chemins critiques relèvent du conseil.
- faq/cloudwatch/numbers/La conservation des métriques par minute, par 5 minutes, puis par heure. : Les points de moins de 60 secondes (haute résolution) ne sont gardés que 3 heures : la fiche n'en parle pas.
- faq/cloudwatch/objects/Application Signals : La Service Map d'Application Signals s'appelle désormais « application map ». La découverte des noms de services n'est automatique que sur EKS ; ailleurs, on les fournit à l'activation.
- faq/cloudwatch/objects/AWS Distro for OpenTelemetry (ADOT) : Les SDK et le daemon X-Ray sont en maintenance depuis le 25 février 2026 : la fiche va dans le bon sens.
- faq/cloudwatch/objects/Composite alarm : La liste fermée : SNS, Lambda, OpsItem, incident. Pas d'action EC2. Le silence des alarmes de base doit être réglé soi-même.
- faq/cloudwatch/objects/Container Insights : Nouveauté : sur EKS, AWS recommande « OTel Container Insights », interrogeable en PromQL. L'argument « équipe Prometheus = AMP » reste valable mais n'est plus le seul choix.
- faq/cloudwatch/objects/Custom metric : L'agent est la réponse d'examen, mais un script PutMetricData ou un collecteur OpenTelemetry convient aussi ; AWS conseille désormais OpenTelemetry pour la plupart des nouveaux usages.
- faq/cloudwatch/objects/Log group : Trois réserves. La règle Config contrôle une durée minimale et juge conforme « Never expire » : elle ne trouve pas les groupes sans limite. Sur des années, un billet AWS dit que le stockage devient le premier coût. Une politique de rétention au niveau du compte existe et l'emporte sur celle du groupe.
- faq/cloudwatch/objects/Log stream : La preuve sur l'agent vient de la page de l'ancien agent CloudWatch Logs, déprécié.
- faq/cloudwatch/objects/Logs Insights : Le conseil sur OpenSearch pour un usage continu n'a pas de citation directe. Cinquante est la limite d'une liste explicite ; un choix par préfixe va jusqu'à 15 000.
- faq/cloudwatch/objects/Managed Grafana workspace : « Coûte moins » est vrai en usage courant ; beaucoup de dashboards payants pour un seul utilisateur Grafana inverserait le calcul.
- faq/cloudwatch/objects/Metric : Les contrôles d'état EC2 arrivent déjà chaque minute en mode de base.
- faq/cloudwatch/objects/Metric math : SEARCH ne peut pas servir dans une alarme ; la fiche le limite bien au graphique.
- faq/cloudwatch/objects/Metric stream : Le délai de 2 à 3 minutes suppose le tampon Firehose au minimum (60 secondes, 1 Mo) ; il s'allonge au-delà.
- faq/cloudwatch/objects/Namespace et dimension : Vrai pour les métriques classiques à dimensions. Les métriques OpenTelemetry, facturées au Go et sans coût par métrique, acceptent 150 labels : les logs ne sont plus la seule issue pour ce détail.
- faq/cloudwatch/objects/Retention setting : AWS précise que la suppression peut, rarement, dépasser 72 heures.
- faq/cloudwatch/objects/RUM app monitor : RUM couvre aussi les applications mobiles ; la fiche ne parle que de la page web, sans exclure le mobile.
- faq/cloudwatch/objects/Segment et subsegment : Vrai pour les filter expressions de X-Ray. Avec Transaction Search, CloudWatch permet de chercher sur tous les attributs des spans : la distinction annotation/metadata ne vaut que pour X-Ray classique.
- faq/cloudwatch/objects/Service level objective (SLO) : « Impossible » pour 100 % relève du principe SRE : la page Well-Architected prouve le coût croissant, pas l'impossibilité.
