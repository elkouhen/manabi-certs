# Relecture du 2026-12-27

32 textes relus, 1 lots sur 1.

## Problèmes avec preuve retrouvée (9)

### faq/bedrock/objects/Batch inference

- **Constat** (misleading) : « Cette nuit » et « pas de délai garanti à la minute » laissent croire à un délai garanti à l'heure ou pour le lendemain. AWS ne garantit aucun délai, et un lot expire après 24 heures par défaut.
- **Correction proposée** : Remplacer « Idéal pour classer un million d'avis cette nuit. Il n'y a pas de réponse immédiate et pas de délai garanti à la minute. » par « Idéal pour classer un million d'avis sans urgence. La réponse n'est pas immédiate, et aucun délai n'est garanti : par défaut, un lot non terminé après 24 heures expire. » ; EN « Ideal to classify a million reviews tonight. There is no immediate answer and no guaranteed time to the minute. » par « Ideal to classify a million reviews with no urgency. The answer is not immediate, and no time is guaranteed: by default, a job not finished after 24 hours times out. »
- **Preuve** : « Although Amazon Bedrock strives to complete a typical job within 24 hours, this time frame is a best-effort estimate and not guaranteed. » https://aws.amazon.com/blogs/machine-learning/classify-call-center-conversations-with-amazon-bedrock-batch-inference/
- **Preuve** : « The default is 24 hours. Valid values are 24 to 168 hours. » https://docs.aws.amazon.com/bedrock/latest/userguide/batch-inference-create.html
- **À contrôler aussi** (batch + cette nuit) : rien
- **Remarque** : Toujours proposé. Limites utiles : minimum de 100 enregistrements par lot pour les modèles vérifiés, pas de modèle provisionné, pas d'appel d'outils avec le format Converse.

### faq/bedrock/objects/Bedrock API key

- **Constat** (misleading) : « Une clé pour appeler Bedrock » cache une exclusion : la clé ne marche pas avec les API d'Agents (dont l'interrogation des Knowledge Bases), de Data Automation, ni InvokeModelWithBidirectionalStream.
- **Correction proposée** : Remplacer « CloudTrail garde la trace des appels. » par « Une clé Bedrock ne marche ni avec les API d'Agents, qui servent aussi à interroger une Knowledge Base, ni avec celles de Data Automation. CloudTrail garde la trace des appels. » ; EN « CloudTrail keeps a record of the calls. » par « A Bedrock key works neither with the Agents APIs, which also serve to query a knowledge base, nor with those of Data Automation. CloudTrail keeps a record of the calls. »
- **Preuve** : « Amazon Bedrock API keys are limited to Amazon Bedrock and Amazon Bedrock Runtime actions. » https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys-use.html
- **Preuve** : « Agents for Amazon Bedrock or Agents for Amazon Bedrock Runtime API operations. » https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys-use.html
- **À contrôler aussi** (API key + Bedrock) : rien
- **Remarque** : La clé courte durée expire aussi avec la session, si celle-ci est plus courte que 12 heures.

### faq/bedrock/objects/Bedrock Gateway

- **Constat** (misleading) : La fiche cache que Bedrock Gateway est en préversion, sur demande d'accès, et que Converse et InvokeModel ne passent pas par elle. « Au-delà, l'appel est refusé » est trop strict : le coût est connu après l'appel, donc le budget peut être dépassé.
- **Correction proposée** : Remplacer « Au-delà, l'appel est refusé. » par « Une fois ce budget dépassé, les nouveaux appels sont refusés. » ; EN « Beyond that, the call is refused. » par « Once this budget is exceeded, new calls are refused. » Remplacer « Elle ne contrôle que les appels qui passent par son adresse : retire l'accès direct à Bedrock avec IAM. » par « Elle ne contrôle que les appels qui passent par son adresse : retire l'accès direct à Bedrock avec IAM. Bedrock Gateway est en préversion, sur demande d'accès, et ne prend pas en charge les API Converse et InvokeModel. » ; EN « It only controls the calls that go through its address: remove direct access to Bedrock with IAM. » par « It only controls the calls that go through its address: remove direct access to Bedrock with IAM. Bedrock Gateway is in preview, with access on request, and does not support the Converse and InvokeModel APIs. »
- **Preuve** : « Amazon Bedrock Gateway is in preview release and is subject to change. » https://docs.aws.amazon.com/bedrock/latest/userguide/gateway-spend.html
- **Preuve** : « Applications can send Anthropic Messages, OpenAI Responses, and OpenAI Chat Completions requests through a gateway. » https://docs.aws.amazon.com/bedrock/latest/userguide/gateway.html
- **Preuve** : « The final cost of a request is known only after it runs. » https://docs.aws.amazon.com/bedrock/latest/userguide/gateway-spend.html
- **À contrôler aussi** (Bedrock Gateway) : rien
- **Remarque** : Préversion : pas une réponse d'examen. Vers un fournisseur externe de secours, prompts et réponses quittent AWS. Les modèles Bedrock y sont servis uniquement par des inference profiles système.

