# Relecture du 2026-12-27

31 textes relus, 1 lots sur 1.

## Problèmes avec preuve retrouvée (7)

### faq/cloudwatch/objects/CloudWatch pipeline

- **Constat** (misleading) : more : la fiche vante le pipeline pour la sécurité mais tait que, dès qu'il transforme les logs, l'original n'est pas gardé par défaut. Elle laisse aussi croire que toute métrique passe, alors que seules celles envoyées en OTLP sont traitées.
- **Correction proposée** : À ajouter à la fin de more. FR : « Piège : par défaut, transformer un log efface sa version d'origine. Pour des logs venus de CloudWatch Logs, une option garde l'original, utile pour un audit. Côté métriques, un pipeline ne traite que celles envoyées au format OpenTelemetry. » EN : « Trap: by default, transforming a log erases its original version. For logs that come from CloudWatch Logs, an option keeps the original, useful for an audit. For metrics, a pipeline only processes those sent in the OpenTelemetry format. »
- **Preuve** : « Adding processors leads to mutation of the log events and original (raw) logs are not retained. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/cloudwatch-pipelines.html
- **Preuve** : « Available only for pipelines with cloudwatch_logs sources. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/pipeline-sinks.html
- **Preuve** : « Metrics pipelines process OTel metrics on the OTLP ingestion path. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/cloudwatch-pipelines.html
- **À contrôler aussi** (pipeline + transforme + logs) : rien
- **Remarque** : Autre piège : pour les services AWS et les logs déjà dans CloudWatch Logs, l'ingestion est comptée avant le traitement ; filtrer dans le pipeline ne réduit donc pas cette facture.

### faq/cloudwatch/objects/Composite alarm

