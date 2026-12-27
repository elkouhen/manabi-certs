# Relecture du 2026-12-27

75 textes relus, 2 lots sur 2.

## Problèmes avec preuve retrouvée (4)

### faq/lambda/items/SnapStart ou provisioned concurrency ?

- **Constat** (misleading) : a : « démarrage souvent sous la seconde » dépasse la documentation, qui parle de moins d'une seconde au mieux, « in optimal scenarios », avec un gain moindre pour les fonctions rarement appelées. « SnapStart d'abord » tait aussi que Node.js, Ruby et les runtimes OS-only sont exclus.
- **Correction proposée** : Écrire : « SnapStart d'abord, si le runtime le permet (Java, Python, .NET) : démarrage sous la seconde dans les meilleurs cas, sans environnement gardé prêt. » Aligner l'anglais : « under a second at best ».
- **Preuve** : « Use SnapStart to reduce this latency from several seconds to as low as sub-second, in optimal scenarios. » https://docs.aws.amazon.com/lambda/latest/dg/snapstart.html
- **Preuve** : « Functions that are invoked infrequently might not experience the same performance improvements. » https://docs.aws.amazon.com/lambda/latest/dg/snapstart.html
- **Preuve** : « Other managed runtimes (such as nodejs24.x and ruby4.0) and OS-only runtimes are not supported. » https://docs.aws.amazon.com/lambda/latest/dg/snapstart.html
- **À contrôler aussi** (SnapStart + seconde) : faq/lambda/objects/Provisioned concurrency

### faq/lambda/objects/Container image

- **Constat** (misleading) : Champ « what » : « Une layer, elle, n'ajoute que des dépendances » est trop fort. AWS dit qu'une layer peut aussi apporter un runtime ou des fichiers de configuration, et la fiche Extension dit elle-même qu'une extension s'ajoute par une layer.
- **Correction proposée** : Remplacer par « Une layer, elle, ne fait que compléter une fonction .zip. » et, en anglais, « A layer only complements a .zip function. »
- **Preuve** : « Layers usually contain library dependencies, a runtime for bring your own language (BYOL), or configuration files. » https://docs.aws.amazon.com/lambda/latest/dg/chapter-layers.html
- **À contrôler aussi** (layer + dépendances) : faq/lambda/items/Fichier zip ou image de conteneur ? ; faq/lambda/objects/Layer ; faq/cicd/objects/Build cache

### faq/lambda/objects/Destination

- **Constat** (misleading) : Champ « more » : « Pour Kinesis, DynamoDB et Kafka, elle garde aussi les lots en échec » est faux avec SQS ou SNS. Ces cibles ne reçoivent que des métadonnées : il faut relire les messages dans le flux avant leur expiration. Seul S3 reçoit aussi le contenu du lot.
- **Correction proposée** : Remplacer par « Pour Kinesis, DynamoDB et Kafka, elle signale aussi les lots en échec : S3 reçoit le lot entier, SQS et SNS seulement ses références. » et corriger l'anglais de même.
- **Preuve** : « The actual records aren't included, so you must process this record and retrieve them from the stream before they expire and are lost. » https://docs.aws.amazon.com/lambda/latest/dg/kinesis-on-failure-destination.html
- **Preuve** : « For Amazon S3 destinations, Lambda also sends the entire invocation record along with the metadata. » https://docs.aws.amazon.com/lambda/latest/dg/kinesis-on-failure-destination.html
- **À contrôler aussi** (destination + lots en échec) : rien

### faq/lambda/objects/Version et alias

- **Constat** (misleading) : more : « À la publication de la nouvelle version, l'alias lui envoie une petite part du trafic, puis tout » laisse croire que publier suffit. Publier ne change pas l'alias : il faut le mettre à jour et régler les poids, ou confier cette étape à CodeDeploy et SAM. L'anglais a le même défaut.
- **Correction proposée** : Écrire : « Après la publication de la nouvelle version, règle l'alias pour lui envoyer une petite part du trafic, puis tout » (« After you publish the new version, set the alias to send it a small share of the traffic, then all of it »).
- **Preuve** : « When you create or update the alias, you specify the traffic weight in the routing-config parameter. » https://docs.aws.amazon.com/lambda/latest/dg/configuring-alias-routing.html
- **Preuve** : « To change an alias to point a new version of the function, use the update-alias command. » https://docs.aws.amazon.com/lambda/latest/dg/configuration-aliases.html
- **À contrôler aussi** (alias + publication + trafic) : rien

## À vérifier (0)


## Remarques sur des textes validés (9)

