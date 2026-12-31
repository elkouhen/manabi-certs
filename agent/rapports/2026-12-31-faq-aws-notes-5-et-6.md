# FAQ AWS : les 324 textes notés 5 ou 6

15 relecteurs, puis une seconde et une troisième relecture des corrections. 284 textes justes, 40 corrigés.

## Première relecture

### Relecture du 2026-12-31

324 textes relus, 15 lots sur 17.

## Problèmes avec preuve retrouvée (40)

### faq/analytique/objects/Lake Formation

- **Constat** (misleading) : Champ what : « Avec IAM seul, tu t'arrêtes aux fichiers S3 » est faux. Une politique IAM peut aussi limiter l'accès à une base ou à une table du Glue Data Catalog ; ce qui lui manque, ce sont les colonnes, les lignes et les cellules.
- **Correction proposée** : what | tu t'arrêtes aux fichiers S3. | tu t'arrêtes à la table, sans colonnes ni lignes. | you stop at S3 files. | you stop at the table, without columns or rows.
- **Preuve** : « You can limit access only to databases and tables. These controls apply at the table level. » https://docs.aws.amazon.com/athena/latest/ug/fine-grained-access-to-glue-resources.html
- **Preuve** : « For information about configuring column-, row-, and cell-level security, see Data filtering and cell-level security in Lake Formation. » https://docs.aws.amazon.com/athena/latest/ug/fine-grained-access-to-glue-resources.html
- **Preuve** : « You can define security policies that restrict access to data at the database, table, column, row, and cell levels. » https://docs.aws.amazon.com/lake-formation/latest/dg/what-is-lake-formation.html
- **Preuve** : « through a simple grant or revoke mechanism, much like a relational database management system (RDBMS) » https://docs.aws.amazon.com/lake-formation/latest/dg/what-is-lake-formation.html
- **Preuve** : « You can use fine-grained controls to access data secured by Lake Formation within Amazon Redshift Spectrum, Athena, AWS Glue ETL, and Amazon EMR for Apache Spark. » https://docs.aws.amazon.com/lake-formation/latest/dg/what-is-lake-formation.html
- **Preuve** : « replacing the policy definitions of thousands of resources with a few logical tags » https://docs.aws.amazon.com/lake-formation/latest/dg/what-is-lake-formation.html
- **Preuve** : « This effectively causes access to Data Catalog resources and Amazon S3 locations to be controlled solely by AWS Identity and Access Management (IAM) policies. » https://docs.aws.amazon.com/lake-formation/latest/dg/upgrade-glue-lake-formation.html
- **Preuve** : « Lake Formation provides a single place to manage access controls for data in your data lake. » https://docs.aws.amazon.com/lake-formation/latest/dg/what-is-lake-formation.html
- **À contrôler aussi** (IAM seul + fichiers S3) : rien

### faq/analytique/objects/Managed Service for Apache Flink

- **Constat** (misleading) : Champ what : « Firehose, lui, ne fait que livrer » est faux, car Firehose peut transformer les données avec Lambda avant de les livrer. La fiche se contredit d'ailleurs plus loin : « Pour transformer chaque message seul, Lambda ou Firehose suffit ».
- **Correction proposée** : what | Firehose, lui, ne fait que livrer. | Firehose, lui, livre les messages, transformés ou non, sans calcul par fenêtre de temps. | Firehose only delivers. | Firehose delivers messages, transformed or not, without time-window computations.
- **Preuve** : « Amazon Data Firehose can invoke your Lambda function to transform incoming source data and deliver the transformed data to destinations. » https://docs.aws.amazon.com/firehose/latest/dev/data-transformation.html
- **Preuve** : « A checkpoint is an up-to-date backup of a running application that is used to recover immediately from an unexpected application disruption or failover. » https://docs.aws.amazon.com/managed-flink/latest/java/how-fault.html
- **Preuve** : « Read data from a Data Source (such as a Kinesis stream or Amazon MSK topic). » https://docs.aws.amazon.com/managed-flink/latest/java/how-it-works.html
- **Preuve** : « You want to use custom timers (for example to implement custom windowing or late event handling) » https://docs.aws.amazon.com/managed-flink/latest/java/what-is.html
- **Preuve** : « You can start by creating a Managed Service for Apache Flink application that continuously reads and processes streaming data. » https://docs.aws.amazon.com/managed-flink/latest/java/what-is.html
- **Preuve** : « You can also configure Amazon Data Firehose to transform your data before delivering it. » https://docs.aws.amazon.com/firehose/latest/dev/what-is-this-service.html
- **Preuve** : « You require fine-grained control over state » https://docs.aws.amazon.com/managed-flink/latest/java/what-is.html
- **À contrôler aussi** (Firehose + ne fait que livrer) : rien
- **Remarque** : L'absence de calcul par fenêtre dans Firehose se déduit de sa page de transformation, qui ne propose que l'appel à une fonction Lambda.

### faq/analytique/objects/Redshift Spectrum

- **Constat** (outdated) : Champ more : « Tu paies les données lues dans S3 » n'est vrai que pour un cluster RA3. Redshift Serverless ne facture pas ces requêtes à part, et les nœuds RG, conseillés par AWS, lisent S3 avec leur propre moteur, sans frais Spectrum.
- **Correction proposée** : more | Tu paies les données lues dans S3 : | Avec un cluster RA3, tu paies les données lues dans S3 : | You pay for data read in S3: | With an RA3 cluster, you pay for data read in S3:
- **Preuve** : « Note that Spectrum is not required for Redshift RG instances since they include a built-in data lake query engine. » https://aws.amazon.com/redshift/pricing/
- **Preuve** : « When you have Amazon Redshift Serverless, and you run queries, there isn't a separate charge for data-lake queries. » https://docs.aws.amazon.com/redshift/latest/mgmt/serverless-billing.html
- **Preuve** : « you can query and join the tables just as you do any other Amazon Redshift table » https://docs.aws.amazon.com/redshift/latest/dg/c-spectrum-overview.html
- **Preuve** : « You are charged for the number of bytes scanned by Redshift Spectrum » https://aws.amazon.com/redshift/pricing/
- **Preuve** : « You can improve query performance and reduce costs by storing data in a compressed, partitioned, and columnar data format. » https://aws.amazon.com/redshift/pricing/
- **Preuve** : « You can create the external database in Amazon Redshift, in Amazon Athena, in AWS Glue Data Catalog, or in an Apache Hive metastore, such as Amazon EMR. » https://docs.aws.amazon.com/redshift/latest/dg/c-spectrum-external-schemas.html
- **Preuve** : « You should use Amazon Athena if you want to run interactive ad hoc SQL queries against data on Amazon S3 » https://docs.aws.amazon.com/athena/latest/ug/when-should-i-use-ate.html
- **Preuve** : « Using Amazon Redshift Spectrum, you can efficiently query and retrieve structured and semi-structured data from files in Amazon S3 without having to load the data into Amazon Redshift tables. » https://docs.aws.amazon.com/redshift/latest/dg/c-using-spectrum.html
- **À contrôler aussi** (Spectrum + données lues) : rien

### faq/audit/objects/AWS Artifact agreement

- **Constat** (wrong) : Champ more : « n'utiliser que des services éligibles » est faux. Avec un BAA, tout service AWS reste utilisable ; ce sont les données de santé qui ne doivent passer que par des services éligibles.
- **Correction proposée** : more | il faut aussi n'utiliser que des services éligibles et bien les régler | il faut aussi ne confier ces données qu'à des services éligibles et bien les régler | you must also use only eligible services and set them up well | you must also put this data only in eligible services and set them up well
- **Preuve** : « Customers may use any AWS service in an account designated as a HIPAA account, but they should only process, store, and transmit protected health information (PHI) in the HIPAA-eligible services » https://aws.amazon.com/compliance/hipaa-compliance/
- **Preuve** : « Customers still must configure these services consistent with HIPAA requirements. » https://aws.amazon.com/compliance/hipaa-eligible-services-reference/
- **Preuve** : « must execute a Business Associate Addendum (BAA) with AWS prior to processing protected health information (PHI) » https://docs.aws.amazon.com/connecthealth/latest/userguide/compliance-validation.html
- **Preuve** : « If you're the owner of the management account of an AWS Organizations organization, then you can accept an agreement with AWS on behalf of all AWS accounts in your organization. » https://docs.aws.amazon.com/artifact/latest/ug/manage-org-agreement.html
- **Preuve** : « All existing and subsequent member accounts are automatically covered by the agreement and can legally process PHI. » https://docs.aws.amazon.com/artifact/latest/ug/managing-agreements.html
- **Preuve** : « they should only process, store, and transmit protected health information (PHI) in the HIPAA-eligible services defined in the Business Associate Addendum (BAA) » https://aws.amazon.com/compliance/hipaa-compliance/
- **Preuve** : « For example, companies that are subject to the Health Insurance Portability and Accountability Act (HIPAA) typically require a Business Associate Addendum (BAA) agreement with AWS to ensure that protected health information (PHI) is appropriately safeguarded. » https://docs.aws.amazon.com/artifact/latest/ug/managing-agreements.html
- **À contrôler aussi** (HIPAA + services éligibles) : rien

### faq/audit/objects/CloudTrail Insights

- **Constat** (misleading) : Champ more : GuardDuty ne cherche pas seulement des comportements hostiles « connus ». Il utilise aussi le machine learning pour repérer une activité suspecte.
- **Correction proposée** : more | GuardDuty cherche plutôt des comportements hostiles connus | GuardDuty cherche plutôt des activités suspectes ou malveillantes | GuardDuty rather looks for known hostile behavior | GuardDuty rather looks for suspicious or malicious activity
- **Preuve** : « machine learning (ML) models to identify suspicious and potentially malicious activity in your AWS environment » https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html
- **Preuve** : « Additional charges apply for Insights events. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-insights-events-with-cloudtrail.html
- **Preuve** : « AWS CloudTrail Lake will no longer be open to new customers starting May 31, 2026. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-lake.html
- **Preuve** : « AWS CloudTrail Insights help AWS users identify and respond to unusual activity associated with API call rates and API error rates by continuously analyzing CloudTrail management and data events. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-insights-events-with-cloudtrail.html
- **Preuve** : « To log Insights events on the API call rate for management events, the trail or event data store must enable Insights and log write management events. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-insights-events-with-cloudtrail.html
- **Preuve** : « CloudTrail Insights analyzes your past management and data events to establish your normal patterns of API call rates and API error rates, also called the baseline. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-insights-events-with-cloudtrail.html
- **Preuve** : « You can collect two types of Insights, each for management and data events. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-insights-events-with-cloudtrail.html
- **Preuve** : « Unlike other types of events captured in a CloudTrail trail or event data store, Insights events are logged only when CloudTrail detects changes in your account's API usage or error rate logging that differ significantly from the account's typical usage patterns. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-concepts.html
- **À contrôler aussi** (GuardDuty + connus) : rien

### faq/audit/objects/Conformance pack

