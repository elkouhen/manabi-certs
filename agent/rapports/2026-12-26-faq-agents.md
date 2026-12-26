# Relecture du 2026-12-26

58 textes relus, 3 lots sur 3.

## Problèmes avec preuve retrouvée (7)

### faq/agents/items/Que faire avec des centaines d'outils ?

- **Constat** (misleading) : a : « Active la recherche sémantique de la gateway » laisse croire qu'on peut l'activer sur une gateway existante. AWS ne le permet qu'à la création ; sinon il faut recréer la gateway.
- **Correction proposée** : Écrire « Active la recherche sémantique à la création de la gateway : », et en anglais « Turn on semantic search when you create the gateway: ».
- **Preuve** : « You can only enable semantic search when creating a gateway. After you’ve created a gateway, you can’t change its configuration to enable semantic search. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway-create.html
- **Preuve** : « Dynamic tool loading transmits only task-relevant tools, reducing tool description overhead in proportion to catalog size. » https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentcost02-bp02.html
- **À contrôler aussi** (recherche sémantique + gateway) : rien
- **Remarque** : L'agent doit appeler l'outil x_amz_bedrock_agentcore_search pour obtenir la liste réduite.

### faq/agents/items/Runtime ou Lambda pour un agent ?

- **Constat** (outdated) : a : « sessions isolées jusqu'à 8 heures » est présenté comme la limite de Runtime, alors que les sessions sur Instances durent jusqu'à 14 jours. Deux autres fiches du lot le disent déjà.
- **Correction proposée** : Écrire « Runtime : sessions isolées, jusqu'à 8 heures sur microVM ou 14 jours sur Instances, adaptées aux agents. », et de même en anglais.
- **Preuve** : « Sessions last up to 8 hours for each lifecycle on microVMs, or up to 14 days on Instances. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-sessions.html
- **Preuve** : « Provides execution for lightweight agent operations and tool invocations. » https://docs.aws.amazon.com/prescriptive-guidance/latest/govern-architect-agentic-ai/agents-layer.html
- **À contrôler aussi** (Runtime + 8 heures) : d1-39 ; faq/agents/numbers/La durée maximale d'une session AgentCore Runtime sur microVM. ; faq/agents/items/Combien de temps dure une session d'agent ? ; faq/agents/objects/Runtime session
- **Remarque** : « Lambda : outils courts et sans état » reste un bon repère, mais les durable functions gardent leur progression et peuvent durer jusqu'à un an.

### faq/agents/numbers/Les ressources par défaut d'une session ; 8 vCPU et 32 Go au plus.

- **Constat** (misleading) : what : le plafond de 8 vCPU et 32 Go est donné pour toute session, alors qu'il ne vaut que pour les microVM. Sur Instances, on choisit le type EC2, jusqu'à des g7.48xlarge avec GPU.
- **Correction proposée** : Écrire « Les ressources par défaut d'une session sur microVM ; 8 vCPU et 32 Go au plus. », et de même en anglais (« of a microVM session »).
- **Preuve** : « 2 vCPU/8 GB (default), up to 8 vCPU/32 GB » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/bedrock-agentcore-limits.html
- **Preuve** : « Sessions run continuously for up to 14 days and you can choose from a broad range of EC2 instance types. » https://aws.amazon.com/bedrock/agentcore/faqs/
- **Preuve** : « add the G7 instance types, from g7.2xlarge to g7.48xlarge, to the allowed instance types of your capacity provider » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/release-notes.html
- **À contrôler aussi** (8 vCPU + 32 Go) : rien
- **Remarque** : Dépasser 2 vCPU et 8 Go demande une resource configuration, sur la plateforme V2.

### faq/agents/objects/AgentCore Code Interpreter

- **Constat** (misleading) : Champ more : « sans accès à tes systèmes » est faux comme règle. Avec un rôle d'exécution et le mode VPC, Code Interpreter atteint des bases et des API internes.
- **Correction proposée** : Remplacer par « sans accès à tes systèmes, sauf si tu l'ouvres avec un rôle IAM ou un VPC ».
- **Preuve** : « You can configure Amazon Bedrock AgentCore Runtime and built-in tools (Code Interpreter and Browser Tool) to connect to resources in your Amazon Virtual Private Cloud (VPC). » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agentcore-vpc.html
- **Preuve** : « while accessing internal data sources without exposing sensitive data or compromising security » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/code-interpreter-tool.html
- **Preuve** : « Sandbox - Environment with limited external network access » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/code-interpreter-create.html
- **À contrôler aussi** (Code Interpreter + accès) : rien
- **Remarque** : Le mode Sandbox est décrit comme un accès externe « limité », pas nul.

### faq/agents/objects/AgentCore Runtime

