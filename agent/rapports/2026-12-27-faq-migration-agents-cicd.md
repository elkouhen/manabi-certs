# FAQ migration, agents et CI/CD : textes sous 8

## Lot migration


23 textes relus, 1 lots sur 1.

### Problèmes avec preuve retrouvée (4)

### faq/migration/items/Quand garder une application sur site ?

- **Constat** (misleading) : Champ a : la latence locale n'est pas un motif de retain dans la liste d'AWS. AWS y répond par Outposts, donc la phrase ferait écarter Outposts à l'examen.
- **Correction proposée** : a | Si elle n'est pas prête à migrer, dépend d'un matériel, ou demande une latence locale. C'est la stratégie retain. | Si elle n'est pas prête à migrer, dépend d'un matériel, ou doit rester sur site par conformité. C'est la stratégie retain. Pour une latence locale, pense à AWS Outposts. | If it is not ready to migrate, depends on hardware, or needs local latency. This is the retain strategy. | If it is not ready to migrate, depends on hardware, or must stay on premises for compliance. This is the retain strategy. For local latency, think of AWS Outposts.
- **Preuve** : « while using local compute and storage resources for lower latency and local data processing needs » https://docs.aws.amazon.com/outposts/latest/userguide/what-is-outposts.html
- **Preuve** : « You might want to retain applications in order to remain in compliance with data residency requirements. » https://docs.aws.amazon.com/prescriptive-guidance/latest/large-migration-guide/migration-strategies.html
- **Preuve** : « applications that you want to keep in your source environment or applications that you are not ready to migrate » https://docs.aws.amazon.com/prescriptive-guidance/latest/large-migration-guide/migration-strategies.html
- **Preuve** : « You might choose to retain an application that is dependent on specialized hardware that does not have a cloud equivalent » https://docs.aws.amazon.com/prescriptive-guidance/latest/large-migration-guide/migration-strategies.html
- **À contrôler aussi** (retain + latence) : rien

### faq/migration/objects/Data validation

- **Constat** (outdated) : Champ what : « Elle ne corrige rien » laisse croire que DMS ne sait que signaler. L'option data resync de DMS corrige maintenant les écarts trouvés par la validation.
- **Correction proposée** : what | Elle ne corrige rien : elle signale. | Elle signale les écarts ; l'option data resync de DMS peut les corriger. | It fixes nothing: it reports. | It reports differences; the DMS data resync option can fix them.
- **Preuve** : « Data resync automatically fixes data inconsistencies identified through data validation between your source and target databases. » https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Validating.DataResync.html
- **Preuve** : « AWS DMS compares each row in the source with its corresponding row at the target » https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Validating.html
- **À contrôler aussi** (validation + ne corrige rien) : rien

### faq/migration/objects/Full load

- **Constat** (outdated) : Champ more : l'envoi physique par appareil (Snowball Edge) est fermé aux nouveaux clients. AWS oriente vers Data Transfer Terminal, où l'on apporte ses disques.
- **Correction proposée** : more | Pour des dizaines de To avec une ligne lente, combine un envoi physique puis CDC. | Pour des dizaines de To avec une ligne lente, combine un transfert physique (Data Transfer Terminal) puis CDC. | For tens of TB with a slow line, combine a physical shipment then CDC. | For tens of TB with a slow line, combine a physical transfer (Data Transfer Terminal) then CDC.
- **Preuve** : « AWS Snowball Edge is no longer available to new customers. » https://docs.aws.amazon.com/snowball/latest/developer-guide/whatisedge.html
- **Preuve** : « New customers should explore AWS DataSync for online transfers, AWS Data Transfer Terminal for secure physical transfers, or AWS Partner solutions. » https://docs.aws.amazon.com/snowball/latest/developer-guide/whatisedge.html
- **Preuve** : « we recommend that you drop primary key indexes, secondary indexes, referential integrity constraints, and data manipulation language (DML) triggers » https://docs.aws.amazon.com/dms/latest/userguide/CHAP_BestPractices.html
- **À contrôler aussi** (envoi physique + CDC) : rien
- **Remarque** : Le reste de la fiche est juste. Le conseil de lire un réplica ne vient que d'un billet de blog AWS (passage 4).

### faq/migration/objects/Replication instance DMS