### faq/bedrock/objects/Bedrock project

- **Constat** (wrong) : « Il marche avec tous les modèles » est faux : un projet refuse le Provisioned Throughput, les modèles personnalisés et les modèles importés. De plus, « logs séparés » est trompeur : chaque enregistrement porte l'ARN du projet. Le pronom « Il » de « Il appartient à une seule Région » renvoie au projet par défaut.
- **Correction proposée** : Remplacer « Il marche avec tous les modèles. » par « Un projet accepte les modèles de base et les inference profiles entre Régions, mais ni le Provisioned Throughput, ni les modèles personnalisés ou importés. » ; EN « It works with all models. » par « A project accepts foundation models and cross-Region inference profiles, but not Provisioned Throughput, nor custom or imported models. » Remplacer « Il appartient à une seule Région. » par « Un projet appartient à une seule Région. » ; EN « It belongs to a single Region. » par « A project belongs to a single Region. » Remplacer « accès IAM, coûts et logs séparés. » par « accès IAM et coûts séparés, logs marqués au nom du projet. » ; EN « separate IAM access, costs and logs. » par « separate IAM access and costs, logs marked with the project. »
- **Preuve** : « To use Provisioned Throughput or a custom or imported model, send the request without a project. » https://docs.aws.amazon.com/bedrock/latest/userguide/projects.html
- **Preuve** : « If you turn on model invocation logging, each log record includes the project ARN. » https://docs.aws.amazon.com/bedrock/latest/userguide/projects.html
- **À contrôler aussi** (projet + tous les modèles) : rien
- **Remarque** : Une requête prend un projet ou un application inference profile, pas les deux ; Knowledge Bases, évaluation et Flows suivent leurs coûts par application inference profile.

### faq/bedrock/objects/Prompt router