- **Constat** (outdated) : Champs what et more : la fiche décrit les seules microVM, alors que Runtime propose aussi le type Instances (EC2, sessions jusqu'à 14 jours). « Lambda s'arrête bien plus tôt et ne garde pas la session » n'est plus vrai en général : les durable functions vont jusqu'à un an et Lambda MicroVMs garde l'état.
- **Correction proposée** : Écrire « une microVM isolée par session par défaut (ou des Instances EC2) », et « Une fonction Lambda classique s'arrête après 15 minutes et ne garde pas la session ».
- **Preuve** : « AgentCore Runtime offers two compute types. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agents-tools-runtime.html
- **Preuve** : « Memory and disk state are preserved while a MicroVM is suspended. » https://aws.amazon.com/lambda/faqs/
- **Preuve** : « you can build resilient multi-step applications and AI workflows that can execute for up to one year » https://docs.aws.amazon.com/lambda/latest/dg/durable-functions.html
- **Preuve** : « While the per-invocation timeout remains 15 minutes, Lambda durable functions can suspend and resume across multiple invocations » https://aws.amazon.com/lambda/faqs/
- **Preuve** : « You pay for CPU only while your agent is active and for memory only while your agent holds it. » https://aws.amazon.com/bedrock/agentcore/faqs/
- **À contrôler aussi** (Lambda + session + Runtime) : d1-39 ; faq/agents/items/Runtime ou Lambda pour un agent ?

### faq/agents/objects/Memory strategy

- **Constat** (outdated) : Champ what : « faits, préférences ou résumés » donne une liste fermée de trois types, alors qu'une quatrième stratégie intégrée existe, episodic, qui garde des épisodes et en tire des leçons.
- **Correction proposée** : Écrire « Ce que la mémoire extrait : faits, préférences, résumés ou épisodes ».
- **Preuve** : « Use the arrow keys and Space to select any of SEMANTIC, SUMMARIZATION, USER_PREFERENCE, and EPISODIC, then press Enter. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory-create-a-memory-store.html
- **Preuve** : « memory strategy captures interactions as structured episodes consisting of scenarios, intents, thoughts, actions taken, outcomes, and artifacts » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/long-term-configuring-built-in-strategies.html
- **Preuve** : « If no strategies are specified, long-term memory records will not be extracted for that memory. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory-strategies.html
- **À contrôler aussi** (préférences + résumés) : faq/agents/items/Mémoire courte ou longue ?

### faq/agents/objects/Runtime session

- **Constat** (outdated) : Champs what et more : « 8 heures au plus » ne vaut que pour les microVM, une session sur Instances dure jusqu'à 14 jours. La microVM est donnée par session et non par utilisateur, et « tout est effacé » n'est que le défaut : un stockage de session peut conserver les fichiers.
- **Correction proposée** : Écrire « Une microVM isolée par session, 8 heures au plus (14 jours sur Instances) » et « par défaut, tout est effacé ».
- **Preuve** : « Sessions last up to 8 hours for each lifecycle on microVMs, or up to 14 days on Instances. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-sessions.html
- **Preuve** : « Each session in AgentCore Runtime receives its own dedicated microVM with isolated compute, memory, and filesystem resources. » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-sessions.html
- **Preuve** : « To persist filesystem data across session stop/resume cycles, configure session storage » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-sessions.html
- **Preuve** : « This can occur due to inactivity (default 15 minutes), reaching max compute lifetime (default 8 hours) » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-sessions.html
- **À contrôler aussi** (session + 8 heures) : d1-39 ; faq/agents/numbers/La durée maximale d'une session AgentCore Runtime sur microVM. ; faq/agents/items/Combien de temps dure une session d'agent ? ; faq/agents/items/Runtime ou Lambda pour un agent ?
- **Remarque** : La question d1-39 (« sa propre microVM, jusqu'à 8 heures », « éphémère par défaut ») est juste.

## À vérifier (2)

### faq/agents/items/Un seul agent ou plusieurs ?

- **Constat** (sans preuve) : a : aucune page AWS trouvée ne dit de commencer par un seul agent, ni que des droits distincts justifient plusieurs agents. Seul le surcoût en temps et en tokens est prouvé.
- **Correction proposée** : aucune
- **Preuve** : « a sub-agent delegation is a full LLM reasoning loop that costs time and tokens » https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentperf05-bp02.html
- **Remarque** : Conseil raisonnable, non contredit par AWS. Le Well-Architected conseille de préférer un outil à un sous-agent dans le doute, ce qui va dans le même sens.

### faq/agents/objects/Token vault

- **Constat** (misleading) : Champ more : « Le modèle ne le voit jamais : un prompt malveillant ne peut donc pas le faire dire » n'est garanti par aucune page AWS trouvée. Le coffre remet le jeton au code de l'agent : c'est ce code qui doit ne pas le passer au modèle.
- **Correction proposée** : Écrire « Ton code reçoit le jeton : ne le mets jamais dans le prompt, pour qu'un prompt malveillant ne puisse pas le faire dire ».
- **Preuve** : « The token vault provides security for storing OAuth 2.0 tokens, OAuth client credentials, and API keys » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/key-features-and-benefits.html
- **Preuve** : « All credentials are encrypted using either customer-managed or service-managed AWS KMS keys » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/key-features-and-benefits.html
- **Preuve** : « Credentials bound to specific agent-user combinations » https://aws.amazon.com/blogs/machine-learning/introducing-amazon-bedrock-agentcore-identity-securing-agentic-ai-at-scale/
- **Preuve** : « your agent application will be able to retrieve the OAuth2.0 access tokens that were originally requested for the user » https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/oauth2-authorization-url-session-binding.html
- **À contrôler aussi** (jeton + modèle + jamais) : rien

## Remarques sur des textes validés (23)

- faq/agents/items/À quoi sert AgentCore Gateway ? : Définition juste mais devenue partielle : Gateway relie aussi l'agent à d'autres agents (A2A) et à des modèles.
- faq/agents/items/Agent ou workflow fixe ? : La preuve vient d'un billet AWS sur Quick Automate, pas d'une page de documentation d'AgentCore.
- faq/agents/items/Agir au nom de l'utilisateur ou de l'agent ? : Troisième voie à connaître : l'échange de jeton on-behalf-of agit au nom d'un utilisateur déjà connecté sans nouvel écran de consentement.
- faq/agents/items/Comment savoir si un agent travaille bien ? : Le détail des étapes suppose un agent instrumenté avec OpenTelemetry.
- faq/agents/items/Comment un agent accède-t-il à un outil tiers ? : Vrai pour OAuth, le cas décrit. AgentCore Identity gère aussi des clés d'API et un accès de machine à machine.
- faq/agents/items/Guardrails ou AgentCore Policy ? : Changement récent : une règle Policy peut maintenant appeler Guardrails à la gateway (injection de prompt, données sensibles). Les deux se combinent ; Guardrails détecte, Policy décide.
- faq/agents/items/Où garder les jetons des outils tiers ? : Preuve indirecte pour « jamais dans le prompt ni dans le code » : AWS parle de fichiers de configuration et de variables d'environnement.
- faq/agents/numbers/L'inactivité qui ferme une session, par défaut. : Sur microVM, la session passe à l'état Stopped : l'appel suivant avec le même identifiant la réactive sur une nouvelle microVM.
- faq/agents/numbers/La conservation des événements bruts dans Memory, 30 jours par défaut. : AWS se contredit : la page des quotas annonce encore un minimum de 7 jours, et l'API CreateMemory accepte de 3 à 3650. Les 30 jours sont le défaut décrit par la page de création ; eventExpiryDuration est à fournir dans l'API.
- faq/agents/numbers/La durée maximale d'une requête synchrone ou d'un appel par la Gateway. : Ne pas confondre avec le streaming, limité à 60 minutes.
- faq/agents/numbers/La durée maximale d'une session AgentCore Runtime sur microVM. : La limite vaut par cycle de vie : après 8 heures, le même identifiant de session peut reprendre sur une nouvelle microVM.
- faq/agents/objects/AgentCore Evaluations : L'alarme est à créer soi-même. Un évaluateur peut aussi être du code dans une fonction Lambda, sans modèle juge.
- faq/agents/objects/AgentCore Gateway : La gateway relaie aussi désormais d'autres agents (A2A) et des modèles ; la fiche n'en parle pas.
- faq/agents/objects/AgentCore Observability : Pour l'alarme de coût, il faut d'abord activer la publication des métriques de coût, inactive par défaut.
- faq/agents/objects/AgentCore Policy : Le montant de 500 euros est un exemple. Une policy peut désormais appeler un guardrail : les deux se combinent dans la même règle.
- faq/agents/objects/Gateway target : La fiche ne couvre que la catégorie MCP. Il existe aussi des cibles HTTP et inference, et un stage API Gateway REST est exporté en OpenAPI par la gateway elle-même.
- faq/agents/objects/Human in the loop : Le task token n'existe qu'en workflow Standard, pas en Express ; la question d2-36 le précise.
- faq/agents/objects/Outbound authorization : Un troisième flux existe, on-behalf-of token exchange : l'agent agit pour l'utilisateur à partir du jeton entrant, sans nouvel accord. Il mériterait une mention.
- faq/agents/objects/Policy engine : Le refus par défaut porte sur les outils : les prompts et ressources MCP passent toujours. Les policies s'écrivent aussi en Dogwood depuis peu.
- faq/agents/objects/Semantic tool search : Le seuil « moins d'une dizaine » est une déduction de la plage AWS de 10 à 15 outils ; AWS ne dit pas « n'apporte rien ».
- faq/agents/objects/Serveur MCP : « Un serveur inconnu peut mentir dans ses descriptions » : conseil de sécurité sans page AWS citée.
- faq/agents/objects/Supervisor agent : « Quarante outils » est un exemple et « Commence toujours par un seul agent » un conseil, sans citation AWS. La page `doc` ne parle pas de superviseur : en choisir une autre.
- faq/agents/objects/Workload identity : Une identité IAM for agents (préversion), distincte, porte presque le même nom.