- faq/lambda/items/Comment partager un gros fichier entre appels ? : Le passage 4 est hors sujet. La lecture depuis S3 n'a pas de passage propre.
- faq/lambda/items/Comment réduire le cold start ? : SnapStart n'existe que pour Java, Python et .NET : pour Node.js, il faut passer à la provisioned concurrency. À préciser si la fiche est retouchée.
- faq/lambda/items/Où garder un état entre deux appels ? : Le passage 3 ne prouvait pas S3 : remplacé.
- faq/lambda/items/Quelle est la durée maximale d'une fonction ? : Deux pages officielles se contredisent : 30 minutes sur https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html, 15 minutes sur https://docs.aws.amazon.com/decision-guides/latest/fargate-or-lambda/fargate-or-lambda.html. La page des quotas l'emporte. L'année des durable functions couvre l'exécution entière, pas un appel.
- faq/lambda/numbers/La durée maximale d'un appel, pour une fonction classique. L'ancienne limite de 15 minutes circule encore. : Lambda Managed Instances : jusqu'à 90 minutes en asynchrone et par la plupart des event source mappings.
- faq/lambda/numbers/Les exécutions simultanées par défaut, par compte et par Région. : La page des quotas précise que les nouveaux comptes AWS commencent avec un quota réduit, relevé automatiquement selon l'usage.
- faq/lambda/objects/Event source mapping : Le facteur 6 du visibility timeout est une recommandation d'AWS, comme le dit la question e1-06 : « doit » est un peu fort.
- faq/lambda/objects/Function : Le passage 4 est tronqué et parle de sécurité : remplacé. Avec Lambda Managed Instances, un appel asynchrone peut durer 90 minutes ; la fiche vise la fonction à la demande.
- faq/lambda/objects/Function URL : L'origin access control exige le réglage AWS_IAM sur la function URL. La fiche ne le dit pas. WAF est aussi possible avec CloudFront devant, pas seulement avec API Gateway.

# Seconde passe : les 9 textes corrigés

9 textes relus, 1 lots sur 1.

## Problèmes avec preuve retrouvée (2)

### faq/lambda/items/Rôle d'exécution ou politique de ressource ?

- **Constat** (misleading) : Champ a : « Dans le même compte, une politique IAM suffit » n'est vrai que pour un utilisateur ou un rôle. Un service comme S3 ou SNS, même dans le même compte, a besoin de la politique de ressource de la fonction.
- **Correction proposée** : Remplacer la dernière phrase par « Pour un utilisateur ou un rôle du même compte, une politique IAM suffit. » et, en anglais, « For a user or role in the same account, an IAM policy is enough. »
- **Preuve** : « To invoke your function, Amazon S3 needs permission from the function's resource-based policy. » https://docs.aws.amazon.com/lambda/latest/dg/with-s3.html
- **Preuve** : « When you use an AWS service to invoke your function, you grant permission in a statement on a resource-based policy. » https://docs.aws.amazon.com/lambda/latest/dg/permissions-function-services.html
- **À contrôler aussi** (même compte + politique IAM suffit) : rien

### faq/lambda/objects/Event source mapping

- **Constat** (misleading) : Champ more : pour débloquer un shard Kinesis, la fiche conseille la division du lot et une destination d'échec, sans limiter les tentatives. Avec les réglages par défaut, le message en erreur bloque encore le shard jusqu'à son expiration ; AWS demande de limiter les tentatives et l'âge des messages.
- **Correction proposée** : Écrire « limite les tentatives et l'âge des messages, active la division du lot et ajoute une destination d'échec » et, en anglais, « limit the retries and the record age, turn on batch splitting and add a failure destination ».
- **Preuve** : « To avoid this, configure your function's event source mapping with a reasonable number of retries and a maximum record age that fits your use case. » https://docs.aws.amazon.com/lambda/latest/dg/kinesis-on-failure-destination.html
- **Preuve** : « Splitting batches doesn't consume the retry quota. » https://docs.aws.amazon.com/lambda/latest/dg/kinesis-on-failure-destination.html
- **À contrôler aussi** (Kinesis + shard + division du lot) : faq/lambda/architectures/Traiter un flux dans l'ordre

## À vérifier (0)


## Remarques sur des textes validés (2)

- faq/lambda/objects/Destination : « Seul S3 reçoit leur contenu » : la page Kinesis (https://docs.aws.amazon.com/lambda/latest/dg/kinesis-on-failure-destination.html) cite aussi Kafka comme destination, mais la réserve ensuite aux sources Kafka. La page https://docs.aws.amazon.com/lambda/latest/dg/kafka-on-failure-destination.html dit qu'une destination Kafka reçoit le contenu des messages.
- faq/lambda/objects/Function URL : Avec NONE, la politique de ressource de la fonction doit aussi accorder l'accès public ; la console et SAM l'ajoutent, pas la CLI ni CloudFormation.