- **Constat** (misleading) : Champ more : la fiche laisse croire que tout pack se déploie sur toute l'organisation. AWS l'exclut pour les packs gérés, limités à un compte et une Région ; seul un pack personnalisé le permet.
- **Correction proposée** : more | Il se déploie sur toute l'organisation et donne une note de conformité. | Lui seul se déploie sur toute l'organisation. Chaque pack donne une note de conformité. | It can be deployed across the organization and gives a compliance score. | Only it can be deployed across the organization. Each pack gives a compliance score.
- **Preuve** : « Deployment across an organization via Organization Conformance Packs isn't supported. » https://docs.aws.amazon.com/config/latest/developerguide/managed-conformance-packs-how-it-works.html
- **Preuve** : « AWS Config maintains and automatically updates the managed conformance pack as supported rules and resource types evolve. » https://docs.aws.amazon.com/config/latest/developerguide/managed-cpack-pci-dss-v4.html
- **Preuve** : « The page also contains the name, deployment status, and compliance score of each conformance pack. » https://docs.aws.amazon.com/config/latest/developerguide/conformance-pack-dashboard.html
- **Preuve** : « ensuring that the underlying AWS Config rules and remediation actions are not modifiable by your organization’s member accounts » https://docs.aws.amazon.com/config/latest/developerguide/conformance-pack-organization-apis.html
- **Preuve** : « are not designed to fully ensure compliance with a specific governance or compliance standard » https://docs.aws.amazon.com/config/latest/developerguide/operational-best-practices-for-pci-dss.html
- **Preuve** : « Custom conformance packs are created by authoring a YAML template that contains a list of AWS Config managed or custom rules and remediation actions. » https://docs.aws.amazon.com/config/latest/developerguide/conformance-packs.html
- **Preuve** : « Custom conformance packs can be deployed to an account and an AWS Region or across an organization in AWS Organizations. » https://docs.aws.amazon.com/config/latest/developerguide/conformance-packs.html
- **Preuve** : « A conformance pack is a collection of AWS Config rules and remediation actions that can be deployed as a single entity. » https://docs.aws.amazon.com/config/latest/developerguide/conformance-packs.html
- **À contrôler aussi** (conformance pack + organisation) : d2-71 ; e2-12 ; faq/audit/items/Qu'est-ce qu'un conformance pack ? ; faq/audit/objects/Aggregator ; faq/audit/architectures/Conformité de tous les comptes

### faq/audit/objects/Data event

- **Constat** (misleading) : Champ more : les S3 server access logs ne sont pas simplement « moins complets ». Ils portent des informations que CloudTrail n'a pas (durée, referer, échecs d'authentification) ; ce qui manque, c'est la garantie que tout soit livré.
- **Correction proposée** : more | sont moins chers, mais moins complets et livrés sans garantie | sont moins chers et donnent d'autres détails, comme la durée des requêtes, mais leur livraison n'est pas garantie | are cheaper, but less complete and delivered without a guarantee | are cheaper and give other details, such as request duration, but their delivery is not guaranteed
- **Preuve** : « Fields for Object Size, Total Time, Turn-Around Time, and HTTP Referer for log records » https://docs.aws.amazon.com/AmazonS3/latest/userguide/logging-with-S3.html
- **Preuve** : « CloudTrail does not deliver logs for requests that fail authentication » https://docs.aws.amazon.com/AmazonS3/latest/userguide/logging-with-S3.html
- **Preuve** : « The completeness and timeliness of server logging is not guaranteed. » https://docs.aws.amazon.com/AmazonS3/latest/userguide/ServerLogs.html
- **Preuve** : « Amazon DynamoDB item-level API activity on tables » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-data-events-with-cloudtrail.html
- **Preuve** : « Read-only data events are events that do not change the state of a resource, such as Get* or Describe* events. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-data-events-with-cloudtrail.html
- **Preuve** : « By default, trails and event data stores do not log data events. Additional charges apply for data events. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-data-events-with-cloudtrail.html
- **Preuve** : « Amazon S3 object-level API activity (for example, GetObject, DeleteObject, and PutObject API operations) on objects in S3 buckets. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-data-events-with-cloudtrail.html
- **Preuve** : « AWS Lambda function execution activity (the Invoke API). » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-data-events-with-cloudtrail.html
- **Preuve** : « Amazon Bedrock API activity on an agent alias. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-data-events-with-cloudtrail.html
- **Preuve** : « To match multiple values with a single condition, you may use StartsWith, EndsWith, NotStartsWith, or NotEndsWith to explicitly match the beginning or end of the event field. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-data-events-with-cloudtrail.html
- **Preuve** : « Server access log records are delivered on a best-effort basis. » https://docs.aws.amazon.com/AmazonS3/latest/userguide/ServerLogs.html
- **Preuve** : « There is no charge for log delivery. You pay only for the storage of the log files. » https://docs.aws.amazon.com/AmazonS3/latest/userguide/ServerLogs.html
- **À contrôler aussi** (server access logs + moins complets) : rien
- **Remarque** : Pour Bedrock, InvokeModel et Converse sont des management events ; les data events couvrent d'autres appels, comme ceux des agents.

### faq/audit/objects/External access analyzer