- **Constat** (misleading) : Champ more : « Multi-AZ pour une copie longue » laisse croire que Multi-AZ protège la charge complète. AWS dit qu'une bascule fait échouer le full load même en Multi-AZ ; l'option sert à la réplication continue (CDC).
- **Correction proposée** : more | Mets-la en Multi-AZ pour une copie longue. | Mets-la en Multi-AZ pour une réplication continue (CDC) ; une bascule fait quand même échouer un full load en cours. | Put it in Multi-AZ for a long copy. | Put it in Multi-AZ for ongoing replication (CDC); a failover still makes a running full load fail.
- **Preuve** : « When using a single AZ or Multi-AZ replication instance during a FULL LOAD and a failover or host replacement occurs, the full load task is expected to fail. » https://docs.aws.amazon.com/dms/latest/userguide/CHAP_BestPractices.html
- **Preuve** : « If you plan to use ongoing replication, set the Multi-AZ option when you create your replication instance. » https://docs.aws.amazon.com/dms/latest/userguide/CHAP_BestPractices.html
- **À contrôler aussi** (DMS + Multi-AZ + copie longue) : rien

### À vérifier (0)


### Remarques sur des textes validés (7)

- faq/migration/objects/Anti-corruption layer : « L'ancien ne change pas » vaut pour le code appelant : https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/strangler-fig.html prévoit de petits changements dans le monolithe si la couche y est placée.
- faq/migration/objects/Data Transfer Terminal : Calcul : 1 To = 8 000 Gbit, soit 8 000 secondes à 1 Gbit/s, environ 2 h 13. Un client sans support Enterprise peut demander l'accès à AWS Support. Snowball reste ouvert aux clients existants.
- faq/migration/objects/Discovery agent : Deux pages AWS se contredisent sur les connexions réseau du collecteur sans agent : https://docs.aws.amazon.com/application-discovery/latest/userguide/what-is-appdiscovery.html dit qu'il ne les voit pas, https://docs.aws.amazon.com/application-discovery/latest/userguide/agentless-collector.html décrit le module qui les collecte. La fiche suit la seconde, plus précise.
- faq/migration/objects/Endpoint DMS : « De ces quatre, seul S3 » se déduit de la page des sources, qui ne cite ni Kinesis, ni DynamoDB, ni OpenSearch. « La plupart des échecs » s'appuie sur « most common networking issue ».
- faq/migration/objects/Schema Conversion : « Souvent les procédures stockées » n'a pas de citation directe. AWS SCT propose aussi des cibles du même moteur, mais AWS conseille alors les outils natifs.
- faq/migration/objects/Source server MGN : La réplication MGN sans agent prend fin le 15 décembre 2027 ; la fiche ne parle que de l'agent, donc reste juste. « Quelques secondes » s'appuie sur le RPO « near seconds ».
- faq/migration/objects/Test puis cutover : Le changement de DNS et l'ancien serveur gardé éteint sont des conseils de bon sens, sans citation AWS dédiée.

## Lot agents


19 textes relus, 1 lots sur 1.

### Problèmes avec preuve retrouvée (6)

### faq/agents/objects/AgentCore Evaluations

- **Constat** (misleading) : Champ more : « une baisse déclenche une alarme CloudWatch » laisse croire que l'alarme existe d'office. Il faut la créer soi-même, avec un seuil.
- **Correction proposée** : more | Une baisse déclenche une alarme CloudWatch. | Une baisse peut déclencher une alarme CloudWatch, si tu la crées. | A drop triggers a CloudWatch alarm. | A drop can trigger a CloudWatch alarm, if you create one.
- **Preuve** : « You can set alarms to notify you when evaluation metrics cross specified thresholds » https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/session-traces-evaluations.html
- **Preuve** : « scored using LLM-as-a-Judge techniques for both built-in and custom evaluators » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/evaluations.html
- **Preuve** : « The Helpfulness evaluator assesses how effectively an AI assistant’s response helps users progress toward their goals. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/prompt-templates-builtin.html
- **Preuve** : « The Tool selection accuracy evaluator assesses whether an AI assistant chooses the appropriate tool for a given situation. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/prompt-templates-builtin.html
- **Preuve** : « Online evaluation monitors live agent interactions by continuously sampling a configurable percentage of traces » https://aws.amazon.com/blogs/machine-learning/monitoring-production-agent-lifecycle-with-aws-devops-agent-and-agentcore-evaluations/
- **Preuve** : « This is useful for regression testing, benchmark datasets, CI/CD pipelines, baseline measurement » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/dataset-evaluations.html
- **Preuve** : « AgentCore Runtime provides specialized built-in tracing that captures agent reasoning steps, tool invocations, and model interactions, providing clear visibility into agent decision-making processes, a critical capability for debugging and auditing AI agent behaviors. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agents-tools-runtime.html
- **À contrôler aussi** (baisse + alarme) : faq/ec2/objects/Target tracking policy
- **Remarque** : Correction mineure. Le reste est prouvé.