- **Constat** (wrong) : what : « Une alarme simple ne regarde qu'une métrique » est contredit : elle peut porter sur un calcul de plusieurs métriques, comme le dit la fiche Metric math, et un log alarm porte sur une requête de logs.
- **Correction proposée** : FR : « Une alarme simple surveille, elle, une métrique ou un calcul sur des métriques. » EN : « A plain alarm watches a metric or a calculation on metrics. »
- **Preuve** : « A metric alarm watches a single CloudWatch metric or the result of a math expression based on CloudWatch metrics. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Alarms.html
- **À contrôler aussi** (alarme simple + qu'une métrique) : rien

### faq/cloudwatch/objects/Contributor Insights rule

- **Constat** (misleading) : more : « La règle lit les logs » suit l'exemple DynamoDB, alors que pour DynamoDB on active Contributor Insights sur la table et DynamoDB crée les règles. Les modèles de règles pour logs couvrent les VPC Flow Logs, pas DynamoDB.
- **Correction proposée** : FR, à la place de « La règle lit les logs […] VPC Flow Logs. » : « Pour DynamoDB, tu actives Contributor Insights sur la table, et DynamoDB crée les règles. Pour le reste, la règle lit un log group et tient un classement en continu ; des modèles existent, par exemple pour les VPC Flow Logs. » EN : « For DynamoDB, you enable Contributor Insights on the table, and DynamoDB creates the rules. For the rest, the rule reads a log group and keeps a continuous ranking; templates exist, for example for VPC Flow Logs. »
- **Preuve** : « When you enable CloudWatch Contributor Insights for DynamoDB on a table or global secondary index, DynamoDB creates rules on your behalf based on the selected mode. » https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/contributorinsights_HowItWorks.html
- **À contrôler aussi** (Contributor Insights + DynamoDB + logs) : rien

### faq/cloudwatch/objects/Log class

- **Constat** (outdated) : more : « garde Standard pour les logs qui déclenchent une alarme » est dépassé : un log alarm s'appuie sur une requête planifiée, sans metric filter, et Essentials accepte ces requêtes. De plus, la liste des manques oublie le subscription filter, important à l'examen.
- **Correction proposée** : FR : « Mais elle n'a ni metric filter, ni subscription filter, ni Live Tail : garde Standard si tu as besoin de l'un d'eux. » EN : « But it has no metric filters, no subscription filters and no Live Tail: keep Standard if you need any of them. »
- **Preuve** : « Unlike metric alarms that require metric filters as an intermediate step, Log Alarms evaluate directly on log data using the same Logs Insights query language you use for ad-hoc analysis. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/alarm-log.html
- **À contrôler aussi** (Essentials + Standard + alarme) : d3-22
- **Remarque** : Le tableau de CloudWatch_Logs_Log_Classes.html indique Scheduled Queries : oui pour Essentials, Subscription filters : non. Qu'un log alarm marche sur Essentials s'en déduit : aucune page lue ne le dit en toutes lettres.

### faq/cloudwatch/objects/Log group

- **Constat** (misleading) : more : « L'envoi des données coûte souvent plus que leur stockage » n'est prouvé par aucun passage (le 7 ne parle que des journaux d'accès S3), et un billet AWS dit que le stockage devient le premier coût quand la garde est longue. Or la phrase précédente parle justement de logs gardés sans limite.
- **Correction proposée** : FR : « L'envoi des données se paie une fois, mais leur stockage se paie tant qu'on les garde : réduis le bavardage de l'application et fixe une durée de garde. » EN : « Sending data is paid once, but storing it is paid for as long as you keep it: reduce the application's chatter and set a retention period. »
- **Preuve** : « Ingestion is one-time, but storage charges accumulate for the lifetime of the data » https://aws.amazon.com/blogs/mt/a-practical-guide-to-amazon-cloudwatch-logs-cost-optimization/
- **À contrôler aussi** (envoi + stockage + logs) : faq/audit/objects/Trail ; faq/cloudwatch/objects/Log class
- **Remarque** : Pour des logs gardés peu de temps, l'envoi reste bien le premier coût. Nouveauté à connaître : CloudWatch Logs Intelligent Tiering baisse le coût de stockage des logs peu lus.

### faq/cloudwatch/objects/RUM app monitor

- **Constat** (outdated) : what et more : « dans leur navigateur » et « un petit script dans la page » limitent RUM au web, alors qu'il couvre aussi les applications mobiles iOS et Android.
- **Correction proposée** : FR, what : « Mesure ce que vivent les vrais visiteurs, sur un site web ou une application mobile. » more : « Sur un site web, un petit script dans la page mesure le chargement réel et les erreurs JavaScript, par pays, navigateur et appareil. Dans une application mobile, un SDK mesure les plantages et les lenteurs. » EN, what : « Measures what real visitors experience, on a website or in a mobile app. » more : « On a website, a small script in the page measures real loading and JavaScript errors, by country, browser and device. In a mobile app, an SDK measures crashes and slowness. »
- **Preuve** : « For Mobile applications, you can monitor screen load times, app launch times, network errors, crashes, and platform-specific issues » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-RUM.html
- **À contrôler aussi** (RUM + navigateur) : d5-19

### faq/cloudwatch/objects/Trace X-Ray

- **Constat** (wrong) : what : « Une métrique ne donne, elle, qu'une moyenne » est faux et contredit la fiche Metric, qui conseille p99 : une métrique offre aussi minimum, maximum, somme et centiles.
- **Correction proposée** : FR : « Une métrique résume, elle, beaucoup de requêtes en un chiffre. » EN : « A metric sums up many requests in one number. »
- **Preuve** : « For these metrics, you can monitor your system and applications using percentiles as you would when using the other CloudWatch statistics (Average, Minimum, Maximum, and Sum). » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/cloudwatch_concepts.html
- **À contrôler aussi** (métrique + qu'une moyenne) : rien

## À vérifier (0)


## Remarques sur des textes validés (9)

- faq/cloudwatch/objects/Alarm : Nouveauté : un log alarm surveille directement une requête Logs Insights, et un PromQL alarm une requête PromQL (CloudWatch_Alarms.html). L'anglais « Watches one metric » est plus restrictif que le français : écrire « Watches a metric ».
- faq/cloudwatch/objects/CloudWatch agent : Page relue : la configuration OpenTelemetry est bien celle recommandée. Parameter Store est facultatif : préférer « peut se ranger » et « can be kept ».
- faq/cloudwatch/objects/Container Insights : Pour EKS, AWS recommande maintenant la variante OTel Container Insights, interrogée en PromQL.
- faq/cloudwatch/objects/Custom metric : publishingMetrics.html conseille maintenant OpenTelemetry pour les nouvelles métriques personnalisées ; la fiche EMF le dit, pas celle-ci.
- faq/cloudwatch/objects/Log centralization rule : Page relue, rien de contredit. Limites non dites : source et destination doivent être dans la même organisation ; par défaut, les log groups de même nom fusionnent dans le compte central ; un réglage KMS incompatible fait perdre des logs. Ajout conseillé, FR : « Un compte hors de l'organisation ne peut pas y participer : pour lui, prends un subscription filter. » EN : « An account outside the organization cannot take part: for it, use a subscription filter. »
- faq/cloudwatch/objects/Log stream : Les passages 3 et 4 viennent de l'ancien agent CloudWatch Logs ; create-iam-roles-for-cloudwatch-agent-commandline.html le confirme pour l'agent actuel.
- faq/cloudwatch/objects/Managed Grafana workspace : « coûte moins » n'est appuyé que par l'offre gratuite de 3 tableaux ; vrai en général, pas pour beaucoup de tableaux et peu d'utilisateurs.
- faq/cloudwatch/objects/Metric filter : Reste juste, mais un log alarm permet maintenant d'alerter sur des logs sans metric filter (Alarm-On-Logs.html).
- faq/cloudwatch/objects/Observability sink : Page relue, rien de contredit. Les traces, elles, sont copiées dans le compte central (première copie gratuite) ; la fiche ne parle que des logs, donc reste juste.

## Seconde relecture, après correction


11 textes relus, 1 lots sur 1.

## Problèmes avec preuve retrouvée (3)

### faq/cloudwatch/objects/CloudWatch pipeline

- **Constat** (misleading) : more : « transformer un log efface sa version d'origine » est trop large : pour un bucket S3 ou un outil tiers, c'est la copie dans CloudWatch qui n'est pas gardée, la source n'est pas effacée. « Des logs venus de CloudWatch Logs » est aussi plus large que la page Creating-pipelines, qui réserve l'option aux logs envoyés par les services AWS.
- **Correction proposée** : FR : « Piège : quand un pipeline transforme un log, CloudWatch ne garde pas le log d'origine par défaut. Pour les logs qu'un service AWS envoie à CloudWatch Logs, une option garde le log d'origine, utile pour un audit. » EN : « Trap: when a pipeline transforms a log, CloudWatch does not keep the original log by default. For logs that an AWS service sends to CloudWatch Logs, an option keeps the original log, useful for an audit. »
- **Preuve** : « Adding processors leads to mutation of the log events and original (raw) logs are not retained. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/cloudwatch-pipelines.html
- **Preuve** : « The Keep original log toggle is only available for pipelines with a CloudWatch vended log source. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/Creating-pipelines.html
- **À contrôler aussi** (pipeline + efface + origine) : rien
- **Remarque** : Deux pages AWS diffèrent : https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/Creating-pipelines.html réserve l'option aux « vended logs », https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/pipeline-sinks.html l'ouvre à toute source cloudwatch_logs. La correction reste vraie selon les deux.

### faq/cloudwatch/objects/Contributor Insights rule

- **Constat** (wrong) : more : « Pour le reste, la règle lit un log group » est contredit : AWS PrivateLink a aussi des règles intégrées, et une règle peut lire plusieurs log groups.
- **Correction proposée** : FR, à la place de « Pour le reste […] VPC Flow Logs. » : « Une règle que tu crées toi-même lit des logs et tient un classement en continu ; des modèles existent, par exemple pour les VPC Flow Logs. » EN : « A rule you create yourself reads logs and keeps a continuous ranking; templates exist, for example for VPC Flow Logs. »
- **Preuve** : « You can use Contributor Insights built-in rules to analyze metrics from other AWS services. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/ContributorInsights-BuiltInRules.html
- **Preuve** : « You can select as many as 20 log groups. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/ContributorInsights-CreateRule.html
- **À contrôler aussi** (Contributor Insights + Pour le reste) : rien
- **Remarque** : Le modèle pour les VPC Flow Logs est confirmé dans la liste des « sample rules » de ContributorInsights-CreateRule.html ; aucun passage joint ne le nomme.

### faq/cloudwatch/objects/Log centralization rule

- **Constat** (misleading) : more : dans « Tu peux ajouter une Région de secours. Elle ne copie que les logs arrivés après sa création », « Elle » désigne grammaticalement la Région de secours, alors que la limite vaut pour la règle.
- **Correction proposée** : FR : « Tu peux ajouter une Région de secours. La règle ne copie que les logs arrivés après sa création, pas l'historique. » EN : « You can add a backup Region. The rule only copies the logs that arrive after the rule is created, not the history. »
- **Preuve** : « The CloudWatch Logs centralization feature only processes new log data that arrives in source accounts after you create the centralization rule. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CloudWatchLogs_Centralization.html
- **À contrôler aussi** (Région de secours + Elle ne copie) : rien
- **Remarque** : La phrase ajoutée sur les comptes hors de l'organisation est exacte et prouvée.

## À vérifier (0)


## Remarques sur des textes validés (1)

- faq/cloudwatch/objects/Log group : Le passage 7 ne parle que des journaux d'accès S3 et ne prouve plus rien ici : à retirer.

## Dernier contrôle


3 textes relus, 1 lots sur 1.

## Problèmes avec preuve retrouvée (0)


## À vérifier (0)


## Remarques sur des textes validés (0)