- **Constat** (contradiction) : Champ what : « L'autre analyseur » laisse croire qu'il n'y en a que deux. IAM Access Analyzer en a trois (externe, interne, accès inutilisé), comme le dit la fiche « Accès externe ou accès inutilisé ? » : c'est cette fiche-ci qui a tort.
- **Correction proposée** : what | L'autre analyseur cherche | L'analyseur d'accès inutilisé cherche | The other analyzer looks | The unused access analyzer looks
- **Preuve** : « To analyze unused access, you must create a separate analyzer for unused access findings for your roles » https://docs.aws.amazon.com/IAM/latest/UserGuide/access-analyzer-concepts.html
- **Preuve** : « The findings for external, internal, and unused access analyzers are organized into a visual summary dashboard. » https://docs.aws.amazon.com/IAM/latest/UserGuide/what-is-access-analyzer.html
- **Preuve** : « if IAM Access Analyzer identifies one that grants access to an external principal that isn't within your zone of trust, it generates a finding » https://docs.aws.amazon.com/IAM/latest/UserGuide/what-is-access-analyzer.html
- **Preuve** : « Each finding includes details about the resource, the external entity with access to it, and the permissions granted so that you can take appropriate action. » https://docs.aws.amazon.com/IAM/latest/UserGuide/what-is-access-analyzer.html
- **Preuve** : « Any access to resources by principals within your zone of trust is considered trusted. » https://docs.aws.amazon.com/IAM/latest/UserGuide/what-is-access-analyzer.html
- **Preuve** : « An external access analyzer creates public and cross-account access findings for AWS resources. This is provided at no additional charge. » https://aws.amazon.com/iam/access-analyzer/pricing/
- **Preuve** : « you must create an external access analyzer to enable IAM Access Analyzer in each Region where you're using supported AWS resources » https://docs.aws.amazon.com/IAM/latest/UserGuide/what-is-access-analyzer.html
- **Preuve** : « Archive rules automatically archive new findings that meet the criteria you define when you create the rule. » https://docs.aws.amazon.com/IAM/latest/UserGuide/access-analyzer-archive-rules.html
- **Preuve** : « you should modify the policy statement to remove the permissions that allow access to the identified resource » https://docs.aws.amazon.com/IAM/latest/UserGuide/access-analyzer-findings-remediate.html
- **À contrôler aussi** (L'autre analyseur) : rien

### faq/audit/objects/Management event

- **Constat** (misleading) : Champ what : la définition se limite à « créer, modifier, supprimer ». Les management events comprennent aussi les lectures, comme DescribeInstances.
- **Correction proposée** : what | créer, modifier, supprimer | créer, modifier, supprimer ou consulter | create, change, delete | create, change, delete or view
- **Preuve** : « Read-only events include API operations that read your resources, but don't make changes. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-management-events-with-cloudtrail.html
- **Preuve** : « Write events add, change, or delete resources, attributes, or artifacts, such as Put*, Delete*, or Write* events. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-management-events-with-cloudtrail.html
- **Preuve** : « The first copy of management events within each region is delivered free of charge. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-trail-manage-costs.html
- **Preuve** : « The account is charged for the second copy. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-trail-manage-costs.html
- **Preuve** : « You can also choose to exclude AWS KMS and Amazon RDS management events. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-management-events-with-cloudtrail.html
- **Preuve** : « By default, trails and event data stores are configured to log management events. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-management-events-with-cloudtrail.html
- **Preuve** : « when a user logs in to your account, CloudTrail logs the ConsoleLogin event » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-management-events-with-cloudtrail.html
- **Preuve** : « Because AWS KMS events are treated as management events, and there can be a high volume of them, they can have a substantial impact on your CloudTrail bill if you have more than one trail that captures management events. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-management-events-with-cloudtrail.html
- **Preuve** : « By default, trails and event data stores log management events and don't include data or Insights events. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-management-events-with-cloudtrail.html
- **Preuve** : « For example, the Amazon EC2 RunInstances and TerminateInstances API operations modify your instances. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-management-events-with-cloudtrail.html
- **Preuve** : « The DescribeInstances API operation is a read-only event and it matches the settings for the first trail. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-management-events-with-cloudtrail.html
- **À contrôler aussi** (management event + créer, modifier, supprimer) : rien

### faq/audit/objects/Organization trail

- **Constat** (misleading) : Champ more : « personne ne doit pouvoir couper la journalisation » va trop loin. Le compte de gestion et l'administrateur délégué peuvent encore modifier ou supprimer le trail ; seuls les comptes membres en sont empêchés.
- **Correction proposée** : more | personne ne doit pouvoir couper la journalisation | aucun compte membre ne doit pouvoir couper la journalisation | nobody must be able to turn off logging | no member account may turn off logging
- **Preuve** : « users in member accounts do not have sufficient permissions to delete organization trails, turn logging on or off » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/creating-trail-organization.html
- **Preuve** : « Only the management account or delegated administrator account can change or delete the trail for the organization. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/creating-trail-organization.html
- **Preuve** : « Organization trails log events for the management account and all member accounts in the organization. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/creating-trail-organization.html
- **Preuve** : « the organization trail and service-linked role are added to that AWS account, and logging starts for that account automatically in the organization trail » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/creating-trail-organization.html
- **Preuve** : « You must sign in with the management account or a delegated administrator account associated with an organization to create an organization trail. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/creating-trail-organization.html
- **Preuve** : « This bucket must have a policy that allows CloudTrail to put the log files for the organization into the bucket. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/create-s3-bucket-policy-for-cloudtrail.html
- **Preuve** : « All accounts in the organization can see MyOrganizationTrail in their list of trails, but member accounts cannot remove or modify the organization trail. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/creating-trail-organization.html
- **À contrôler aussi** (organization trail + personne) : d2-19

### faq/cloudformation/objects/Construct CDK

- **Constat** (wrong) : Champ what : « Un SAM template reste, lui, du YAML » est trop étroit. Un modèle SAM peut aussi être écrit en JSON.
- **Correction proposée** : what | Un SAM template reste, lui, du YAML. | Un SAM template reste, lui, du YAML ou du JSON. | A SAM template is still YAML. | A SAM template is still YAML or JSON.
- **Preuve** : « If your template is in your current working directory and is named template.[yaml|yml|json], this option is not required. » https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-cli-command-reference-sam-validate.html
- **Preuve** : « Each L1 construct maps directly to a single AWS CloudFormation resource. » https://docs.aws.amazon.com/cdk/v2/guide/constructs.html
- **Preuve** : « L2 constructs include sensible default property configurations, best practice security policies, and generate a lot of the boilerplate code and glue logic for you. » https://docs.aws.amazon.com/cdk/v2/guide/constructs.html
- **Preuve** : « L3 constructs are used to create entire AWS architectures for particular use cases in your application. » https://docs.aws.amazon.com/cdk/v2/guide/constructs.html
- **Preuve** : « You can also create and share components as reusable code libraries through artifact repositories, such as AWS CodeArtifact. » https://docs.aws.amazon.com/cdk/v2/guide/best-practices.html
- **Preuve** : « Instead, use AWS features such as service control policies and permission boundaries to enforce your security guardrails at the organization level. » https://docs.aws.amazon.com/cdk/v2/guide/best-practices.html
- **À contrôler aussi** (SAM + YAML) : e5-16 ; faq/beanstalk/objects/Saved configuration
- **Remarque** : La documentation montre maintenant rawData.grants.read(...) au lieu de grantRead ; aucune page lue ne dit que grantRead est retiré.

### faq/cloudformation/objects/SAM template

- **Constat** (wrong) : Champ more : un seul réglage ne suffit pas pour un déploiement canary. DeploymentPreference exige aussi AutoPublishAlias, sinon SAM renvoie une erreur.
- **Correction proposée** : more | Un réglage suffit pour un déploiement canary avec CodeDeploy. | Deux réglages, AutoPublishAlias et DeploymentPreference, suffisent pour un déploiement canary avec CodeDeploy. | One setting is enough for a canary deployment with CodeDeploy. | Two settings, AutoPublishAlias and DeploymentPreference, are enough for a canary deployment with CodeDeploy.
- **Preuve** : « You must specify an AutoPublishAlias in your AWS::Serverless::Function to use a DeploymentPreference object, otherwise an error will result. » https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-property-function-deploymentpreference.html
- **Preuve** : « comes built-in with CodeDeploy to provide gradual AWS Lambda deployments » https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/automating-updates-to-serverless-apps.html
- **Preuve** : « with unique syntax types that use shorthand syntax with fewer lines of code than CloudFormation » https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-specification.html
- **Preuve** : « You can use the SAM CLI to test Lambda functions locally, simulate API Gateway endpoints, and debug serverless applications on your development machine before deploying to AWS. » https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/what-is-sam.html
- **Preuve** : « to automatically sync local changes to the cloud, speeding up your development and cloud testing workflows » https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/what-is-sam.html
- **À contrôler aussi** (SAM + canary + réglage) : rien

### faq/cloudformation/objects/StackSet

- **Constat** (misleading) : Champ more : la fiche parle du mode Organizations et promet des ressources « dans tous les comptes ». Dans ce mode, CloudFormation ne déploie jamais dans le compte de gestion, même s'il est dans l'OU visée : c'est un piège d'examen.
- **Correction proposée** : more | Bon pour des rôles IAM, Config ou GuardDuty dans tous les comptes. | Bon pour des rôles IAM, Config ou GuardDuty dans tous les comptes membres ; avec Organizations, le compte de gestion ne reçoit rien. | Good for IAM roles, Config or GuardDuty in all accounts. | Good for IAM roles, Config or GuardDuty in all member accounts; with Organizations, the management account receives nothing.
- **Preuve** : « CloudFormation doesn't deploy stacks to the management account, even if that account is part of your organization or belongs to an organizational unit (OU). » https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/stacksets-orgs-associate-stackset-with-org.html
- **Preuve** : « CloudFormation can automatically deploy additional stacks to new AWS Organizations accounts when they're added to your target organization or organizational units (OUs). » https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/stacksets-orgs-manage-auto-deployment.html
- **Preuve** : « For Account removal behavior, choose Delete stacks or Retain stacks. » https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/stacksets-orgs-manage-auto-deployment.html
- **Preuve** : « A StackSet ensures consistent deployment of the same stack resources, with the same settings, to all specified target accounts within the Regions you choose. » https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/stacksets-concepts.html
- **À contrôler aussi** (StackSet + tous les comptes) : d2-26 ; e2-12 ; e5-19 ; faq/organizations/items/Qu'est-ce que le trusted access ? ; faq/organizations/objects/Trusted access ; faq/cloudformation/items/Comment déployer dans tous les comptes ? ; faq/cloudformation/architectures/Socle commun à tous les comptes
- **Remarque** : « Réponse très fréquente à l'examen » ne se prouve pas par la documentation.

### faq/detection/objects/Automation rule

- **Constat** (misleading) : Champ what : « Security Hub » désigne maintenant un autre service que Security Hub CSPM. Ses automation rules peuvent aussi créer un ticket Jira ou ServiceNow, sans règle EventBridge. La limite décrite ne vaut que pour Security Hub CSPM.
- **Correction proposée** : what | Modifie les findings de Security Hub dès leur arrivée | Modifie les findings de Security Hub CSPM dès leur arrivée | Edits Security Hub findings as they arrive | Edits Security Hub CSPM findings as they arrive
- **Preuve** : « A finding rule matches findings and updates finding details or creates a ticket for a third-party integration. » https://docs.aws.amazon.com/securityhub/latest/userguide/securityhub-v2-automation-rules.html
- **Preuve** : « As it ingests findings, Security Hub CSPM can apply a variety of rule actions, such as suppressing findings, changing their severity, and adding notes. » https://docs.aws.amazon.com/securityhub/latest/userguide/automation-rules.html
- **Preuve** : « You can create and manage automation rules from a Security Hub CSPM administrator account only » https://docs.aws.amazon.com/securityhub/latest/userguide/automation-rules.html
- **Preuve** : « The templates leverage EventBridge event rules and Lambda functions » https://docs.aws.amazon.com/securityhub/latest/userguide/securityhub-cloudwatch-events.html
- **À contrôler aussi** (automation rule + Security Hub) : d2-65 ; faq/detection/objects/Suppression rule

### faq/detection/objects/Règle EventBridge

- **Constat** (misleading) : Champ what : « ne change que le finding » n'est vrai que pour Security Hub CSPM. Dans le nouveau Security Hub, une automation rule peut aussi créer un ticket Jira ou ServiceNow.
- **Correction proposée** : what | L'automation rule, elle, ne change que le finding. | L'automation rule de Security Hub CSPM, elle, ne change que le finding. | An automation rule only changes the finding. | A Security Hub CSPM automation rule only changes the finding.
- **Preuve** : « A finding rule matches findings and updates finding details or creates a ticket for a third-party integration. » https://docs.aws.amazon.com/securityhub/latest/userguide/securityhub-v2-automation-rules.html
- **Preuve** : « As it ingests findings, Security Hub CSPM can apply a variety of rule actions, such as suppressing findings, changing their severity, and adding notes. » https://docs.aws.amazon.com/securityhub/latest/userguide/automation-rules.html
- **Preuve** : « Value range: 7.0 - 8.9 » https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_findings-severity.html
- **Preuve** : « If you set up finding notifications through EventBridge in your administrator account, you will receive notifications of findings from both your account and member accounts. » https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_findings_eventbridge.html
- **À contrôler aussi** (automation rule + ne change que) : rien

### faq/detection/objects/Trusted IP list

- **Constat** (misleading) : Champ more : « tout à fait » est faux. Une trusted IP list ne vaut que pour les findings tirés de CloudTrail et des VPC Flow Logs, pas pour ceux des requêtes DNS ; GuardDuty peut donc encore alerter.
- **Correction proposée** : more | GuardDuty se tait alors tout à fait pour elles, même en cas de vraie attaque. | GuardDuty se tait alors pour elles sur CloudTrail et les Flow Logs, même en cas de vraie attaque. | GuardDuty then stays completely silent for them, even in a real attack. | GuardDuty then stays silent for them on CloudTrail and Flow Logs, even in a real attack.
- **Preuve** : « In an IP address list, the entries apply to CloudTrail and VPC Flow Logs in Amazon VPC findings, but not to Route53 Resolver DNS query logs findings. » https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_upload-lists.html
- **Preuve** : « GuardDuty does not generate findings for entries listed in trusted sources. » https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_upload-lists.html
- **À contrôler aussi** (trusted IP + tout à fait) : rien

### faq/dns/objects/Multivalue answer routing

- **Constat** (misleading) : Champ more : le health check est présenté comme acquis pour chaque adresse, avec « seules les saines sont renvoyées ». Il est facultatif : sans lui, Route 53 juge l'adresse toujours saine et la renvoie même en panne.
- **Correction proposée** : more | Chaque adresse a son enregistrement et son health check, et seules les saines sont renvoyées. | Chaque adresse a son enregistrement. Ajoute-lui un health check : sans lui, elle est toujours jugée saine. | Each address has its record and its health check, and only healthy ones are returned. | Each address has its record. Add a health check to it: without one, it is always considered healthy.
- **Preuve** : « If you don't associate a health check with a multivalue answer record, Route 53 always considers the record to be healthy. » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-multivalue.html
- **Preuve** : « Route 53 responds to DNS queries with up to eight healthy records » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-multivalue.html
- **Preuve** : « you create one multivalue answer record for each resource and, optionally, link a Route 53 health check with each record » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-multivalue.html
- **Preuve** : « client software can try another IP address in the response » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-multivalue.html
- **Preuve** : « This isn't a substitute for a load balancer » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-multivalue.html
- **Preuve** : « Multivalue answer routing policy – Use when you want Route 53 to respond to DNS queries with up to eight healthy records selected at random. » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy.html
- **Preuve** : « You can specify multiple values for almost any record, but with multivalue answer routing, you can also check the health of each resource. » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-multivalue.html
- **Preuve** : « If you associate a health check with a multivalue answer record, Route 53 responds to DNS queries with the corresponding IP address only when the health check is healthy. » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-multivalue.html
- **À contrôler aussi** (multivalue + health check + seules les saines) : rien
- **Remarque** : Si toutes les adresses sont en panne, Route 53 renvoie quand même jusqu'à huit adresses en panne.

### faq/dns/objects/Simple routing

- **Constat** (misleading) : Champ more : « Un seul enregistrement par nom » est trop large. L'interdiction porte sur le même nom et le même type : un A et un AAAA peuvent partager un nom.
- **Correction proposée** : more | Un seul enregistrement par nom, avec | Un seul enregistrement par nom et par type, avec | A single record per name, with | A single record per name and type, with
- **Preuve** : « you can't create multiple records with the same name and type, but you can specify multiple values in the same record, such as multiple IP addresses » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-simple.html
- **Preuve** : « you can't create multiple records with the same name and type, but you can specify multiple values in the same record, such as multiple IP addresses » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-simple.html
- **Preuve** : « Route 53 returns all values to the recursive resolver in random order » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-simple.html
- **Preuve** : « you can configure Route 53 to evaluate the health of the resource » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/dns-failover-simple-configs.html
- **Preuve** : « With simple routing, although you can specify multiple IP addresses, they are not health checked. » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-simple.html
- **Preuve** : « Multivalue answer routing policy – Use when you want Route 53 to respond to DNS queries with up to eight healthy records selected at random. » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy.html
- **À contrôler aussi** (un seul enregistrement + par nom) : rien

### faq/dns/objects/Weighted routing

- **Constat** (wrong) : Champ what : « Les autres politiques dépendent du client ou de l'état des cibles » est faux pour simple routing, qui ne dépend ni de l'un ni de l'autre. Le poids, lui, peut aussi tenir compte de l'état des cibles.
- **Correction proposée** : what | Les autres politiques dépendent du client ou de l'état des cibles. | Seule cette politique répartit selon des poids. | The other policies depend on the client or on target health. | Only this policy splits by weights.
- **Preuve** : « With simple routing, although you can specify multiple IP addresses, they are not health checked. » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-simple.html
- **Preuve** : « Weighted routing policy – Use to route traffic to multiple resources in proportions that you specify. » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy.html
- **Preuve** : « If all the records that have a weight greater than 0 are unhealthy, Route 53 responds to queries with the zero-weighted records. » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-weighted.html
- **Preuve** : « If you give nonzero weights to some records in a group of weighted records and zero weights to others, health checks work the same as when all records have nonzero weights, except for the following: » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-weighted.html
- **Preuve** : « This can be useful for load balancing and testing new versions of software. » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-weighted.html
- **Preuve** : « If you want to stop sending traffic to a resource, change the weight for that record to 0. » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-weighted.html
- **Preuve** : « Amazon Route 53 sends traffic to a resource based on the weight you assign to the record as a share of the total weight for all records in the group: » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-weighted.html
- **À contrôler aussi** (autres politiques + dépendent du client) : rien

### faq/dynamodb/objects/MemoryDB cluster

- **Constat** (contradiction) : Champ what : « ElastiCache, lui, reste un cache » est périmé et contredit le champ more de la même fiche. ElastiCache for Valkey peut être durable et servir de base persistante.
- **Correction proposée** : what | ElastiCache, lui, reste un cache. | ElastiCache, lui, est d'abord un cache, durable en option avec Valkey. | ElastiCache remains a cache. | ElastiCache is first a cache, with optional durability on Valkey.
- **Preuve** : « ElastiCache is a service that is commonly used to cache data from other databases and data stores using Valkey, Memcached, or Redis OSS. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/related-services-choose-between-memorydb-and-redis.html
- **Preuve** : « For node-based Valkey clusters, you can enable durability to persist your data in a distributed Multi-AZ transactional log. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html
- **Preuve** : « We recommend using ElastiCache for new workloads. » https://aws.amazon.com/memorydb/faqs/
- **Preuve** : « If the primary node fails, a failover is triggered to a consistent replica which ensures no data is lost during failover. » https://docs.aws.amazon.com/memorydb/latest/devguide/autofailover.html
- **Preuve** : « With MemoryDB, all of your data is stored in memory, which enables you to achieve microsecond read and single-digit millisecond write latency and high throughput. » https://docs.aws.amazon.com/memorydb/latest/devguide/what-is-memorydb.html
- **Preuve** : « Delivering both in-memory performance and Multi-AZ durability, MemoryDB can be used as a high-performance primary database for your microservices applications » https://docs.aws.amazon.com/memorydb/latest/devguide/what-is-memorydb.html
- **À contrôler aussi** (ElastiCache + reste un cache) : rien

### faq/dynamodb/objects/Replication group ElastiCache

- **Constat** (misleading) : Champ more : « Les lectures vont au reader endpoint » n'est vrai que sans le mode cluster. La fiche décrit un groupe à « un ou plusieurs shards » ; avec le mode cluster activé, on se connecte au configuration endpoint.
- **Correction proposée** : more | Les lectures vont au reader endpoint. | Sans le mode cluster, les lectures vont au reader endpoint ; avec lui, tout passe par le configuration endpoint. | Reads go to the reader endpoint. | With cluster mode disabled, reads go to the reader endpoint; with it enabled, everything goes through the configuration endpoint.
- **Preuve** : « Use the Reader Endpoint to evenly split incoming connections to the endpoint between all read replicas. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Endpoints.html
- **Preuve** : « For Valkey or Redis OSS (cluster mode enabled) clusters, use the cluster's Configuration Endpoint for all operations that support cluster mode enabled commands. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Endpoints.html
- **Preuve** : « Because the data is updated on the replica nodes asynchronously, there may be some data loss due to latency in updating the replica nodes. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Replication.html
- **Preuve** : « If the primary node fails, ElastiCache automatically promotes the replica with the least replication lag to primary. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/AutoFailover.html
- **Preuve** : « By using the Global Datastore feature, you can work with fully managed, fast, reliable, and secure Valkey or Redis OSS cluster replication across AWS Regions. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Redis-Global-Datastore.html
- **À contrôler aussi** (reader endpoint) : d1-34 ; d3-21 ; d4-19 ; e1-18 ; e1-54 ; faq/rds/items/Quel point d'accès utiliser avec Aurora ? ; faq/rds/objects/Multi-AZ DB cluster ; faq/rds/objects/Cluster endpoint Aurora ; faq/rds/objects/Reader endpoint Aurora ; faq/rds/objects/Custom endpoint Aurora

### faq/dynamodb/objects/Shard ElastiCache

- **Constat** (misleading) : Champ more : « les réplicas n'aident que les lectures » est faux. AWS dit qu'ils protègent aussi contre la perte de données et permettent la bascule. L'idée juste est qu'ils n'augmentent pas les écritures.
- **Correction proposée** : more | les réplicas n'aident que les lectures | les réplicas augmentent les lectures et protègent d'une panne, mais n'augmentent pas les écritures | replicas only help reads | replicas increase reads and protect against a failure, but do not increase writes
- **Preuve** : « Read replicas improve read throughput and guard against data loss in cases of a node failure. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Replication.Redis.Groups.html
- **Preuve** : « Applications can write only to the primary node. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Replication.Redis.Groups.html
- **Preuve** : « Valkey or Redis OSS (cluster mode disabled) clusters never have more than one shard » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/CacheNodes.NodeGroups.html
- **Preuve** : « you can scale your Valkey or Redis OSS (cluster mode enabled) cluster dynamically with no downtime. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/scaling-redis-cluster-mode-enabled.html
- **Preuve** : « Adding shards doesn’t help when traffic concentrates on a few hot keys. » https://aws.amazon.com/blogs/database/auto-scale-amazon-elasticache-for-valkey-and-redis-oss-on-custom-metrics/
- **À contrôler aussi** (réplicas + que les lectures) : rien

### faq/elb/objects/Authorizer

- **Constat** (misleading) : Champ more : aucune page trouvée ne dit qu'un appel refusé « ne coûte presque rien ». De plus, avec un Lambda authorizer, un refus peut lancer la fonction de contrôle, qui est facturée. Retirer « et ne coûte presque rien » suffirait ; le reste est prouvé.
- **Correction proposée** : more | ne lance pas la fonction et ne coûte presque rien. | ne lance pas la fonction de ton API. | does not run the function and costs almost nothing. | does not run your API function.
- **Preuve** : « The request returns 401, because API Gateway rejects it before the integration runs. » https://aws.amazon.com/blogs/compute/securing-rest-apis-with-jwt-authorizers-in-amazon-api-gateway/
- **Preuve** : « Standard AWS IAM roles and policies offer flexible and robust access controls that can be applied to an entire API or individual methods. » https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-control-access-to-api.html
- **Preuve** : « For more information, see Control access to REST APIs using Amazon Cognito user pools as an authorizer. » https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-control-access-to-api.html
- **Preuve** : « JWT authorizers validate JSON Web Tokens from an OpenID Connect identity provider in the gateway, without a function. » https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-control-access-to-api.html
- **Preuve** : « If access is denied, API Gateway returns a suitable HTTP status code, such as 403 ACCESS_DENIED. » https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-use-lambda-authorizer.html
- **À contrôler aussi** (refusé + presque rien) : rien

### faq/elb/objects/Server Name Indication (SNI)

- **Constat** (misleading) : Champ more : « Les certificats émis par ACM se renouvellent seuls » n'est vrai qu'avec la validation par DNS. Avec la validation par e-mail, le propriétaire du domaine doit agir à chaque renouvellement.
- **Correction proposée** : more | Les certificats émis par ACM se renouvellent seuls, pas ceux que tu importes. | Les certificats ACM validés par DNS se renouvellent seuls, pas ceux que tu importes. | Certificates issued by ACM renew by themselves, not those you import. | ACM certificates validated by DNS renew by themselves, not those you import.
- **Preuve** : « This means that ACM will either renew your certificates automatically (if you are using DNS validation), or it will send you email notices when expiration is approaching. » https://docs.aws.amazon.com/acm/latest/userguide/managed-renewal.html
- **Preuve** : « Renewing a certificate requires action by the domain owner. » https://docs.aws.amazon.com/acm/latest/userguide/email-validation.html
- **Preuve** : « If the hostname provided by a client matches a single certificate in the certificate list, the load balancer selects this certificate. » https://docs.aws.amazon.com/elasticloadbalancing/latest/application/https-listener-certificates.html
- **Preuve** : « The load balancer uses a smart certificate selection algorithm with support for SNI. » https://docs.aws.amazon.com/elasticloadbalancing/latest/network/tls-listener-certificates.html
- **Preuve** : « Certificates per Application Load Balancer (excluding default certificates) 25 Yes » https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-limits.html
- **Preuve** : « If you imported a certificate into ACM, you must monitor the expiration date of the certificate and renew it before it expires. » https://docs.aws.amazon.com/elasticloadbalancing/latest/application/https-listener-certificates.html
- **À contrôler aussi** (ACM + renouvel + seuls) : rien
- **Remarque** : AWS annonce l'arrêt de la validation par e-mail au cours de 2027 (acm/latest/userguide/email-validation.html). « Le Classic Load Balancer ne le gère pas » : juste d'après le tableau comparatif de https://aws.amazon.com/elasticloadbalancing/features/ (ligne SNI : coché pour ALB et NLB, tiret pour le Classic), mais une case de tableau ne peut pas être citée.

### faq/elb/objects/WebSocket API

- **Constat** (translation) : Champ more : « cours en direct » se lit comme des leçons en direct, alors que l'anglais dit « live prices ». L'exemple d'AWS est la bourse, pas l'enseignement.
- **Correction proposée** : more | discussion, jeu, cours en direct. | discussion, jeu, cours de bourse en direct. | chat, game, live prices. | chat, game, live prices.
- **Preuve** : « WebSocket APIs are often used in real-time applications such as chat applications, collaboration platforms, multiplayer games, and financial trading platforms. » https://docs.aws.amazon.com/whitepapers/latest/best-practices-api-gateway-private-apis-integration/websocket-api.html
- **Preuve** : « API Gateway returns this status code when the client is idle for 10 minutes or reaches the maximum 2 hour connection lifetime. » https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-websocket-api-overview.html
- **Preuve** : « This bidirectional behavior enables richer client/service interactions because services can push data to clients without requiring clients to make an explicit request. » https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-websocket-api.html
- **Preuve** : « API Gateway returns this status code when the client is idle for 10 minutes or reaches the maximum 2 hour connection lifetime. » https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-websocket-api-overview.html
- **Preuve** : « When this route is invoked, it calls a Lambda function that stores your connection ID in DynamoDB. » https://docs.aws.amazon.com/apigateway/latest/developerguide/websocket-api-chat-app.html
- **Preuve** : « A client can send messages to a service, and services can independently send messages to clients. » https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-websocket-api.html
- **À contrôler aussi** (WebSocket + cours en direct) : rien

### faq/hybride/objects/Hosted VIF

- **Constat** (contradiction) : `what` et `more` disent qu'une hosted connection est une liaison ou une ligne « entière ». C'est une connexion logique sur le port du partenaire, comme le dit la fiche « Hosted connection » (« une part de la liaison »).
- **Correction proposée** : what | une liaison entière vendue par un partenaire | une part de la liaison d'un partenaire | a whole link sold by a partner | a share of a partner's link
more | une ligne entière vendue par un partenaire | une part de la ligne d'un partenaire | a whole line sold by a partner | a share of a partner's line
- **Preuve** : « Direct Connect hosted connections are logical connections that a Direct Connect Partner provisions for you » https://aws.amazon.com/blogs/networking-and-content-delivery/selecting-the-right-aws-private-connectivity-options-a-decision-framework/
- **Preuve** : « The partner owns the port and adjusts bandwidth » https://aws.amazon.com/blogs/networking-and-content-delivery/selecting-the-right-aws-private-connectivity-options-a-decision-framework/
- **Preuve** : « To use your Direct Connect connection with another account, you can create a hosted virtual interface for that account. » https://docs.aws.amazon.com/directconnect/latest/UserGuide/hosted-vif.html
- **À contrôler aussi** (hosted connection + entière) : rien

### faq/hybride/objects/Outposts rack

- **Constat** (outdated) : `what` conseille Outposts server pour un petit site, alors qu'AWS a arrêté sa vente et ne prend plus de nouveaux clients, comme le dit la fiche « Outposts server ». `more` dit aussi que la capacité est fixe : elle est limitée au matériel installé, mais on peut en commander davantage.
- **Correction proposée** : what | Outposts server suffit à un petit site. | Outposts server visait les petits sites, mais AWS ne le vend plus. | An Outposts server is enough for a small site. | The Outposts server was for small sites, but AWS no longer sells it.
more | La capacité est fixe. | La capacité est limitée : pour l'augmenter, il faut passer commande. | Capacity is fixed. | Capacity is limited: to increase it, you must place an order.
- **Preuve** : « AWS has discontinued sales for both 1U Outposts server and the 2U Outposts server. » https://docs.aws.amazon.com/outposts/latest/server-userguide/what-is-outposts.html
- **Preuve** : « Outposts servers provide local compute and networking services to sites that have limited space or smaller capacity requirements. » https://docs.aws.amazon.com/outposts/latest/server-userguide/what-is-outposts.html
- **Preuve** : « the compute and storage capacity available in the Outpost is finite and determined by the size and number of racks that AWS installs at your site » https://docs.aws.amazon.com/outposts/latest/userguide/order-outpost-capacity.html
- **Preuve** : « If you are adding capacity to an existing Outpost, your order will be prorated to align with your existing Outpost's contract end date. » https://docs.aws.amazon.com/outposts/latest/userguide/order-outpost-capacity.html
- **Preuve** : « When the nearest public cloud servers are not close enough to meet single-digit millisecond latency requirements, AWS Outposts can help run business applications where you need them for manufacturing execution systems (MES) » https://aws.amazon.com/outposts/
- **À contrôler aussi** (Outposts server + petit site) : faq/hybride/objects/Outposts server

### faq/hybride/objects/Private IP VPN

- **Constat** (misleading) : `what` dit que les autres VPN passent par internet. Un Site-to-Site VPN classique peut aussi passer par Direct Connect, sur une public VIF : la vraie différence est l'usage d'adresses publiques, comme le dit `more`.
- **Correction proposée** : what | les autres VPN passent par internet | un VPN sur public VIF exige, lui, des adresses publiques | the other VPNs go over the internet | a VPN over a public VIF needs public addresses
- **Preuve** : « The customer gateway determines that the best route to the AWS VPN endpoint public IP address is through the Direct Connect public VIF. » https://docs.aws.amazon.com/reference-architecture-diagrams/latest/traffic-encryption-direct-connect/encryption-vpn-to-vpc.html
- **Preuve** : « Previously, customers had to use a public Direct Connect virtual interface (VIF) for encrypting traffic over Direct Connect, which requires public IP addresses for VPN endpoints. » https://docs.aws.amazon.com/vpn/latest/s2svpn/private-ip-dx.html
- **À contrôler aussi** (autres VPN + internet) : rien

### faq/kms/objects/AWS Private CA

- **Constat** (wrong) : more : « plus chaque certificat » est faux. Un certificat privé dont la clé privée reste inaccessible, comme ceux qu'ACM pose sur un ALB, CloudFront ou API Gateway, est gratuit.
- **Correction proposée** : more | Elle est payée au mois, plus chaque certificat ; | Elle est payée au mois, plus les certificats dont tu peux lire la clé privée ; | It is paid monthly, plus each certificate; | It is paid monthly, plus the certificates whose private key you can access;
- **Preuve** : « Private certificates whose private key you cannot access are free. » https://docs.aws.amazon.com/privateca/latest/userguide/PcaWelcome.html
- **Preuve** : « Your account is charged a monthly price for each private CA starting from the time that you create it. » https://docs.aws.amazon.com/privateca/latest/userguide/PcaWelcome.html
- **Preuve** : « This charge includes certificates that you export from ACM and certificates that you create from the AWS Private CA API or AWS Private CA CLI. » https://docs.aws.amazon.com/privateca/latest/userguide/PcaWelcome.html
- **Preuve** : « Authenticating users, computers, API endpoints, and IoT devices » https://docs.aws.amazon.com/privateca/latest/userguide/PcaWelcome.html
- **Preuve** : « the load balancer authenticates clients using certificates from third-party certificate authority (CA) or by using the AWS Private Certificate Authority (PCA) » https://docs.aws.amazon.com/elasticloadbalancing/latest/application/mutual-authentication.html
- **Preuve** : « You can define a trust anchor as a reference to an AWS Private Certificate Authority (AWS Private CA) or by uploading a CA certificate. » https://docs.aws.amazon.com/rolesanywhere/latest/APIReference/API_CreateTrustAnchor.html
- **Preuve** : « you can use a private certificate from AWS Private Certificate Authority to authenticate your VPN. » https://docs.aws.amazon.com/vpn/latest/s2svpn/vpn-tunnel-authentication-options.html
- **Preuve** : « For a private PKI, your organization's IT must ensure that each browser or system has previously added the private root CA to its trust store. » https://docs.aws.amazon.com/privateca/latest/userguide/ca-hierarchy.html
- **Preuve** : « CAs with short-lived certificate mode cost less than general-purpose CAs. » https://docs.aws.amazon.com/privateca/latest/userguide/short-lived-certificates.html
- **Preuve** : « Use AWS Resource Access Manager (RAM) to share the CA as a resource with a principal in another account or with AWS Organizations. » https://docs.aws.amazon.com/privateca/latest/userguide/pca-resource-sharing.html
- **À contrôler aussi** (Private CA + chaque certificat) : rien

### faq/messagerie/objects/Replay

- **Constat** (outdated) : Champ what : une archive n'est plus toujours nécessaire. Le nouveau Custom Event Bus garde ses événements et les rejoue sans archive ; l'archive reste nécessaire pour le bus par défaut et les bus Classic. La fiche « Event bus » du même lot le dit déjà.
- **Correction proposée** : what | Il faut d'abord une archive qui les a gardés. | Bus par défaut ou Classic : il faut d'abord une archive. Le nouveau Custom Event Bus rejoue sans archive. | You first need an archive that kept them. | Default or Classic bus: you first need an archive. The new Custom Event Bus replays without one.
- **Preuve** : « There is no separate replay API: a subscriber reads retained events from its starting position » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-custom-bus-replay.html
- **Preuve** : « Retention of every event for 1 to 365 days, set on the bus. » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-custom-bus-what-is.html
- **Preuve** : « To keep a copy, add an archive to the bus. You can replay archived events later. » https://docs.aws.amazon.com/help-panel/eventbridge/latest/console/hp-nexus-custom-event-bus-classic.html
- **Preuve** : « you specify a time period for the event you want EventBridge to resend to the source event bus » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-replay-archived-event.html
- **Preuve** : « You can also specify for EventBridge to send the events to specific rules. » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-replay-archived-event.html
- **Preuve** : « Events aren't necessarily replayed in the same order that they were added to the archive. » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-archive.html
- **Preuve** : « You can also use an archive to replay events for new functionality. » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-archive.html
- **Preuve** : « When EventBridge sends an event from an archive to the source event bus during a replay, it adds a metadata field to the event, replay-name, which contains the name of the replay. » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-archive.html
- **À contrôler aussi** (replay + archive) : d1-46 ; d5-39 ; d5-53 ; faq/messagerie/items/À quoi servent archive et replay ? ; faq/messagerie/objects/FIFO topic ; faq/messagerie/objects/Event bus ; faq/messagerie/objects/Archive EventBridge
- **Remarque** : Le champ replay-name et le choix des règles, dans more, décrivent le replay d'une archive ; le Custom Event Bus marque ses événements rejoués avec aws:DeliveryType.

### faq/sagemaker/objects/Inference component

- **Constat** (misleading) : La part de GPU ne « s'ajuste » pas seule : on la fixe pour chaque modèle. Ce sont les copies qui varient, et seulement si on configure un auto scaling, pas d'elles-mêmes.
- **Correction proposée** : what | sa part réservée de GPU, qui s'ajuste seule. | sa part réservée de GPU et son propre nombre de copies. | its own reserved share of GPU, scaled on its own. | its own reserved share of GPU and its own number of copies.
more | un nombre de copies qui varie seul, jusqu'à zéro | un nombre de copies qu'un auto scaling peut ajuster, jusqu'à zéro | a number of copies that varies by itself, down to zero | a number of copies that auto scaling can adjust, down to zero
- **Preuve** : « When you set up auto scaling for an endpoint, you can allow the scale-in process to reduce the number of in-service instances to zero. » https://docs.aws.amazon.com/sagemaker/latest/dg/endpoint-auto-scaling-zero-instances.html
- **Preuve** : « tailoring how the required CPU cores, accelerators, and memory are allocated to the model » https://docs.aws.amazon.com/sagemaker/latest/dg/realtime-endpoints-deploy-models.html
- **Preuve** : « You can scale any inference component copy down to zero, which makes room for another copy to scale up. » https://docs.aws.amazon.com/sagemaker/latest/dg/realtime-endpoints-deploy-models.html
- **Preuve** : « You can specify how many copies of each model to host, and you can set a minimum number of copies to ensure that the model loads in the quantity that you require to serve requests. » https://docs.aws.amazon.com/sagemaker/latest/dg/realtime-endpoints-deploy-models.html
- **Preuve** : « For more information about adjusting the number of copies automatically in response to traffic, see Automatic scaling. » https://docs.aws.amazon.com/sagemaker/latest/dg/realtime-endpoints-deploy-models.html
- **À contrôler aussi** (inference component + varie seul) : rien

### faq/sagemaker/objects/Real-time endpoint

- **Constat** (misleading) : « toujours allumées » et « se paie jour et nuit » sont trop absolus : AWS permet à un endpoint temps réel de descendre à zéro instance s'il héberge des inference components. La fiche « Peut-on descendre à zéro instance ? » le dit aussi.
- **Correction proposée** : what | sur des instances toujours allumées | sur des instances déjà allumées | on instances always on | on instances already on
more | mais se paie jour et nuit. | mais se paie jour et nuit, sauf si des inference components le font descendre à zéro. | but is paid day and night. | but is paid day and night, unless inference components let it drop to zero.
- **Preuve** : « An endpoint can scale to and from zero instances only if it hosts inference components. » https://docs.aws.amazon.com/sagemaker/latest/dg/endpoint-auto-scaling-zero-instances.html
- **Preuve** : « By doing so, you save costs during periods when your endpoint isn't serving inference requests and therefore doesn't require any active instances. » https://docs.aws.amazon.com/sagemaker/latest/dg/endpoint-auto-scaling-zero-instances.html
- **Preuve** : « Real-time inference can support payload sizes up to 25 MB and processing times of 60 seconds for regular responses and 8 min for streaming responses. » https://docs.aws.amazon.com/sagemaker/latest/dg/deploy-model-options.html
- **À contrôler aussi** (temps réel + toujours allumées) : rien

### faq/sagemaker/objects/Shadow variant

- **Constat** (misleading) : Champ what : « seulement enregistrées » est faux, car AWS laisse le choix entre jeter et enregistrer les réponses. Le champ more le dit bien.
- **Correction proposée** : what | mais ses réponses sont seulement enregistrées. | mais ses réponses sont enregistrées ou jetées. | but its answers are only recorded. | but its answers are recorded or discarded.
- **Preuve** : « Only the responses of the production variant are returned to the calling application. » https://docs.aws.amazon.com/sagemaker/latest/dg/shadow-tests.html
- **Preuve** : « Select a production variant you want to test against, and SageMaker AI automatically deploys the new variant in shadow mode and routes a copy of the inference requests to it in real time within the same endpoint. » https://docs.aws.amazon.com/sagemaker/latest/dg/shadow-tests.html
- **Preuve** : « You are considering promoting a new model that has been validated offline to production, but want to evaluate operational performance metrics such as latency and error rate before making this decision. » https://docs.aws.amazon.com/sagemaker/latest/dg/shadow-tests.html
- **Preuve** : « You can choose to discard or log the responses of the shadow variant for offline comparison. » https://docs.aws.amazon.com/sagemaker/latest/dg/shadow-tests.html
- **À contrôler aussi** (shadow + seulement enregistrées) : rien

### faq/step-functions/objects/Map state

- **Constat** (misleading) : more : « environ 40 éléments à la fois » laisse croire à un ordre de grandeur que l'on peut dépasser. AWS donne un plafond : jusqu'à 40 itérations en parallèle en mode Inline.
- **Correction proposée** : more | il traite environ 40 éléments à la fois | il traite jusqu'à 40 éléments à la fois | it handles about 40 items at a time | it handles up to 40 items at a time
- **Preuve** : « In this mode, the Map state supports up to 40 concurrent iterations. » https://docs.aws.amazon.com/step-functions/latest/dg/state-map-inline.html
- **Preuve** : « Specifies an integer value that provides the upper bound on the number of Map state iterations that can run in parallel. » https://docs.aws.amazon.com/step-functions/latest/dg/state-map-inline.html
- **Preuve** : « In this mode, each iteration of the Map state runs in the context of the workflow that contains the Map state. » https://docs.aws.amazon.com/step-functions/latest/dg/state-map.html
- **Preuve** : « In this mode, you can also overcome execution history limitations because the child workflow executions started by the Map state maintain their own, separate execution histories » https://docs.aws.amazon.com/step-functions/latest/dg/state-map.html
- **Preuve** : « Use the Map state in Inline mode if your workflow's execution history won't exceed 25,000 entries, or if you don't require more than 40 concurrent iterations. » https://docs.aws.amazon.com/step-functions/latest/dg/state-map.html
- **Preuve** : « Lets you run up to 10,000 parallel child workflow executions to process millions of data items at one time. » https://docs.aws.amazon.com/step-functions/latest/dg/state-map.html
- **Preuve** : « Enforces a limit of 256 KiB on the input payload size and 25,000 entries in the execution event history. » https://docs.aws.amazon.com/step-functions/latest/dg/state-map.html
- **À contrôler aussi** (Map + environ 40) : rien

### faq/stockage/objects/Data Lifecycle Manager

- **Constat** (misleading) : « more » : « Une politique vise des étiquettes » est trop général. Seules les politiques personnalisées visent des étiquettes ; une politique par défaut couvre tous les volumes ou instances de la Région sans sauvegarde récente.
- **Correction proposée** : more | Une politique vise des étiquettes | Une politique personnalisée vise des étiquettes | A policy targets tags | A custom policy targets tags
- **Preuve** : « Custom policies target specific resources based on their assigned tags and support advanced features, such as fast snapshot restore, snapshot archiving, cross-account copying, and pre and post scripts. » https://docs.aws.amazon.com/ebs/latest/userguide/dlm-elements.html
- **Preuve** : « Default policies back up all volumes and instances in a Region that do not have recent backups. » https://docs.aws.amazon.com/ebs/latest/userguide/dlm-elements.html
- **Preuve** : « provides a complete backup solution for Amazon EC2 instances and EBS volumes at no additional cost » https://docs.aws.amazon.com/ebs/latest/userguide/snapshot-lifecycle.html
- **À contrôler aussi** (Data Lifecycle Manager + étiquettes) : rien

### faq/stockage/objects/Recycle Bin rule

- **Constat** (outdated) : « what » et « more » : la Corbeille garde aussi les volumes EBS supprimés, et la durée de 1 jour à 1 an ne vaut que pour les snapshots et les AMI. Un volume n'y reste que de 1 à 7 jours.
- **Correction proposée** : what | les snapshots et AMI supprimés | les volumes EBS, snapshots et AMI supprimés | deleted snapshots and AMIs | deleted EBS volumes, snapshots and AMIs
more | la ressource reste récupérable de 1 jour à 1 an, selon ton choix. | un snapshot ou une AMI reste récupérable de 1 à 365 jours, un volume de 1 à 7 jours, selon ton choix. | the resource stays recoverable from 1 day to 1 year, as you choose. | a snapshot or an AMI stays recoverable from 1 to 365 days, a volume from 1 to 7 days, as you choose.
- **Preuve** : « Recycle Bin is a data recovery feature that enables you to restore accidentally deleted EBS volumes, EBS snapshots, and EBS-backed AMIs. » https://docs.aws.amazon.com/ebs/latest/userguide/recycle-bin.html
- **Preuve** : « EBS snapshots and EBS-backed AMIs: 1 - 365 days » https://docs.aws.amazon.com/ebs/latest/userguide/recycle-bin-concepts.html
- **Preuve** : « The supported retention periods are: EBS volumes: 1 - 7 days » https://docs.aws.amazon.com/ebs/latest/userguide/recycle-bin-concepts.html
- **Preuve** : « You can't lock tag-level retention rules, or Region-level retention rules that have exclusion tags. » https://docs.aws.amazon.com/ebs/latest/userguide/recycle-bin-lock.html
- **À contrôler aussi** (Recycle Bin + 1 an) : rien

### faq/systems-manager/objects/Automation runbook

- **Constat** (misleading) : Champ more : « une alarme peut le lancer » est trompeur. Un runbook ne figure pas parmi les actions directes d'une alarme CloudWatch ; il faut une règle EventBridge sur le changement d'état. Associée à une automation, une alarme l'arrête au lieu de la lancer.
- **Correction proposée** : more | Une règle Config, une alarme ou EventBridge peut le lancer. | Une règle Config ou EventBridge peut le lancer ; une alarme passe par EventBridge. | A Config rule, an alarm or EventBridge can start it. | A Config rule or EventBridge can start it; an alarm goes through EventBridge.
- **Preuve** : « You can use EventBridge and these events to write rules that take actions, such as notifying you, when an alarm changes state. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/cloudwatch-and-eventbridge.html
- **Preuve** : « Alarms can create OpsItems in Systems Manager Ops Center or create incidents in AWS Systems Manager Incident Manager. » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/alarm-actions.html
- **Preuve** : « If a specified alarm enters ALARM state, Automation stops the execution. » https://docs.aws.amazon.com/systems-manager/latest/userguide/automation-cw-alarm-monitoring.html
- **Preuve** : « You can start an automation by specifying a runbook as the target of an Amazon EventBridge event. » https://docs.aws.amazon.com/systems-manager/latest/userguide/running-automations-event-bridge.html
- **Preuve** : « AWS Config applies remediation using AWS Systems Manager Automation documents. » https://docs.aws.amazon.com/config/latest/developerguide/remediation.html
- **À contrôler aussi** (alarme + runbook + lancer) : faq/systems-manager/objects/OpsCenter OpsItem

### faq/systems-manager/objects/Compliance

- **Constat** (misleading) : Champ more : « On l'envoie vers Security Hub » laisse croire que toute la conformité y part. AWS n'y envoie que les correctifs de Patch Manager, pas les associations, et le service s'appelle maintenant Security Hub CSPM.
- **Correction proposée** : more | On l'envoie vers Security Hub ou, par resource data sync, vers S3 pour voir tous les comptes. | L'état des correctifs peut aller vers Security Hub CSPM. Une resource data sync envoie toute la conformité vers S3, pour voir tous les comptes. | You send it to Security Hub or, through a resource data sync, to S3 to see all accounts. | Patch status can go to Security Hub CSPM. A resource data sync sends all compliance data to S3, to see all accounts.
- **Preuve** : « Patch compliance data from Patch Manager can be sent to AWS Security Hub CSPM. » https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-compliance.html
- **Preuve** : « You can use the resource data sync feature in AWS Systems Manager to send compliance data from all of your managed nodes to a target Amazon Simple Storage Service (Amazon S3) bucket. » https://docs.aws.amazon.com/systems-manager/latest/userguide/compliance-datasync-create.html
- **Preuve** : « When you create the sync, you can specify managed nodes from multiple AWS accounts, AWS Regions, and your hybrid and multicloud environment. » https://docs.aws.amazon.com/systems-manager/latest/userguide/compliance-datasync-create.html
- **À contrôler aussi** (Compliance + Security Hub) : d2-23 ; d2-45 ; e2-13 ; faq/detection/items/GuardDuty ou Security Hub CSPM ? ; faq/audit/objects/Rapport AWS Artifact

### faq/systems-manager/objects/Fleet Manager

- **Constat** (misleading) : Champ what : « Session Manager n'ouvre qu'un terminal » est faux. Il redirige aussi un port, vers la machine ou un hôte distant, et sert de tunnel SSH ; la fiche Session Manager le dit elle-même.
- **Correction proposée** : what | Session Manager n'ouvre qu'un terminal. | Session Manager ouvre un terminal ou redirige un port. | Session Manager only opens a terminal. | Session Manager opens a terminal or forwards a port.
- **Preuve** : « To start a Session Manager port forwarding session to a remote host, version 3.1.1374.0 or later of SSM Agent must be installed on the managed node. » https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-working-with-sessions-start.html
- **Preuve** : « This includes connecting to Windows instances using the Remote Desktop Protocol (RDP), viewing folder and file contents, Windows registry management, operating system user management, and more » https://docs.aws.amazon.com/systems-manager/latest/userguide/fleet-manager.html
- **À contrôler aussi** (Session Manager + qu'un terminal) : rien

### faq/systems-manager/objects/Patch policy

- **Constat** (misleading) : Champ more : « Un nouveau compte de l'OU est couvert d'office » n'a pas de preuve. AWS dit que la patch policy vise l'organisation ou des OU, et qu'elle couvre les machines créées plus tard dans les comptes visés, mais aucune page trouvée ne parle d'un compte ajouté ensuite à l'OU. Le reste de la fiche est prouvé.
- **Correction proposée** : more | Un nouveau compte de l'OU est couvert d'office. | Dans les comptes visés, les machines créées plus tard sont couvertes aussi. | A new account in the OU is covered automatically. | In the target accounts, machines created later are covered too.
- **Preuve** : « However, if you use AWS Organizations, you can set up one patch policy that applies to all your managed nodes in all AWS Regions in all your AWS accounts. » https://docs.aws.amazon.com/systems-manager/latest/userguide/patch-manager-policies.html
- **Preuve** : « Your selection here is applied to managed nodes created later in the accounts and Regions that this patch policy configuration applies to. » https://docs.aws.amazon.com/systems-manager/latest/userguide/quick-setup-patch-manager.html
- **À contrôler aussi** (nouveau compte + couvert) : faq/organizations/objects/Backup policy ; faq/audit/objects/Organization trail
- **Remarque** : Pages lues sans résultat : patch-manager-policies, quick-setup-patch-manager, systems-manager-quick-setup, quick-setup-config-types et deux billets du blog Cloud Operations.

## À vérifier (0)


## Remarques sur des textes validés (82)

- faq/analytique/objects/Flux Data Firehose : Kinesis Data Streams sait maintenant livrer lui-même dans S3 ou S3 Tables, sans Firehose et sans transformation (https://docs.aws.amazon.com/streams/latest/dev/data-delivery-s3.html). La fiche ne dit pas le contraire, mais l'indice d'examen « livrer dans S3 avec le moins d'effort » devient moins exclusif quand un flux Kinesis existe déjà.
- faq/analytique/objects/Glue crawler : « Gratuit » pour partition projection : aucune page trouvée ne le dit en toutes lettres. Les pages décrivent une propriété de table, calculée en mémoire par Athena, sans crawler à payer.
- faq/analytique/objects/Glue Data Catalog : « Un seul catalogue par compte et par Région » reprend https://docs.aws.amazon.com/glue/latest/dg/components-overview.html. Mais le Data Catalog peut maintenant contenir plusieurs catalogues (par défaut, gérés, fédérés) : https://docs.aws.amazon.com/help-panel/lake-formation/latest/console/catalog-details-info-hp.html.
- faq/analytique/objects/Glue job : AWS publie une page de migration des jobs Python shell vers des options « plus modernes » (https://docs.aws.amazon.com/glue/latest/dg/pyshell-migration.html), sans date de fin annoncée dans cette page.
- faq/analytique/objects/On-demand stream : Le mode On-demand existe en deux variantes, Standard et Advantage. À partir de 25 Mio/s sur le compte, la documentation conseille Advantage pour un débit régulier ; les exemples de prix laissent le provisionné moins cher à débit stable, donc la fiche reste juste.
- faq/analytique/objects/OpenSearch domain : « Ce n'est pas la source de vérité » est un conseil d'architecture : aucune page AWS trouvée ne le dit ainsi. L'écart de coût avec Athena se déduit des deux modes de facturation.
- faq/analytique/objects/OpenSearch Serverless collection : « Aurora pgvector coûte souvent moins » n'a pas de preuve directe ; pour S3 Vectors, la preuve existe.
- faq/analytique/objects/Redshift cluster : La fiche ne cite que RA3. Les nœuds RG, plus récents et conseillés par la page de prix, séparent aussi calcul et stockage et acceptent Multi-AZ.
- faq/audit/objects/Aggregator : « Hors organisation, chaque compte doit accepter » se déduit du passage 3, qui ne dispense d'accord que les comptes de l'organisation.
- faq/audit/objects/AWS Health event : L'arrêt puis démarrage ne vaut que pour une instance dont le volume racine est sur EBS.
- faq/audit/objects/Organization rule : L'échec faute d'enregistreur se déduit de deux pages : l'enregistrement doit être actif avant, et AWS ne réessaie que 7 heures pour un nouveau compte.
- faq/audit/objects/Règle AWS Config : « Des centaines » : aucune phrase d'AWS ne donne le total ; la page « List of AWS Config Managed Rules » contient plusieurs centaines de liens, comptés par script.
- faq/audit/objects/Trusted Advisor check : « Plus précis » est une comparaison déduite de deux pages. Pour EBS et Lambda, Trusted Advisor affiche les conseils de Compute Optimizer une fois celui-ci activé.
- faq/cloudformation/objects/CloudFormation Hook : Exception documentée : le hook n'est pas appelé quand une mise à jour de pile supprime une ressource retirée du modèle ou remplacée (phase UpdateCleanup).
- faq/cloudformation/objects/DeletionPolicy : La liste RDS, EBS, Redshift n'est pas complète : d'autres ressources acceptent Snapshot.
- faq/cloudformation/objects/Drift detection : La détection ne corrige rien, c'est juste ; la page des change sets propose maintenant des « drift-aware change sets », qui tiennent compte de la dérive.
- faq/cloudformation/objects/Module : La nouvelle version prise à la mise à jour est celle définie par défaut, sauf si la mise à jour réutilise le modèle précédent.
- faq/cloudformation/objects/Rollback trigger : « Il ne ramène pas les données modifiées » : aucune phrase officielle ne le dit mot pour mot ; la documentation ne parle que de l'annulation de l'opération de pile.
- faq/detection/objects/Security Hub CSPM : La corrélation des signaux du nouveau Security Hub fait partie de son plan payant Essentials, ce que la fiche ne précise pas.
- faq/detection/objects/Security standard : Le finding unique suppose l'option « consolidated control findings », activée d'office depuis le 23 février 2023.
- faq/dns/objects/Accelerator : Deux adresses en IPv4 ; un accélérateur dual-stack en a quatre. Elles restent fixes tant que l'accélérateur existe.
- faq/dns/objects/Calculated health check : Un health check calculé ne peut pas inclure un contrôle privé (health-checks-private-endpoints.html). L'inversion pour forcer une bascule se déduit de la définition : inverser un contrôle sain le rend mauvais.
- faq/dns/objects/Failover routing : Chaque enregistrement peut lui-même pointer vers un groupe de ressources. La réplication des données relève du bon sens : aucune citation ne la prouve ici.
- faq/dns/objects/Health check : Le contrôle privé est récent : un billet AWS signale son lancement fin 2026, l'examen peut encore attendre l'alarme CloudWatch.
- faq/dns/objects/Private hosted zone : L'autorisation entre comptes passe aussi par le SDK ou l'API, pas seulement la CLI ; seule la console est exclue.
- faq/dns/objects/Resolver outbound endpoint : Un seul endpoint suffit pour les VPC d'une même Région, pas pour plusieurs Régions.
- faq/dns/objects/Route 53 Profile : Le partage par RAM vaut pour des comptes dans la même Région : la fiche ne le dit pas.
- faq/dynamodb/items/ElastiCache ou MemoryDB ? : La page https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/related-services-choose-between-memorydb-and-redis.html garde un cas pour MemoryDB : la réplication active-active entre plusieurs Régions.
- faq/dynamodb/objects/Encryption at rest : La fiche ne cite les frais KMS que pour la customer managed key ; la clé gérée par AWS en entraîne aussi (passage 1). Omission, pas contradiction.
- faq/dynamodb/objects/On-demand backup : C'est la copie de la sauvegarde qui demande AWS Backup. Une sauvegarde DynamoDB simple peut quand même être restaurée vers une autre Région : https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Restore.Tutorial.html
- faq/dynamodb/objects/Point-in-time recovery : « Il ne l'est pas toujours » est vrai mais flou : la page PointInTimeRecovery_Howitworks dit que la fonction est désactivée par défaut.
- faq/elb/architectures/API sans serveur : Vrai avec DynamoDB à la demande, le mode par défaut. En capacité provisionnée, ou avec le cache d'API Gateway, on paie aussi au repos.
- faq/elb/objects/API key : « n'expire pas » : aucune phrase d'AWS ne le dit. Cela se déduit de l'objet ApiKey de l'API, qui a un champ enabled mais aucune date d'expiration.
- faq/elb/objects/Lambda authorizer : Les 5 minutes par défaut sont documentées pour les REST API. Pour une HTTP API, AWS demande d'activer le cache en fixant une durée.
- faq/elb/objects/Network Load Balancer (NLB) : La page WAF des ressources protégées (how-aws-waf-works-resources) ne cite pas le NLB : l'exclusion se déduit d'une liste, AWS ne l'écrit pas en toutes lettres.
- faq/elb/objects/Usage plan : Le quota peut aussi être par semaine : la fiche ne le dit pas, sans dire le contraire.
- faq/hybride/objects/Client VPN endpoint : Un endpoint peut désormais s'attacher directement à un Transit Gateway, sans sous-réseau associé.
- faq/hybride/objects/Customer gateway : Pour un Private IP VPN, l'adresse de la customer gateway est privée, pas publique.
- faq/hybride/objects/Customer gateway device : Le tableau de cette page nomme le protocole « IP 50 (ESP) » pour ces règles.
- faq/hybride/objects/Dedicated connection : MACsec demande un port de 10, 100 ou 400 Gbit/s : un port dédié de 1 Gbit/s ne le propose pas.
- faq/hybride/objects/Direct Connect gateway : Exception documentée depuis novembre 2021 : si une plage plus large (supernet) est annoncée vers des VPC reliés à la même Direct Connect gateway et à la même VIF, ils peuvent se joindre. La fiche donne la règle générale d'AWS.
- faq/hybride/objects/Outposts server : L'absence de S3 et de RDS se déduit de la liste des services et du tableau du guide, sans phrase qui l'exclue.
- faq/hybride/objects/Private VIF : Exception documentée depuis novembre 2021 : si une plage plus large (supernet) est annoncée vers des VPC reliés à la même Direct Connect gateway et à la même VIF, ils peuvent se joindre. La fiche donne la règle générale d'AWS.
- faq/hybride/objects/Site-to-Site VPN : Cas particulier : un Site-to-Site VPN peut aussi passer par Direct Connect (public VIF ou Private IP VPN). La fiche décrit le cas courant.
- faq/hybride/objects/Virtual private gateway : La FAQ donne une limite commune de débit, sans écrire « pas d'ECMP » : preuve indirecte.
- faq/kms/objects/Certificate revocation list (CRL) : OCSP est plus rapide en général grâce à l'absence de cache, mais sa réponse peut mettre jusqu'à 60 minutes à changer, contre environ 30 minutes pour la mise à jour de la CRL.
- faq/kms/objects/Key policy : Le grant n'expire pas de lui-même : il dure jusqu'à son retrait. AWS dit « often used for temporary permissions ».
- faq/kms/objects/Secret : La fenêtre de 7 à 30 jours est la règle normale (30 par défaut) ; l'API permet aussi une suppression immédiate avec ForceDeleteWithoutRecovery.
- faq/messagerie/objects/Amazon SES : La sandbox permet aussi d'écrire au simulateur de boîte aux lettres.
- faq/messagerie/objects/Archive EventBridge : L'archive concerne le bus par défaut et les bus Classic ; le nouveau Custom Event Bus garde lui-même ses événements. Preuve indirecte pour « ne contient pas les événements passés avant elle ».
- faq/messagerie/objects/Broker Amazon MQ : « Vit dans ton VPC » est un raccourci : pour RabbitMQ, le broker tourne dans le compte du service et ton VPC contient ses points d'accès (billet AWS Compute). Il n'entraîne pas de mauvais choix, et la documentation parle elle-même du VPC du broker.
- faq/messagerie/objects/Dead-letter queue : Garder les messages plus longtemps que la source est une bonne pratique, pas une contrainte technique ; pour une file FIFO, l'horodatage repart à zéro dans la dead-letter queue.
- faq/messagerie/objects/Deduplication ID : Le conseil de garder un contrôle dans la base est un conseil d'architecture, sans citation directe.
- faq/messagerie/objects/Event bus : Le nouveau Custom Event Bus route avec des subscribers, pas des règles, et se partage entre comptes par AWS RAM.
- faq/messagerie/objects/Input transformer : Lambda ou Step Functions pour un vrai calcul : conseil d'architecture, sans citation directe.
- faq/messagerie/objects/Redrive policy : AWS conseille « au moins 5 » avec Lambda.
- faq/organizations/objects/Resource control policy (RCP) : La liste des services couverts par les RCP est maintenant longue (plusieurs dizaines) : la fiche reste juste, les cinq services cités y figurent.
- faq/organizations/objects/Service control policy (SCP) : « Il faut donc toujours une politique IAM » suit la page SCP (https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html), mais la page RCP (https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_rcps.html) admet aussi une politique de ressource pour accorder un droit, comme la FAQ « Une SCP donne-t-elle des droits ? ».
- faq/sagemaker/objects/Asynchronous endpoint : L'avis SNS est facultatif : il faut le configurer.
- faq/sagemaker/objects/AWS Trainium et Inferentia : AWS présente aussi les Trainium récents pour l'inférence : « surtout » reste juste.
- faq/sagemaker/objects/HyperPod cluster : La reprise suppose que l'entraînement écrive des checkpoints et que la fonction auto-resume soit utilisée (avec Slurm, l'option --auto-resume=1).
- faq/sagemaker/objects/Model Registry : L'approbation ne déploie que si une chaîne CI/CD a été branchée sur l'événement.
- faq/sagemaker/objects/Notebook instance : La comparaison chiffrée de vitesse d'AWS porte sur Studio Classic, qu'on ne peut plus créer ; la FAQ d'AWS confirme le lancement rapide pour Studio.
- faq/sagemaker/objects/SageMaker Clarify : Fairlearn n'est pas cité par AWS, qui propose SHAP, pandas et scikit-learn ; un conteneur personnel de processing job accepte toute bibliothèque Python.
- faq/sagemaker/objects/Serverless endpoint : « pas d'appel, pas de facture » vaut sans provisioned concurrency : la capacité provisionnée se paie même au repos. La fiche « Peut-on descendre à zéro instance ? » le précise.
- faq/step-functions/objects/Activity : « Plus récent et souvent plus simple » : l'historique du guide date le task token de 2019 (https://docs.aws.amazon.com/step-functions/latest/dg/document-history.html), mais aucune phrase d'AWS ne compare les deux ; c'est un avis.
- faq/step-functions/objects/Parallel state : L'ordre des branches n'est prouvé que par l'exemple Add / Subtract, qui donne [5, 1].
- faq/step-functions/objects/Retry et Catch : « Une erreur de données n'a pas à être réessayée » est un conseil de bon sens ; AWS ne le dit que pour States.Runtime, qui n'est pas réessayable.
- faq/step-functions/objects/Run a job (.sync) : « Il échoue si le job échoue » : preuve indirecte, par l'exemple AWS Batch qui réagit à l'échec du job.
- faq/step-functions/objects/Standard Workflow : « Exécutée une seule fois » vaut hors Retry : AWS précise « unless you have specified Retry behavior ».
- faq/step-functions/objects/Task state : La page produit https://aws.amazon.com/step-functions/features/ parle encore de 220 services ; le guide https://docs.aws.amazon.com/step-functions/latest/dg/integrate-services.html dit plus de 400 et l'emporte.
- faq/stockage/objects/Agent DataSync : Pour plusieurs agents, AWS conseille surtout des tâches en parallèle, un agent par tâche ; plusieurs agents sur un même emplacement « peuvent » accélérer le transfert (quatre au plus par mode).
- faq/stockage/objects/EFS throughput mode : Deux pages officielles divergent sur le mode par défaut : https://docs.aws.amazon.com/efs/latest/ug/performance.html dit Elastic, https://docs.aws.amazon.com/efs/latest/ug/API_CreateFileSystem.html dit Bursting si l'API est appelée sans ThroughputMode. La fiche suit la première, qui est aussi le choix recommandé.
- faq/systems-manager/items/Comment fonctionne Patch Manager ? : Juste, mais AWS recommande aujourd'hui les patch policies, qui n'utilisent pas les patch groups (patch-manager-policies.html).
- faq/systems-manager/objects/Change Calendar : « Il ne bloque pas par lui-même quelqu'un dans la console » se déduit de la page, qui ne cite que les outils Systems Manager associés au calendrier ; aucune phrase ne le dit mot pour mot.
- faq/systems-manager/objects/Explorer : La date du 31 décembre 2026 est atteinte : le texte sera à mettre au passé. « Instances par type » : la page cite le nombre d'instances et les instances par AMI. AWS annonce aussi que Resource Data Sync passe dans OpsCenter.
- faq/systems-manager/objects/Managed node : La page Default Host Management Configuration dit « all instances », mais exige aussi IMDSv2 : une instance en IMDSv1 n'est pas couverte.
- faq/systems-manager/objects/OpsCenter OpsItem : La page Explorer est retirée le 31 décembre 2026 (Explorer.html) : le renvoi « Explorer en montre la vue d'ensemble » sera à revoir. La création par une alarme ou EventBridge demande d'abord une configuration.
- faq/systems-manager/objects/Parameter Store parameter : Le niveau Standard est gratuit au débit normal ; l'option de débit plus élevé est payante (passage 12).
- faq/systems-manager/objects/Resource data sync : « créée dans chaque compte et chaque Région » : preuve indirecte, la page parle de synchronisations créées depuis d'autres comptes et Régions.
- faq/systems-manager/objects/Run Command : La coupure de la sortie est prouvée pour l'API GetCommandInvocation, pas pour la console elle-même.
- faq/systems-manager/objects/Session Manager : Le journal des commandes n'existe pas pour les sessions en redirection de port ou SSH (passage 9). « C'est presque toujours la bonne réponse à l'examen » est un avis de l'auteur, sans preuve possible.

## Relecture des 40 corrections

### Relecture du 2026-12-31

40 textes relus, 1 lots sur 1.

## Problèmes avec preuve retrouvée (4)

### faq/audit/objects/Management event

- **Constat** (misleading) : Phrase ambiguë, relevée en seconde relecture.
- **Correction proposée** : more | Ils ne disent pas qui a lu un fichier : | Les management events ne disent pas qui a lu un fichier : | They do not say who read a file: | Management events do not say who read a file:
- **Preuve** : « Read-only events include API operations that read your resources, but don't make changes. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-management-events-with-cloudtrail.html
- **Preuve** : « Write events add, change, or delete resources, attributes, or artifacts, such as Put*, Delete*, or Write* events. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-management-events-with-cloudtrail.html
- **Preuve** : « The first copy of management events within each region is delivered free of charge. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-trail-manage-costs.html
- **Preuve** : « The account is charged for the second copy. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-trail-manage-costs.html
- **Preuve** : « You can also choose to exclude AWS KMS and Amazon RDS management events. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-management-events-with-cloudtrail.html
- **Preuve** : « By default, trails and event data stores are configured to log management events. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-management-events-with-cloudtrail.html
- **Preuve** : « when a user logs in to your account, CloudTrail logs the ConsoleLogin event » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-management-events-with-cloudtrail.html
- **Preuve** : « Because AWS KMS events are treated as management events, and there can be a high volume of them, they can have a substantial impact on your CloudTrail bill if you have more than one trail that captures management events. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-management-events-with-cloudtrail.html
- **Preuve** : « By default, trails and event data stores log management events and don't include data or Insights events. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-management-events-with-cloudtrail.html
- **Preuve** : « For example, the Amazon EC2 RunInstances and TerminateInstances API operations modify your instances. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-management-events-with-cloudtrail.html
- **Preuve** : « The DescribeInstances API operation is a read-only event and it matches the settings for the first trail. » https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-management-events-with-cloudtrail.html
- **À contrôler aussi** (Management event) : d2-30 ; d5-22 ; e2-11 ; faq/audit/items/Événements de gestion ou de données ? ; faq/audit/items/Trail ou historique d'événements ? ; faq/audit/objects/Trail ; faq/audit/objects/Event history ; faq/audit/objects/Data event
- **Remarque** : Lecture : dans « On peut écarter les appels KMS, très nombreux. Ils ne disent pas qui a lu un fichier », « Ils » semble renvoyer aux appels KMS (même souci avec « They » en anglais). « Ces événements ne disent pas » / « Management events do not say » serait plus clair.

### faq/detection/objects/Règle EventBridge

- **Constat** (misleading) : Champ more : « 7 ou plus » n'est vrai que pour l'échelle de GuardDuty (élevé de 7.0 à 8.9), que la fiche ne nomme nulle part. Le champ what ne nomme que Security Hub CSPM, où l'échelle va de 0 à 100 : 7 y est faible, et élevé commence à 70.
- **Correction proposée** : more | par exemple 7 ou plus. | par exemple 7 ou plus dans GuardDuty. | for example 7 or more. | for example 7 or more in GuardDuty.
- **Preuve** : « Value range: 7.0 - 8.9 » https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_findings-severity.html
- **Preuve** : « The value of Normalized can be an integer between 0 and 100. » https://docs.aws.amazon.com/securityhub/1.0/APIReference/API_Severity.html
- **Preuve** : « If you set up finding notifications through EventBridge in your administrator account, you will receive notifications of findings from both your account and member accounts. » https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_findings_eventbridge.html
- **Preuve** : « As it ingests findings, Security Hub CSPM can apply a variety of rule actions, such as suppressing findings, changing their severity, and adding notes. » https://docs.aws.amazon.com/securityhub/latest/userguide/automation-rules.html
- **À contrôler aussi** (gravité + 7 ou plus) : rien

### faq/dns/objects/Multivalue answer routing

- **Constat** (misleading) : Phrase ambiguë, relevée en seconde relecture.
- **Correction proposée** : what | Simple routing, lui, ne vérifie pas leur santé. Ce n'est pas un load balancer. | Il ne remplace pas un load balancer. Simple routing, lui, ne vérifie pas la santé des adresses. | Simple routing does not check their health. It is not a load balancer. | It does not replace a load balancer. Simple routing does not check the health of addresses.
- **Preuve** : « If you don't associate a health check with a multivalue answer record, Route 53 always considers the record to be healthy. » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-multivalue.html
- **Preuve** : « Route 53 responds to DNS queries with up to eight healthy records » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-multivalue.html
- **Preuve** : « you create one multivalue answer record for each resource and, optionally, link a Route 53 health check with each record » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-multivalue.html
- **Preuve** : « client software can try another IP address in the response » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-multivalue.html
- **Preuve** : « This isn't a substitute for a load balancer » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-multivalue.html
- **Preuve** : « Multivalue answer routing policy – Use when you want Route 53 to respond to DNS queries with up to eight healthy records selected at random. » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy.html
- **Preuve** : « You can specify multiple values for almost any record, but with multivalue answer routing, you can also check the health of each resource. » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-multivalue.html
- **Preuve** : « If you associate a health check with a multivalue answer record, Route 53 responds to DNS queries with the corresponding IP address only when the health check is healthy. » https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-multivalue.html
- **À contrôler aussi** (Multivalue answer routing) : rien
- **Remarque** : Lecture : dans le champ what, « Ce n'est pas un load balancer » suit la phrase sur simple routing et semble parler de lui (même souci avec « It » en anglais). Déplacer la phrase sur simple routing à la fin réglerait le problème.

### faq/dynamodb/objects/Shard ElastiCache

- **Constat** (misleading) : Phrase ambiguë, relevée en seconde relecture.
- **Correction proposée** : more | Un cluster en mode activé répartit | Avec le mode cluster activé, un cluster répartit | A cluster with cluster mode enabled spreads | With cluster mode enabled, a cluster spreads
- **Preuve** : « Read replicas improve read throughput and guard against data loss in cases of a node failure. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Replication.Redis.Groups.html
- **Preuve** : « Applications can write only to the primary node. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Replication.Redis.Groups.html
- **Preuve** : « Valkey or Redis OSS (cluster mode disabled) clusters never have more than one shard » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/CacheNodes.NodeGroups.html
- **Preuve** : « you can scale your Valkey or Redis OSS (cluster mode enabled) cluster dynamically with no downtime. » https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/scaling-redis-cluster-mode-enabled.html
- **Preuve** : « Adding shards doesn’t help when traffic concentrates on a few hot keys. » https://aws.amazon.com/blogs/database/auto-scale-amazon-elasticache-for-valkey-and-redis-oss-on-custom-metrics/
- **À contrôler aussi** (Shard ElastiCache) : rien
- **Remarque** : Lecture : « un cluster en mode activé » est peu clair en français ; l'anglais dit bien « with cluster mode enabled ». « Un cluster en mode cluster activé » serait plus juste.

## À vérifier (0)


## Remarques sur des textes validés (4)

- faq/analytique/objects/Redshift Spectrum : Simplification acceptable : les tables externes peuvent aussi venir d'un metastore Hive, pas seulement du catalogue Glue.
- faq/cloudformation/objects/Construct CDK : La méthode grantRead est connue, mais aucun passage joint ne la cite.
- faq/dns/objects/Weighted routing : L'effet du cache DNS sur la répartition est admis, mais aucun passage joint ne le prouve.
- faq/hybride/objects/Outposts rack : Réserve : S3 on Outposts existe sur les racks de première génération et sur les racks de deuxième génération à plusieurs baies, mais pas sur la configuration à une seule baie (single-rack).

## Relecture des 4 dernières retouches

### Relecture du 2026-12-31

4 textes relus, 1 lots sur 1.

## Problèmes avec preuve retrouvée (0)


## À vérifier (0)


## Remarques sur des textes validés (2)

- faq/detection/objects/Règle EventBridge : GuardDuty est régional : la règle du compte administrateur couvre les comptes membres, mais dans sa Région seulement. Précision utile, le texte n'est pas faux.
- faq/dns/objects/Multivalue answer routing : « Simple routing ne vérifie pas la santé » n'est prouvé qu'indirectement, par le passage 7. Cas limite non dit : si toutes les adresses sont en panne, Route 53 en renvoie quand même jusqu'à huit.