### faq/agents/objects/AgentCore Gateway

- **Constat** (misleading) : Champ what : un target n'est pas un outil. C'est une source (API, fonction Lambda, serveur MCP) qui peut offrir de nombreux outils, jusqu'à 1 000 par défaut.
- **Correction proposée** : what | Le target est l'un de ces outils. | Un target est l'une de ces sources et peut offrir plusieurs outils. | A target is one of those tools. | A target is one of those sources and can offer several tools.
- **Preuve** : « Create a tool schema that defines the tools that your Lambda function can call. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway-add-target-lambda.html
- **Preuve** : « Define the tools that your target provides, including their names, descriptions, and parameter schemas » https://docs.aws.amazon.com/help-panel/bedrock-agentcore/latest/console/hp-gateway-target-set-up.html
- **Preuve** : « it converts APIs, Lambda functions, and existing services into Model Context Protocol (MCP)-compatible tools » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html
- **Preuve** : « Manage both inbound authentication (verifying agent identity) and outbound authentication (connecting to tools) in a single service. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html
- **Preuve** : « Enable your agents to discover and reach tools, other agents, and models through a single, secure endpoint. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html
- **Preuve** : « The gateway acts as an MCP server whose capabilities combine those of all its MCP targets into a single unified virtual MCP server. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway-supported-targets.html
- **Preuve** : « Deploy a gateway that wraps your Lambda functions or OpenAPI specs making your backend instantly accessible to agents without rewriting code. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html
- **Preuve** : « Log Amazon Bedrock AgentCore Gateway API calls with CloudTrail » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/observability.html
- **Preuve** : « At the simplest level, you write input-based rules that permit or forbid a tool call based on the current request itself — who the principal is, which tool they are calling, the resource involved, and the input parameters of that call. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy.html
- **À contrôler aussi** (target + outil) : d1-14 ; d4-03 ; d5-34 ; p3-05 ; p2-04 ; p6-11 ; pe2-13 ; faq/vpc/objects/Traffic Mirroring session ; faq/cicd/objects/Pipeline CodePipeline ; faq/cicd/architectures/Déploiement entre comptes ; faq/cloudwatch/objects/AWS Distro for OpenTelemetry (ADOT) ; faq/agents/objects/Gateway target
- **Remarque** : La gateway accepte aussi des targets HTTP (agents, A2A) et d'inférence (modèles), hors du serveur MCP commun.

### faq/agents/objects/AgentCore Policy

