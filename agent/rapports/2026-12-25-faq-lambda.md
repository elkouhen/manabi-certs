# Relecture du 2026-12-25

61 textes relus, 3 lots sur 3.

## Problèmes avec preuve retrouvée (5)

### faq/lambda/items/Une fonction dans un VPC a-t-elle accès à internet ?

- **Constat** (misleading) : a : « Il lui faut une NAT gateway pour internet » n'est vrai qu'en IPv4. En IPv6, AWS fait passer la sortie par une egress-only internet gateway, sans NAT gateway.
- **Correction proposée** : Écrire « une NAT gateway pour internet en IPv4 (egress-only internet gateway en IPv6) », en français et en anglais.
- **Preuve** : « If your subnet has an IPv6 CIDR block, the route table must also route internet-bound IPv6 traffic (::/0) to an egress-only internet gateway » https://docs.aws.amazon.com/lambda/latest/dg/configuration-vpc-internet.html
- **Preuve** : « When you attach your function to a VPC, it can only access resources available within that VPC. » https://docs.aws.amazon.com/lambda/latest/dg/configuration-vpc.html
- **Preuve** : « You can privately access the AWS services that integrate with AWS PrivateLink using VPC endpoints. » https://docs.aws.amazon.com/vpc/latest/privatelink/privatelink-access-aws-services.html
- **À contrôler aussi** (Lambda + VPC + NAT gateway) : d1-54 ; d2-51

### faq/lambda/numbers/La durée maximale d'un appel. L'ancienne limite de 15 minutes circule encore.

- **Constat** (misleading) : value et what : 30 minutes est présenté comme la durée maximale de tout appel. Sur Lambda Managed Instances, AWS autorise 90 minutes pour les appels asynchrones et la plupart des event source mappings.
- **Correction proposée** : Écrire « La durée maximale d'un appel, pour une fonction classique. », en français et en anglais.
- **Preuve** : « up to 90 minutes for Lambda Managed Instances functions invoked asynchronously or through any event source mapping except Amazon MQ and Amazon DocumentDB » https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html
- **Preuve** : « doubling the 15-minute limit for synchronous, asynchronous, and event source mapping (ESM) invocations » https://aws.amazon.com/about-aws/whats-new/2026/11/aws-lambda-30-minute-ondemand-event-functions/
- **À contrôler aussi** (Lambda + 30 minutes) : d1-03 ; d1-39 ; d2-36 ; d3-37 ; e5-04 ; e5-24

### faq/lambda/objects/Event filter

- **Constat** (misleading) : Champ « more » : « un message écarté ne coûte rien » est trop absolu. Le filtre évite le coût de l'appel Lambda, mais la lecture et la suppression du message dans SQS restent des requêtes facturées.
- **Correction proposée** : Écrire : « donc un message écarté ne coûte aucun appel Lambda ». En anglais : « so a discarded message costs no Lambda invocation ».
- **Preuve** : « Every Amazon SQS action counts as a request. » https://aws.amazon.com/sqs/pricing/
- **Preuve** : « For Amazon SQS, if a message doesn't satisfy your filter criteria, Lambda automatically removes the message from the queue. » https://docs.aws.amazon.com/lambda/latest/dg/invocation-eventfiltering.html
- **Preuve** : « The Lambda service filters the messages that it receives from the source before batching and sending them as the payload for the function invocation. » https://aws.amazon.com/blogs/compute/filtering-event-sources-for-aws-lambda-functions/
- **À contrôler aussi** (message écarté + ne coûte rien) : rien

### faq/lambda/objects/Function URL