- **Constat** (misleading) : « La facture baisse sans changer le code » est une promesse fausse : le routage coûte 1 dollar pour 1 000 demandes, ce qui peut dépasser le gain sur des demandes courtes. La fiche cache aussi que le routeur est optimisé pour l'anglais seulement.
- **Correction proposée** : Remplacer « Le routeur estime la difficulté et choisit entre deux modèles d'une même famille : la facture baisse sans changer le code. » par « Le routeur prédit la qualité des réponses et choisit entre deux modèles d'une même famille. La facture peut baisser, mais chaque demande routée est facturée en plus, et le routeur n'est optimisé que pour l'anglais. » ; EN « The router estimates the difficulty and chooses between two models of the same family: the bill drops without changing the code. » par « The router predicts the quality of the answers and chooses between two models of the same family. The bill may drop, but each routed request is charged on top, and the router is only optimized for English. »
- **Preuve** : « Intelligent Prompt Routing $1 per 1,000 requests » https://aws.amazon.com/bedrock/pricing/
- **Preuve** : « Intelligent prompt routing is only optimized for English prompts. » https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-routing.html
- **À contrôler aussi** (routeur + facture) : rien
- **Remarque** : Toujours proposé, pour une liste limitée de modèles. Nouveauté : « Smart routing », en préversion sur inscription, choisit entre les modèles que tu retiens (https://aws.amazon.com/bedrock/smart-routing/) ; pas une réponse d'examen.

### faq/bedrock/objects/Provisioned Throughput

- **Constat** (wrong) : « Les service tiers, eux, se paient à l'appel » est faux pour le niveau Reserved, réservé 1 ou 3 mois et payé à prix fixe chaque mois.
- **Correction proposée** : Remplacer « Les service tiers, eux, se paient à l'appel. » par « Les niveaux Priority, Standard et Flex, eux, se paient à l'usage. » ; EN « Service tiers are billed per call. » par « The Priority, Standard and Flex tiers are billed by usage. »
- **Preuve** : « Customers pay a fixed price per 1K tokens-per-minute and are billed monthly. » https://docs.aws.amazon.com/bedrock/latest/userguide/service-tiers-inference.html
- **Preuve** : « Customers can reserve capacity for 1 month or 3 month duration. » https://docs.aws.amazon.com/bedrock/latest/userguide/service-tiers-inference.html
- **À contrôler aussi** (service tier + appel) : faq/bedrock/objects/Service tier
- **Remarque** : Provisioned Throughput est toujours proposé, mais pour une liste limitée de modèles (https://docs.aws.amazon.com/bedrock/latest/userguide/prov-thru-supported.html). Deux pages se contredisent sur les modèles personnalisés : https://docs.aws.amazon.com/bedrock/latest/userguide/prov-throughput.html l'exige, https://docs.aws.amazon.com/bedrock/latest/userguide/model-customization-use.html permet aussi l'inférence à la demande. « Souvent demandé » reste juste.

### faq/bedrock/objects/Sensitive information filter

- **Constat** (misleading) : « Pour nettoyer S3, utilise Macie ou Comprehend » est trompeur : Macie détecte et signale les données sensibles, il ne les masque pas. Comprehend rend une copie masquée.
- **Correction proposée** : Remplacer « pour nettoyer S3 avant le RAG, utilise Macie ou Comprehend. » par « avant le RAG, Macie repère les données sensibles dans S3, et Comprehend produit une copie masquée des textes. » ; EN « to clean S3 before RAG, use Macie or Comprehend. » par « before RAG, Macie finds the sensitive data in S3, and Comprehend produces a redacted copy of the texts. »
- **Preuve** : « If Macie detects sensitive data in an S3 object, Macie generates a finding to notify you of the sensitive data that it found. » https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html
- **Preuve** : « Amazon Comprehend returns a copy of the input text with redactions for each PII entity. » https://docs.aws.amazon.com/comprehend/latest/dg/how-pii.html
- **À contrôler aussi** (Macie + nettoyer) : rien
- **Remarque** : La détection de données personnelles de Comprehend ne traite que l'anglais et l'espagnol.

### faq/bedrock/objects/Service tier

- **Constat** (misleading) : La fiche présente trois niveaux et « Rien à réserver », alors qu'il en existe quatre : Reserved demande une réservation de 1 ou 3 mois. La question liée d3-23 cite bien Reserved : la fiche a tort.
- **Correction proposée** : Remplacer « Rien à réserver, à la différence de Provisioned Throughput. » par « Ces trois niveaux ne demandent aucune réservation, à la différence de Provisioned Throughput. » ; EN « Nothing to reserve, unlike Provisioned Throughput. » par « These three tiers need no reservation, unlike Provisioned Throughput. » Remplacer « On le choisit à chaque appel, sans changer de modèle. » par « On choisit le niveau à chaque appel, sans changer de modèle. Un quatrième niveau, Reserved, réserve de la capacité pour 1 ou 3 mois. » ; EN « You choose it on each call, without changing models. » par « You choose the tier on each call, without changing models. A fourth tier, Reserved, reserves capacity for 1 or 3 months. »
- **Preuve** : « Amazon Bedrock offers four service tiers for model inference: Reserved, Priority, Standard, and Flex. » https://docs.aws.amazon.com/bedrock/latest/userguide/service-tiers-inference.html
- **Preuve** : « Customers can reserve capacity for 1 month or 3 month duration. » https://docs.aws.amazon.com/bedrock/latest/userguide/service-tiers-inference.html
- **À contrôler aussi** (Priority + Flex + réserver) : rien

### faq/bedrock/objects/Tool use

- **Constat** (misleading) : « Le modèle n'a donc jamais tes droits » devient trompeur avec l'exécution par Bedrock, citée plus loin : l'outil y est lancé avec les mêmes droits IAM que ton application.
- **Correction proposée** : Remplacer « Le modèle n'a donc jamais tes droits. » par « Le modèle n'exécute donc rien lui-même : l'outil agit avec les droits du code qui le lance. » ; EN « So the model never has your permissions. » par « So the model runs nothing itself: the tool acts with the permissions of the code that runs it. » Remplacer « par une fonction Lambda ou AgentCore Gateway. » par « par une fonction Lambda ou AgentCore Gateway, avec les droits IAM de ton application. » ; EN « through a Lambda function or AgentCore Gateway. » par « through a Lambda function or AgentCore Gateway, with the IAM permissions of your application. »
- **Preuve** : « Amazon Bedrock uses the same IAM roles and policy that is used for your application that invokes the model » https://docs.aws.amazon.com/bedrock/latest/userguide/tool-use-server-side.html
- **À contrôler aussi** (modèle + jamais tes droits) : rien
- **Remarque** : Confirmé sur la page : l'exécution par Bedrock n'existe aujourd'hui qu'avec l'API Responses, pour les modèles compatibles.

## À vérifier (0)


## Remarques sur des textes validés (9)

- faq/bedrock/items/Que filtrent les Guardrails ? : Non citées : les attaques de prompt, détectées par les content filters.
- faq/bedrock/numbers/La durée du prompt caching, selon le modèle. : Les 30 minutes sont un minimum, pas une durée exacte.
- faq/bedrock/objects/Application inference profile : Omission utile : une requête prend un projet ou un application inference profile, pas les deux. AWS recommande les projets, mais Knowledge Bases, évaluation, Prompt management et Flows ont besoin d'un application inference profile (https://docs.aws.amazon.com/bedrock/latest/userguide/projects.html).
- faq/bedrock/objects/Automated Reasoning check : Omission utile : cette vérification signale sans bloquer (« detect mode only ») et ne marche pas avec les réponses en streaming (https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-automated-reasoning-checks.html).
- faq/bedrock/objects/Bedrock Flow : Flows est toujours proposé. Bedrock Agents, devenu Agents Classic, est fermé aux nouveaux clients : pour un agent, AWS renvoie vers AgentCore.
- faq/bedrock/objects/Bedrock Marketplace endpoint : Preuve faible : les pages parlent du coût des instances SageMaker AI qui tournent ; le paiement « à l'heure, même sans demande » en est déduit.
- faq/bedrock/objects/Custom model : Il existe aussi le reinforcement fine-tuning, qui se passe d'exemples étiquetés ; un modèle Nova entraîné dans SageMaker AI peut aussi devenir un custom model.
- faq/bedrock/objects/Reranker : Le guide dit que le reranker peut baisser coût et latence de la génération ; un ancien billet mesure une latence totale quatre fois plus haute avec un reranker hébergé sur SageMaker AI. « Un peu » n'est pas chiffré par AWS pour les rerankers de Bedrock.
- faq/bedrock/objects/Vector store : « Le moins cher » est déduit : AWS parle d'un stockage optimisé pour le coût, sans comparer les prix sur la page citée.

## Seconde relecture, après correction


8 textes relus, 1 lots sur 1.

## Problèmes avec preuve retrouvée (1)

### faq/bedrock/objects/Tool use

- **Constat** (misleading) : « L'outil agit avec les droits du code qui le lance » est faux pour un outil Lambda appelé par ton code : la fonction agit avec son propre rôle d'exécution. L'erreur vient de ma correction précédente.
- **Correction proposée** : Remplacer « Le modèle n'exécute donc rien lui-même : l'outil agit avec les droits du code qui le lance. » par « Le modèle n'exécute donc rien lui-même : ton code appelle l'outil, avec les droits IAM de ton application. » ; EN « So the model runs nothing itself: the tool acts with the permissions of the code that runs it. » par « So the model runs nothing itself: your code calls the tool, with the IAM permissions of your application. »
- **Preuve** : « Lambda automatically assumes your execution role when you invoke your function. » https://docs.aws.amazon.com/lambda/latest/dg/lambda-intro-execution-role.html
- **Preuve** : « Amazon Bedrock uses the same IAM roles and policy that is used for your application that invokes the model » https://docs.aws.amazon.com/bedrock/latest/userguide/tool-use-server-side.html
- **À contrôler aussi** (outil + droits du code) : rien
- **Remarque** : La dernière phrase de la fiche est juste : avec l'API Responses, AWS demande que la fonction Lambda ait les mêmes rôles IAM que l'application.

## À vérifier (0)


## Remarques sur des textes validés (2)

- faq/bedrock/objects/Bedrock API key : La liste des actions de la page API contient Retrieve, RetrieveAndGenerate et AgenticRetrieveStream.
- faq/bedrock/objects/Sensitive information filter : Comprehend ne détecte les données personnelles que dans des textes anglais ou espagnols.

## Dernier contrôle


1 textes relus, 1 lots sur 1.

## Problèmes avec preuve retrouvée (0)


## À vérifier (0)


## Remarques sur des textes validés (0)