- **Constat** (misleading) : Champ what : « un guardrail filtre ce qu'il dit » fait croire qu'un guardrail ne contrôle que la réponse de l'agent. Bedrock Guardrails filtre aussi les entrées de l'utilisateur, dont les attaques par prompt, un point classique d'examen.
- **Correction proposée** : what | Un guardrail, lui, filtre ce qu'il dit. | Un guardrail, lui, filtre les textes reçus et produits. | A guardrail filters what it says. | A guardrail filters the text received and produced.
- **Preuve** : « This filter helps you detect and filter harmful text or image content in input prompts or model responses. » https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html
- **Preuve** : « If a guardrail is used, it will evaluate the input prompts and the FM completions against the defined filters. » https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html
- **Preuve** : « evaluates each request against defined policies in the policy engine before allowing tool access » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy.html
- **Preuve** : « Every agent action through Amazon Bedrock AgentCore Gateway is intercepted and evaluated at the boundary outside of agent’s code » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy.html
- **Preuve** : « with every enforcement decision logged through CloudWatch metrics and logs » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy.html
- **Preuve** : « AgentCore policy is an authorization capability that controls which actions an AI agent is authorized to take. » https://aws.amazon.com/blogs/machine-learning/enforce-content-safety-with-guardrails-with-policy-in-amazon-bedrock-agentcore/
- **Preuve** : « Integrates with AgentCore Gateway, to intercept every tool call before execution. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html
- **Preuve** : « Every agent action through Amazon Bedrock AgentCore Gateway is intercepted and evaluated at the boundary outside of agent’s code - ensuring consistent, deterministic enforcement that remains reliable regardless of how the agent is implemented. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy.html
- **À contrôler aussi** (guardrail + ce qu'il dit) : rien
- **Remarque** : Les policies ne bloquent qu'en mode ENFORCE ; en LOG_ONLY, elles ne font que noter.

### faq/agents/objects/AgentCore Runtime

- **Constat** (outdated) : Champ more : la durée maximale d'une fonction Lambda est passée de 15 à 30 minutes. De plus, la facturation du CPU au travail réel ne vaut que sur microVM : sur Instances, on paie l'instance EC2 pendant toute sa durée, plus des frais de gestion.
- **Correction proposée** : more | Une fonction Lambda classique s'arrête après 15 minutes et ne garde pas la session. | Une fonction Lambda classique s'arrête après 30 minutes au plus et ne garde pas la session. | A classic Lambda function stops after 15 minutes and does not keep the session. | A classic Lambda function stops after 30 minutes at most and does not keep the session.
more | Il s'ajuste seul et ne facture le CPU que quand il travaille, pas pendant l'attente du modèle. | Sur microVM, Runtime s'ajuste seul et ne facture le CPU que quand l'agent travaille, pas pendant l'attente du modèle. Sur Instances, tu paies l'instance EC2 tant qu'elle tourne. | It scales by itself and bills CPU only when it works, not while waiting for the model. | On microVMs, Runtime scales by itself and bills CPU only when the agent works, not while waiting for the model. On Instances, you pay for the EC2 instance as long as it runs.
- **Preuve** : « up to a maximum value of 1,800 seconds (30 minutes) » https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html
- **Preuve** : « doubling the previous 15-minute limit for synchronous, asynchronous, and event source mapping (ESM) invocations » https://aws.amazon.com/blogs/compute/announcing-30-minute-timeout-for-on-demand-aws-lambda-event-functions/
- **Preuve** : « Instances bill on the underlying EC2 instance for the time it runs, plus an AgentCore management fee. » https://aws.amazon.com/bedrock/agentcore/pricing/
- **Preuve** : « You pay for CPU only while your agent is active and for memory only while your agent holds it. » https://aws.amazon.com/bedrock/agentcore/faqs/
- **Preuve** : « In AgentCore Runtime, each user session runs in a dedicated microVM with isolated CPU, memory, and filesystem resources. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agents-tools-runtime.html
- **Preuve** : « Works seamlessly with popular frameworks like LangGraph, Strands, and CrewAI. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agents-tools-runtime.html
- **Preuve** : « Choose Instances to run agents on AWS managed Amazon EC2 infrastructure in your own account. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agents-tools-runtime.html
- **Preuve** : « AgentCore Runtime works with any Large Language Model, such as models offered by Amazon Bedrock, Anthropic Claude, Google Gemini, and OpenAI. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agents-tools-runtime.html
- **Preuve** : « AgentCore Runtime supports both real-time interactions and long-running workloads, enabling complex agent reasoning and asynchronous workloads that might involve multi-agent collaboration or extended problem-solving sessions. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agents-tools-runtime.html
- **À contrôler aussi** (Lambda + 15 minutes) : d1-03 ; d4-21 ; d5-08 ; d5-28 ; d5-42 ; e1-01 ; e1-20 ; e2-25
- **Remarque** : Changement très récent (Lambda, fin 2026) : des questions d'examen peuvent encore supposer 15 minutes. Sur Lambda Managed Instances, les appels asynchrones vont jusqu'à 90 minutes.

### faq/agents/objects/Gateway target

- **Constat** (misleading) : Champ what : « un seul outil » est faux. Un target relie une API, une fonction Lambda ou un serveur MCP, qui offre souvent plusieurs outils (quota par défaut de 1 000 par target). Le champ more parle d'ailleurs du « schéma de chaque outil ».
- **Correction proposée** : what | Un seul outil derrière la gateway : une API, une fonction Lambda ou un serveur MCP. | Une source d'outils derrière la gateway : une API, une fonction Lambda ou un serveur MCP. Un target peut offrir plusieurs outils. | A single tool behind the gateway: an API, a Lambda function or an MCP server. | A source of tools behind the gateway: an API, a Lambda function or an MCP server. One target can offer several tools.
- **Preuve** : « Create a tool schema that defines the tools that your Lambda function can call. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway-add-target-lambda.html
- **Preuve** : « Define the tools that your target provides, including their names, descriptions, and parameter schemas » https://docs.aws.amazon.com/help-panel/bedrock-agentcore/latest/console/hp-gateway-target-set-up.html
- **Preuve** : « MCP targets define APIs, Lambda functions, MCP servers, or tool definitions that the gateway aggregates into a unified MCP server. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway-core-concepts.html
- **Preuve** : « MCP target types include Lambda functions, API Gateway REST APIs, OpenAPI specifications, Smithy models, MCP servers » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway-core-concepts.html
- **Preuve** : « Create a tool schema that defines the tools that your Lambda function can call. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway-add-target-lambda.html
- **Preuve** : « The gateway automatically handles the translation between MCP and REST formats. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway-core-concepts.html
- **À contrôler aussi** (target + seul outil) : rien
- **Remarque** : Le quota « Number of tools per target » de 1 000 figure dans un tableau de https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/bedrock-agentcore-limits.html. Des targets HTTP et d'inférence existent aussi.

### faq/agents/objects/Memory strategy

- **Constat** (misleading) : Champ more : « Chaque extraction utilise un modèle, donc coûte » trompe sur le prix. Avec les stratégies intégrées, l'extraction est comprise et on paie les souvenirs stockés et lus ; le modèle ne s'ajoute que pour une stratégie personnalisée.
- **Correction proposée** : more | Chaque extraction utilise un modèle, donc coûte. | Tu paies les souvenirs stockés et lus ; une stratégie personnalisée peut ajouter le coût du modèle. | Each extraction uses a model, so it costs. | You pay for memories stored and read; a custom strategy can add the cost of the model.
- **Preuve** : « For long-term memory storage, billing is calculated per stored memory record and billed hourly » https://aws.amazon.com/bedrock/agentcore/pricing/
- **Preuve** : « For built-in with override and self-managed strategies, you may incur additional charges for the model usage in your account » https://aws.amazon.com/bedrock/agentcore/pricing/
- **Preuve** : « you can choose between built-in memory strategies, which include automatic processing » https://aws.amazon.com/bedrock/agentcore/pricing/
- **Preuve** : « For insights to be extracted and placed into long term memory records, the resource requires a memory strategy » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory-get-started.html
- **Preuve** : « the long-term memory is saved under the namespace that you specify » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory-organization.html
- **Preuve** : « Episodic memory captures meaningful slices of user and system interactions » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/episodic-memory-strategy.html
- **Preuve** : « Long-term memory automatically extracts and stores key insights from conversations across multiple sessions, including user preferences, important facts, and session summaries — for persistent knowledge retention across multiple sessions. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory.html
- **Preuve** : « Custom extraction and consolidation algorithms using any model, prompts, etc. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory-strategies.html
- **Preuve** : « Customize a built-in strategy or create your own strategy » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory-strategies.html
- **À contrôler aussi** (extraction + modèle + coûte) : rien

### À vérifier (0)


### Remarques sur des textes validés (8)

- faq/agents/items/Que faire avec des centaines d'outils ? : La baisse des erreurs est déduite de « improving agent performance » ; la baisse des tokens est prouvée par « minimizing prompt size ».
- faq/agents/objects/Agent2Agent (A2A) : « Dans une seule application, un agent superviseur est plus simple » est un conseil de bon sens, sans citation AWS directe.
- faq/agents/objects/AgentCore Code Interpreter : Le mode Sandbox limite le réseau sans le fermer tout à fait : il garde un accès à Amazon S3. Un VPC sans sortie vers Internet le ferme.
- faq/agents/objects/Inbound authorization : Une runtime accepte IAM ou JWT, jamais les deux à la fois.
- faq/agents/objects/Outbound authorization : « Une fois » vaut tant que le jeton reste valable : une fois expiré ou révoqué, l'accord peut être redemandé.
- faq/agents/objects/Runtime session : Après l'arrêt, le même identifiant relance la session sur une nouvelle machine. Le stockage de session sur microVM est encore en préversion. Sur Instances, les volumes persistants restent jusqu'à suppression de la session.
- faq/agents/objects/Short-term memory : Le conseil de ne renvoyer que les derniers échanges et un résumé est du bon sens, sans passage dédié.
- faq/agents/objects/Workload identity : Une nouvelle « IAM Agent and workload identity » (préversion) peut remplacer cette identité sur une gateway : pas encore une réponse d'examen.

## Lot cicd


22 textes relus, 1 lots sur 1.

### Problèmes avec preuve retrouvée (3)

### faq/cicd/objects/AppConfig feature flag

- **Constat** (misleading) : Champ more : « en quelques secondes » est trop court. L'agent AppConfig, cité dans la même fiche, ne relit la configuration que toutes les 45 secondes par défaut, et la stratégie de déploiement peut encore étaler le changement.
- **Correction proposée** : more | En cas de souci, on l'éteint en quelques secondes, sans pipeline. | En cas de souci, on l'éteint vite, sans pipeline : l'agent vérifie la valeur toutes les 45 secondes par défaut. | If there is a problem, you turn it off in seconds, without a pipeline. | If there is a problem, you turn it off quickly, without a pipeline: the agent checks the value every 45 seconds by default.
- **Preuve** : « This environment variable controls how often the agent polls AWS AppConfig for updated configuration data. » https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-integration-ec2.html
- **Preuve** : « Default: 45 seconds Range: 1 to 86,400 seconds » https://docs.aws.amazon.com/systems-manager/latest/userguide/cloud-extensions-ext-appconfig-configuration.html
- **À contrôler aussi** (AppConfig + quelques secondes) : rien
- **Remarque** : La page de présentation d'AppConfig parle d'un retour « instantly » (https://docs.aws.amazon.com/appconfig/latest/userguide/what-is-appconfig.html), mais la page de l'agent donne 45 secondes entre deux lectures (https://docs.aws.amazon.com/appconfig/latest/userguide/appconfig-integration-ec2.html).

### faq/cicd/objects/AppSpec

- **Constat** (misleading) : Champ more : après la phrase sur Lambda et ECS, « Mets-le à la racine du paquet » semble valoir partout. Cette règle ne vaut que pour EC2 et les serveurs sur site ; pour Lambda et ECS, le fichier vient de S3, du disque local ou de la console.
- **Correction proposée** : more | Mets-le à la racine du paquet. | Pour EC2, mets l'AppSpec à la racine du paquet. | Put it at the root of the package. | For EC2, put the AppSpec at the root of the package.
- **Preuve** : « If your application uses the EC2/On-Premises compute platform, the AppSpec file must be a YAML-formatted file named appspec.yml and it must be placed in the root of the directory structure of an application's source code. » https://docs.aws.amazon.com/codedeploy/latest/userguide/reference-appspec-file.html
- **Preuve** : « If you use the AWS CLI to create your deployment, reference the AppSpec file if it's on your hard drive or in an Amazon S3 bucket. » https://docs.aws.amazon.com/codedeploy/latest/userguide/application-revisions-appspec-file.html
- **À contrôler aussi** (AppSpec + racine) : faq/cicd/objects/Buildspec

### faq/cicd/objects/Automatic rollback

- **Constat** (contradiction) : Champ what : le circuit breaker d'ECS ne regarde pas que le démarrage des tâches, il contrôle aussi les health checks. La fiche Deployment circuit breaker le dit bien : c'est la fiche Automatic rollback qui a tort.
- **Correction proposée** : what | Le circuit breaker d'ECS, lui, ne regarde que le démarrage des tâches. | Le circuit breaker d'ECS surveille le démarrage et les health checks, pas les alarmes. | The ECS circuit breaker only looks at whether tasks start. | The ECS circuit breaker watches task startup and health checks, not alarms.
- **Preuve** : « The circuit breaker checks the health checks for the tasks in the current deployment being evaluated. » https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-circuit-breaker.html
- **À contrôler aussi** (circuit breaker + démarrage) : faq/cicd/objects/Deployment circuit breaker

### À vérifier (0)


### Remarques sur des textes validés (5)

- faq/cicd/objects/Build project : La minute vaut pour le calcul EC2 à la demande ; le calcul Lambda de CodeBuild se paie à la seconde. Parameter Store convient aussi pour les secrets.
- faq/cicd/objects/Buildspec : Preuve indirecte pour post_build après un échec de build : le blog AWS teste CODEBUILD_BUILD_SUCCEEDING dans post_build avant de pousser. Le schéma officiel des transitions de phases est une image.
- faq/cicd/objects/CodeCommit repository : Service de nouveau ouvert aux nouveaux clients (https://aws.amazon.com/blogs/devops/aws-codecommit-returns-to-general-availability/) : la fiche reste à jour.
- faq/cicd/objects/Rolling deployment : Le mode par défaut de Kubernetes (RollingUpdate) est exact, mais je n'ai pas trouvé de phrase AWS qui le dise.
- faq/cicd/objects/Stage condition : Les dix minutes sont un exemple inventé. Aucune phrase lue ne dit mot pour mot que les conditions sont réservées aux pipelines V2 : la page des types dit seulement que V2 ajoute des paramètres de sûreté.

## Lot suite1


13 textes relus, 1 lots sur 1.

### Problèmes avec preuve retrouvée (1)

### faq/migration/objects/Full load

- **Constat** (wrong) : Champ what : DMS lit la base source pendant le full load, donc elle doit rester allumée. C'est l'application qui cesse d'écrire, comme le dit déjà le champ more.
- **Correction proposée** : what | Seule, elle oblige à arrêter la base ; CDC évite cet arrêt. | Sans CDC, l'application doit cesser d'écrire pendant la copie, mais la base source reste allumée. | On its own, it forces you to stop the database; CDC avoids that. | Without CDC, the application must stop writing during the copy, but the source database stays on.
- **Preuve** : « The source database remains fully operational during the migration, minimizing downtime to applications that rely on the database. » https://aws.amazon.com/dms/faqs/
- **Preuve** : « This process captures changes to the source database that occur while the data is being migrated from the source to the target. » https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Tasks.Creating.html
- **Preuve** : « You don't need indexes during a full load task, and indexes incur maintenance overhead if they are present. » https://docs.aws.amazon.com/dms/latest/userguide/CHAP_BestPractices.html
- **À contrôler aussi** (full load + arrêter la base) : rien
- **Remarque** : La lecture sur un réplica est un conseil de bon sens, sans page précise citée.

### À vérifier (0)


### Remarques sur des textes validés (4)

- faq/agents/objects/AgentCore Policy : Le chiffre 500 euros est un exemple inventé. Le blocage suppose une règle active : en mode LOG_ONLY, elle écrit dans les journaux sans bloquer.
- faq/agents/objects/Memory strategy : L'extraction depuis la session exige une stratégie ; l'API BatchCreateMemoryRecords peut toutefois créer directement des souvenirs longs.
- faq/cicd/objects/AppSpec : La preuve de l'échec d'un script vise le dépassement du délai. ApplicationStop peut être ignoré en cas d'échec avec l'option ignoreApplicationStopFailures.
- faq/cicd/objects/Automatic rollback : Le guide cite deux déclencheurs (https://docs.aws.amazon.com/codedeploy/latest/userguide/deployments-rollback-and-redeploy.html) ; l'API en liste un troisième, DEPLOYMENT_STOP_ON_REQUEST (https://docs.aws.amazon.com/codedeploy/latest/APIReference/API_AutoRollbackConfiguration.html). Le rollback automatique doit être configuré.

## Lot suite


1 textes relus, 1 lots sur 1.

### Problèmes avec preuve retrouvée (0)


### À vérifier (0)


### Remarques sur des textes validés (1)

- faq/migration/objects/Full load : what et more sont cohérents : l'application s'arrête, pas la base source. La nécessité de cesser d'écrire sans CDC se déduit du rôle de CDC (passage 2), sans phrase AWS directe. Le conseil de lire un réplica est du bon sens, sans page citée.