- **Constat** (misleading) : Champ « more » : « ni clé d'API, ni quota, ni WAF : place CloudFront devant, avec OAC, pour les ajouter ». CloudFront apporte WAF (et sa limitation de débit), mais ni clés d'API ni quotas par client : ce sont les usage plans d'API Gateway.
- **Correction proposée** : Écrire : « Elle n'a ni clé d'API, ni quota par client : pour cela, prends API Gateway. Pour ajouter WAF, place CloudFront devant, avec OAC. » Même correction en anglais.
- **Preuve** : « You can configure usage plans and API keys to allow customers to access selected APIs, and begin throttling requests to those APIs based on defined limits and quotas. » https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-api-usage-plans.html
- **Preuve** : « API Gateway includes numerous additional features such as API versioning, stage management, API keys for usage plans » https://docs.aws.amazon.com/lambda/latest/dg/furls-http-invoke-decision.html
- **Preuve** : « You can use AWS WAF to protect your CloudFront distributions and origin servers. » https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/distribution-web-awswaf.html
- **À contrôler aussi** (CloudFront + clé d'API + quota) : rien

### faq/lambda/objects/Resource-based policy

- **Constat** (outdated) : more : EventBridge et API Gateway n'ont pas toujours besoin de cette autorisation. Ils peuvent aussi appeler la fonction avec un rôle IAM qui porte lambda:InvokeFunction.
- **Correction proposée** : Écrire « S3 et SNS ont besoin de cette autorisation pour appeler la fonction. EventBridge et API Gateway aussi, sauf si tu leur donnes un rôle IAM. », et de même en anglais.
- **Preuve** : « Resource-based policies are required only when no execution role is configured on the target. » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-use-resource-based.html
- **Preuve** : « For Lambda, Amazon SNS, and Amazon SQS resources, EventBridge can use either an IAM execution role or a resource-based policy. » https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-use-resource-based.html
- **Preuve** : « In order for your API to invoke your Calc Lambda function, you'll need to have an API Gateway assumable IAM role » https://docs.aws.amazon.com/apigateway/latest/developerguide/integrating-api-with-aws-services-lambda.html
- **Preuve** : « you can grant other AWS accounts, users, organizations, and AWS services access to your Lambda Event Functions » https://docs.aws.amazon.com/lambda/latest/dg/access-control-resource-based.html
- **Preuve** : « When you create a trigger using the console, Lambda automatically adds the required permissions to the Event Function's resource-based policy. » https://docs.aws.amazon.com/lambda/latest/dg/lambda-services.html
- **À contrôler aussi** (EventBridge + politique de ressource) : rien
- **Remarque** : Le reste de la fiche tient : ajout par la console, aws:SourceArn, lecture de SQS et Kinesis par le rôle d'exécution.

## À vérifier (1)

### faq/lambda/objects/Version et alias

- **Constat** (sans preuve) : more : le retour à la version 7 « en une seconde » n'a pas de preuve. AWS dit seulement qu'on peut revenir en arrière rapidement (« quickly roll back »).
- **Correction proposée** : Écrire « l'alias revient vite à la version 7 », en français et en anglais (« quickly »).
- **Preuve** : « When you publish a version, Lambda creates an immutable snapshot of your function's code and configuration. » https://docs.aws.amazon.com/lambda/latest/dg/configuration-versions.html
- **Preuve** : « When you deploy a new version, you can update the alias to use the new version, or split traffic between two versions. » https://docs.aws.amazon.com/lambda/latest/dg/configuration-aliases.html
- **Preuve** : « For example, if you specify 10 percent to Additional version, the first version is assigned 90 percent automatically. » https://docs.aws.amazon.com/lambda/latest/dg/configuring-alias-routing.html
- **Preuve** : « Automatically rolls back the deployment if CloudWatch alarms are triggered. » https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/automating-updates-to-serverless-apps.html
- **Preuve** : « You cannot use provisioned concurrency with the $LATEST version of any Event Function. » https://docs.aws.amazon.com/lambda/latest/dg/provisioned-concurrency.html
- **Preuve** : « You can use SnapStart only on published function versions and aliases that point to versions. » https://docs.aws.amazon.com/lambda/latest/dg/snapstart.html
- **Remarque** : Tout le reste de la fiche est prouvé. Les versions 7 et 8 sont des exemples.

## Remarques sur des textes validés (23)

- faq/lambda/architectures/Absorber un pic : La réponse immédiate d'API Gateway via SQS découle du schéma ; aucune citation AWS n'a été relevée pour ce point.
- faq/lambda/items/Comment donner plus de CPU ? : L'API CreateFunction accepte MemorySize jusqu'à 32768, sans préciser pour quel type de fonction ; la page des quotas garde 10 240 Mo.
- faq/lambda/items/Comment éviter de retraiter tout un lot SQS ? : La suppression des seuls messages réussis d'un lot partiel se déduit des citations ; aucune phrase ne le dit d'un bloc.
- faq/lambda/items/Comment partager un gros fichier entre appels ? : Amazon S3 Files se monte aussi comme système de fichiers dans Lambda (option plus récente).
- faq/lambda/items/Comment réduire le cold start ? : SnapStart et la concurrence provisionnée ne se cumulent pas sur une même version ; le « ou » de la fiche est juste. Initialiser hors du handler accélère surtout les appels suivants.
- faq/lambda/items/Fichier zip ou image de conteneur ? : Le choix « zip pour les cas simples, image pour de grosses dépendances » est un conseil déduit des tailles, sans citation directe.
- faq/lambda/items/Lambda ou Fargate ? : Le même guide donne 32 vCPU au plus pour Fargate contre 6 pour Lambda, dans un tableau.
- faq/lambda/items/Où garder un état entre deux appels ? : ElastiCache : la documentation montre l'accès depuis Lambda, mais je n'ai pas cité de phrase qui le recommande pour l'état.
- faq/lambda/items/Quelle est la durée maximale d'une fonction ? : La FAQ Lambda d'AWS cite encore 15 minutes ; la page des quotas et l'annonce de novembre 2026 donnent 30. Un an vaut pour l'exécution durable entière, pas pour un seul appel.
- faq/lambda/numbers/La charge utile maximale : appel synchrone, puis asynchrone. : Une réponse en streaming peut dépasser 6 Mo.
- faq/lambda/numbers/La mémoire maximale d'une fonction. : L'API CreateFunction accepte MemorySize jusqu'à 32768, sans préciser pour quel type de fonction ; la page des quotas garde 10 240 Mo.
- faq/lambda/numbers/Les exécutions simultanées par défaut, par compte et par Région. : Un compte récent peut démarrer avec un quota plus bas, relevé automatiquement selon l'usage.
- faq/lambda/objects/Code signing configuration : Warn est le réglage par défaut. Le choix Warn ou Enforce porte sur l'expiration, le profil et la révocation ; AWS ne cite pas l'intégrité dans cette liste.
- faq/lambda/objects/Container image : L'image de base AWS est un conseil : une autre image marche avec un runtime interface client. Lambda Web Functions lance désormais de vrais serveurs HTTP, mais en .zip.
- faq/lambda/objects/Destination : Pour les flux, la destination ne couvre que l'échec ; vers SQS et SNS, Lambda n'envoie que des métadonnées, pas l'événement.
- faq/lambda/objects/Execution environment : Vrai pour les fonctions classiques (Event Functions), le cas par défaut. Les Lambda Managed Instances et les Web Functions traitent plusieurs appels par environnement.
- faq/lambda/objects/Execution role : « Un rôle par fonction » est un conseil : AWS permet de partager un rôle entre fonctions.
- faq/lambda/objects/Function : 30 minutes est la limite standard du guide Lambda. Exception : 90 minutes en asynchrone sur Lambda Managed Instances. La FAQ AWS et le guide Fargate ou Lambda affichent encore 15 minutes.
- faq/lambda/objects/Handler : « Une seule fois » s'entend par environnement d'exécution, pas pour toute la fonction.
- faq/lambda/objects/Hyperplane ENI : « Quelques minutes » reste vague : AWS annonce jusqu'à 20 minutes. Au-delà de 65 000 connexions, Lambda ajoute des interfaces.
- faq/lambda/objects/Lambda@Edge function : La preuve du prix est un billet de lancement ; la page de tarifs n'a pas pu être lue.
- faq/lambda/objects/Layer : L'absence d'effet sur le cold start n'est prouvée que pour Go et Rust, où une layer peut même l'allonger.
- faq/lambda/objects/Provisioned concurrency : La gratuité de SnapStart n'est prouvée que pour Java ; « souvent moins cher » reste une appréciation pour Python et .NET.
